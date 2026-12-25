/**
 * saveAccountPrefs against the real installed @supabase/auth-js client
 * (GoTrueClient), with a fake fetch and in-memory storage. No network and no
 * real account: this checks what the client sends, how it reports errors and
 * how it updates its own session. The server-side metadata merge is simulated
 * by the fake fetch and still needs a live check (docs/QA-REPORT.md).
 */
import { describe, test } from "node:test"
import assert from "node:assert/strict"
import { GoTrueClient } from "@supabase/auth-js"
import { SAVE_ERRORS, saveAccountPrefs } from "@/lib/learner-persistence"
import { prefsFromMetadata, type LearnerPrefs } from "@/lib/learner"

const AUTH_URL = "http://auth.test/auth/v1"
const STORAGE_KEY = "sb-test-auth-token"
const PREFS: LearnerPrefs = { level: "dikit", goal: "pindah-karier" }

type Call = { url: string; method: string; headers: Headers; body: Record<string, unknown> | null }
type Handler = (call: Call) => Response | Promise<Response>

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } })

function testUser(metadata: Record<string, unknown>) {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    aud: "authenticated",
    role: "authenticated",
    email: "learner@example.test",
    app_metadata: { provider: "email" },
    user_metadata: metadata,
    created_at: "2026-01-01T00:00:00Z",
  }
}

function testSession(metadata: Record<string, unknown>, expiresInSec = 3600) {
  const now = Math.floor(Date.now() / 1000)
  return {
    access_token: "test-access-token",
    refresh_token: "test-refresh-token",
    token_type: "bearer",
    expires_in: expiresInSec,
    expires_at: now + expiresInSec,
    user: testUser(metadata),
  }
}

/** A GoTrueClient whose HTTP calls go to `handler` and whose session lives in memory. */
function makeClient(handler: Handler, session: ReturnType<typeof testSession> | null) {
  const store = new Map<string, string>()
  if (session) store.set(STORAGE_KEY, JSON.stringify(session))
  const calls: Call[] = []
  const fakeFetch = async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const call: Call = {
      url: String(input),
      method: init.method ?? "GET",
      headers: new Headers(init.headers),
      body: typeof init.body === "string" ? JSON.parse(init.body) : null,
    }
    calls.push(call)
    return handler(call)
  }
  const client = new GoTrueClient({
    url: AUTH_URL,
    storageKey: STORAGE_KEY,
    storage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
    fetch: fakeFetch as typeof fetch,
    autoRefreshToken: false,
    persistSession: true,
    detectSessionInUrl: false,
  })
  const events: string[] = []
  client.onAuthStateChange((event) => {
    events.push(event)
  })
  return { client, calls, events, store }
}

/** GoTrue-like PUT /user: merges `data` into the stored metadata. */
function mergingServer(metadata: Record<string, unknown>): Handler {
  return (call) => {
    if (call.method === "PUT" && call.url === `${AUTH_URL}/user`) {
      Object.assign(metadata, (call.body?.data ?? {}) as Record<string, unknown>)
      return json(200, testUser({ ...metadata }))
    }
    return json(404, { code: "not_found", msg: "unexpected request" })
  }
}

describe("saveAccountPrefs with the real @supabase/auth-js client (mock fetch)", () => {
  test("sends one PUT /user with only fyp_level and fyp_goal, using the session token", async () => {
    const serverMetadata: Record<string, unknown> = { display_name: "Rani", fyp_level: "nol" }
    const { client, calls } = makeClient(mergingServer(serverMetadata), testSession({ ...serverMetadata }))

    const result = await saveAccountPrefs(client, PREFS)

    assert.deepEqual(result, { ok: true, prefs: PREFS })
    const puts = calls.filter((c) => c.method === "PUT")
    assert.equal(puts.length, 1)
    assert.equal(puts[0].url, `${AUTH_URL}/user`)
    assert.equal(puts[0].headers.get("authorization"), "Bearer test-access-token")
    assert.deepEqual(puts[0].body?.data, { fyp_level: "dikit", fyp_goal: "pindah-karier" })
    // Nothing else the client could overwrite (email, password, other metadata)
    assert.deepEqual(Object.keys(puts[0].body ?? {}).filter((k) => !k.startsWith("code_challenge")), ["data"])
    assert.equal(serverMetadata.display_name, "Rani")
  })

  test("success updates the client's session user and emits USER_UPDATED (what useAuth listens to)", async () => {
    const serverMetadata: Record<string, unknown> = { display_name: "Rani" }
    const { client, events } = makeClient(mergingServer(serverMetadata), testSession({ ...serverMetadata }))

    await saveAccountPrefs(client, PREFS)
    const { data } = await client.getSession()

    assert.ok(events.includes("USER_UPDATED"), `events: ${events.join(",")}`)
    assert.deepEqual(prefsFromMetadata(data.session?.user.user_metadata), PREFS)
    assert.equal(data.session?.user.user_metadata.display_name, "Rani")
  })

  test("legacy goal stored on the account is read through its alias", async () => {
    const { client } = makeClient(mergingServer({}), testSession({ fyp_level: "lumayan", fyp_goal: "upskill" }))
    const { data } = await client.getSession()
    assert.deepEqual(prefsFromMetadata(data.session?.user.user_metadata), { level: "lumayan", goal: "kembang-karier" })
  })

  test("no session: session error, no request sent", async () => {
    const { client, calls } = makeClient(mergingServer({}), null)
    const result = await saveAccountPrefs(client, PREFS)
    assert.deepEqual(result, { ok: false, error: SAVE_ERRORS.session })
    assert.equal(calls.filter((c) => c.method === "PUT").length, 0)
  })

  test("expired session whose refresh token is gone: session error, prefs not saved", async () => {
    const { client, calls } = makeClient((call) => {
      if (call.url.includes("/token?grant_type=refresh_token")) {
        return json(400, { code: "refresh_token_not_found", message: "Invalid Refresh Token: Refresh Token Not Found" })
      }
      return json(200, testUser({}))
    }, testSession({}, -60))

    const result = await saveAccountPrefs(client, PREFS)

    assert.deepEqual(result, { ok: false, error: SAVE_ERRORS.session })
    assert.equal(calls.filter((c) => c.method === "PUT").length, 0, "must not write with a dead session")
  })

  test("token rejected by the server (401 bad_jwt): session error", async () => {
    const { client } = makeClient(() => json(401, { code: "bad_jwt", message: "invalid JWT: token is expired" }), testSession({}))
    assert.deepEqual(await saveAccountPrefs(client, PREFS), { ok: false, error: SAVE_ERRORS.session })
  })

  test("network failure: connection error, session user unchanged", async () => {
    const { client } = makeClient(() => {
      throw new TypeError("Failed to fetch")
    }, testSession({ fyp_level: "nol", fyp_goal: "mulai-karier" }))

    const result = await saveAccountPrefs(client, PREFS)
    const { data } = await client.getSession()

    assert.deepEqual(result, { ok: false, error: SAVE_ERRORS.network })
    assert.deepEqual(prefsFromMetadata(data.session?.user.user_metadata), { level: "nol", goal: "mulai-karier" })
  })

  test("server error (500): generic error, session user unchanged", async () => {
    const { client, events } = makeClient(() => json(500, { message: "Internal error" }), testSession({ fyp_level: "nol" }))

    const result = await saveAccountPrefs(client, PREFS)
    const { data } = await client.getSession()

    assert.deepEqual(result, { ok: false, error: SAVE_ERRORS.generic })
    assert.equal(data.session?.user.user_metadata.fyp_level, "nol")
    assert.ok(!events.includes("USER_UPDATED"))
  })
})
