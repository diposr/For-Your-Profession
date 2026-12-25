import { describe, test } from "node:test"
import assert from "node:assert/strict"
import {
  LEGACY_PREFS_KEY,
  SAVE_ERRORS,
  classifySaveError,
  prefsStorageKey,
  readSkipped,
  readStoredPrefs,
  saveAccountPrefs,
  skipStorageKey,
  writeSkipped,
  writeStoredPrefs,
  type AuthUpdater,
  type StorageLike,
} from "@/lib/learner-persistence"
import type { LearnerPrefs } from "@/lib/learner"

/** Fake Supabase auth that merges `data` into user_metadata like GoTrue does. */
function fakeAuth(metadata: Record<string, unknown>, fail?: { error?: unknown; throws?: unknown }) {
  const calls: Record<string, unknown>[] = []
  const auth: AuthUpdater = {
    async updateUser({ data }) {
      calls.push(data)
      if (fail?.throws) throw fail.throws
      if (fail?.error) return { data: { user: null }, error: fail.error }
      Object.assign(metadata, data)
      return { data: { user: { user_metadata: { ...metadata } } }, error: null }
    },
  }
  return { auth, calls, metadata }
}

function memoryStorage(initial: Record<string, string> = {}, { failWrites = false } = {}): StorageLike & { data: Record<string, string> } {
  const data = { ...initial }
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      if (failWrites) throw new Error("QuotaExceededError")
      data[k] = v
    },
    removeItem: (k) => {
      delete data[k]
    },
  }
}

const PREFS: LearnerPrefs = { level: "dikit", goal: "pindah-karier" }

describe("account (Supabase user_metadata)", () => {
  test("sends only fyp_level and fyp_goal and keeps other metadata", async () => {
    const { auth, calls, metadata } = fakeAuth({ display_name: "Dipo", fyp_level: "nol" })
    const result = await saveAccountPrefs(auth, PREFS)
    assert.deepEqual(result, { ok: true, prefs: PREFS })
    assert.deepEqual(calls, [{ fyp_level: "dikit", fyp_goal: "pindah-karier" }])
    assert.equal(metadata.display_name, "Dipo")
  })

  test("rejects invalid values without calling Supabase", async () => {
    const { auth, calls } = fakeAuth({})
    const result = await saveAccountPrefs(auth, { level: "pro", goal: "x" } as unknown as LearnerPrefs)
    assert.deepEqual(result, { ok: false, error: SAVE_ERRORS.generic })
    assert.equal(calls.length, 0)
  })

  test("a legacy alias is normalised before it is stored", async () => {
    const { auth, calls } = fakeAuth({})
    await saveAccountPrefs(auth, { level: "nol", goal: "kerja-pertama" } as unknown as LearnerPrefs)
    assert.deepEqual(calls, [{ fyp_level: "nol", fyp_goal: "mulai-karier" }])
  })

  test("missing session → 'Sesi berakhir'", async () => {
    const { auth } = fakeAuth({}, { error: { name: "AuthSessionMissingError", status: 400, message: "Auth session missing!" } })
    assert.deepEqual(await saveAccountPrefs(auth, PREFS), { ok: false, error: SAVE_ERRORS.session })
  })

  test("network failure (thrown fetch error) → 'Cek koneksi kamu'", async () => {
    const { auth } = fakeAuth({}, { throws: new TypeError("Failed to fetch") })
    assert.deepEqual(await saveAccountPrefs(auth, PREFS), { ok: false, error: SAVE_ERRORS.network })
  })

  test("server error → generic message", async () => {
    const { auth } = fakeAuth({}, { error: { name: "AuthApiError", status: 500, message: "Database error" } })
    assert.deepEqual(await saveAccountPrefs(auth, PREFS), { ok: false, error: SAVE_ERRORS.generic })
  })

  test("error classification", () => {
    assert.equal(classifySaveError({ status: 401, message: "Unauthorized" }), SAVE_ERRORS.session)
    assert.equal(classifySaveError({ status: 403, message: "invalid JWT" }), SAVE_ERRORS.session)
    assert.equal(classifySaveError({ name: "AuthRetryableFetchError", status: 0, message: "fetch failed" }), SAVE_ERRORS.network)
    assert.equal(classifySaveError({ name: "AuthApiError", status: 422, message: "bad" }, false), SAVE_ERRORS.network)
    assert.equal(classifySaveError({ name: "AuthApiError", status: 422, message: "bad" }), SAVE_ERRORS.generic)
    assert.equal(classifySaveError(undefined), SAVE_ERRORS.generic)
  })
})

describe("local mode (localStorage)", () => {
  test("keys are scoped so profiles never share answers", () => {
    assert.equal(prefsStorageKey("local"), "fyp-learner-prefs:local")
    assert.notEqual(prefsStorageKey("user-a"), prefsStorageKey("user-b"))
    assert.notEqual(skipStorageKey("user-a"), skipStorageKey("user-b"))
  })

  test("write then read round-trips", () => {
    const storage = memoryStorage()
    assert.deepEqual(writeStoredPrefs(storage, "local", PREFS), { ok: true, prefs: PREFS })
    assert.deepEqual(readStoredPrefs(storage, "local"), PREFS)
    assert.deepEqual(readStoredPrefs(storage, "someone-else"), { level: null, goal: null })
  })

  test("the old unscoped key is read for the local profile only, then replaced", () => {
    const storage = memoryStorage({ [LEGACY_PREFS_KEY]: JSON.stringify({ level: "lumayan", goal: "upskill" }) })
    assert.deepEqual(readStoredPrefs(storage, "local"), { level: "lumayan", goal: "kembang-karier" })
    assert.deepEqual(readStoredPrefs(storage, "user-a"), { level: null, goal: null })
    writeStoredPrefs(storage, "local", PREFS)
    assert.equal(storage.getItem(LEGACY_PREFS_KEY), null)
  })

  test("corrupt or tampered storage counts as not set", () => {
    const storage = memoryStorage({ [prefsStorageKey("local")]: "{not json" })
    assert.deepEqual(readStoredPrefs(storage, "local"), { level: null, goal: null })
    storage.setItem(prefsStorageKey("local"), JSON.stringify({ level: "hacker", goal: "mulai-karier" }))
    assert.deepEqual(readStoredPrefs(storage, "local"), { level: null, goal: "mulai-karier" })
  })

  test("a failed write reports an error instead of pretending it saved", () => {
    const storage = memoryStorage({}, { failWrites: true })
    assert.deepEqual(writeStoredPrefs(storage, "local", PREFS), { ok: false, error: SAVE_ERRORS.generic })
  })

  test("'Nanti saja' is remembered per scope and can be undone", () => {
    const storage = memoryStorage()
    writeSkipped(storage, "user-a", true)
    assert.equal(readSkipped(storage, "user-a"), true)
    assert.equal(readSkipped(storage, "user-b"), false)
    writeSkipped(storage, "user-a", false)
    assert.equal(readSkipped(storage, "user-a"), false)
  })
})
