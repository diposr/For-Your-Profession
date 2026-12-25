/**
 * Saving and loading the learner's level + goal, without React or Supabase
 * imports so it can be unit tested with fakes.
 *
 * Signed in: Supabase user_metadata (`fyp_level`, `fyp_goal`). Supabase merges
 * `data` into the existing metadata, so only these two keys are ever sent and
 * unrelated metadata (e.g. display_name) is left untouched. No new table.
 * Local mode: localStorage, under a key scoped to the local profile.
 * Demo mode: never persisted (handled in memory by the caller).
 */
import {
  EMPTY_PREFS,
  completePrefs,
  parseGoal,
  parseLevel,
  prefsFromMetadata,
  readLearnerPrefs,
  type LearnerPrefs,
  type PartialLearnerPrefs,
} from "@/lib/learner"

export const SAVE_ERRORS = {
  generic: "Gagal menyimpan. Coba lagi.",
  network: "Gagal menyimpan. Cek koneksi kamu.",
  session: "Sesi berakhir. Silakan masuk lagi.",
} as const

export type SaveResult = { ok: true; prefs: LearnerPrefs } | { ok: false; error: string }

/** The slice of `supabase.auth` used here. */
export interface AuthUpdater {
  updateUser(attributes: { data: Record<string, unknown> }): Promise<{
    data: { user: { user_metadata?: Record<string, unknown> | null } | null } | null
    error: unknown
  }>
}

/**
 * Supabase Auth error codes that mean the session can no longer be used, e.g.
 * an expired access token whose refresh token is gone (HTTP 400
 * refresh_token_not_found from the token refresh inside updateUser).
 */
const SESSION_ERROR_CODES = new Set([
  "session_not_found",
  "session_expired",
  "bad_jwt",
  "no_authorization",
  "refresh_token_not_found",
  "refresh_token_already_used",
  "user_not_found",
])

/** Maps a Supabase / fetch error to a message the learner can act on. */
export function classifySaveError(error: unknown, online = true): string {
  const e = (error ?? {}) as { name?: unknown; status?: unknown; message?: unknown; code?: unknown }
  const name = typeof e.name === "string" ? e.name : ""
  const status = typeof e.status === "number" ? e.status : undefined
  const message = typeof e.message === "string" ? e.message : ""
  const code = typeof e.code === "string" ? e.code : ""

  if (
    name === "AuthSessionMissingError" ||
    status === 401 ||
    status === 403 ||
    SESSION_ERROR_CODES.has(code) ||
    /session|jwt|not authenticated|expired|refresh token/i.test(message)
  ) {
    return SAVE_ERRORS.session
  }
  if (
    !online ||
    status === 0 ||
    (name === "AuthRetryableFetchError" && !status) ||
    (name === "TypeError" && /fetch|network|load failed/i.test(message)) ||
    /failed to fetch|network ?error|load failed/i.test(message)
  ) {
    return SAVE_ERRORS.network
  }
  return SAVE_ERRORS.generic
}

/**
 * Writes the prefs to the signed-in account. Resolves (never throws) with the
 * prefs as Supabase stored them, or with a learner-facing error.
 */
export async function saveAccountPrefs(auth: AuthUpdater, prefs: LearnerPrefs, online = true): Promise<SaveResult> {
  const level = parseLevel(prefs.level)
  const goal = parseGoal(prefs.goal)
  if (!level || !goal) return { ok: false, error: SAVE_ERRORS.generic }
  try {
    const { data, error } = await auth.updateUser({ data: { fyp_level: level, fyp_goal: goal } })
    if (error) return { ok: false, error: classifySaveError(error, online) }
    // Trust what the server returns; fall back to what was sent if the
    // response carries no metadata.
    const stored = completePrefs(prefsFromMetadata(data?.user?.user_metadata))
    return { ok: true, prefs: stored ?? { level, goal } }
  } catch (error) {
    return { ok: false, error: classifySaveError(error, online) }
  }
}

// ---------------------------------------------------------------- local mode

/** The slice of `localStorage` used here. */
export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

/** Unscoped key written by the first onboarding version (local mode only). */
export const LEGACY_PREFS_KEY = "fyp-learner-prefs"

/**
 * `scope` keeps answers apart: "local" for the signed-out local profile, the
 * user id for an account. Keys never mix the two.
 */
export const prefsStorageKey = (scope: string) => `fyp-learner-prefs:${scope}`
export const skipStorageKey = (scope: string) => `fyp-learner-skip:${scope}`

function readJson(storage: StorageLike, key: string): unknown {
  try {
    const raw = storage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null // corrupt or blocked storage counts as "not set"
  }
}

export function readStoredPrefs(storage: StorageLike, scope: string): PartialLearnerPrefs {
  const scoped = readJson(storage, prefsStorageKey(scope))
  if (scoped) return readLearnerPrefs(scoped)
  // Only the local profile ever used the unscoped key.
  if (scope === "local") return readLearnerPrefs(readJson(storage, LEGACY_PREFS_KEY))
  return EMPTY_PREFS
}

export function writeStoredPrefs(storage: StorageLike, scope: string, prefs: LearnerPrefs): SaveResult {
  const level = parseLevel(prefs.level)
  const goal = parseGoal(prefs.goal)
  if (!level || !goal) return { ok: false, error: SAVE_ERRORS.generic }
  try {
    storage.setItem(prefsStorageKey(scope), JSON.stringify({ level, goal }))
    if (scope === "local") storage.removeItem(LEGACY_PREFS_KEY)
    return { ok: true, prefs: { level, goal } }
  } catch {
    return { ok: false, error: SAVE_ERRORS.generic }
  }
}

/** "Nanti saja": remembered per scope so onboarding does not come back on every visit. */
export function readSkipped(storage: StorageLike, scope: string): boolean {
  try {
    return storage.getItem(skipStorageKey(scope)) === "1"
  } catch {
    return false
  }
}

export function writeSkipped(storage: StorageLike, scope: string, skipped: boolean): void {
  try {
    if (skipped) storage.setItem(skipStorageKey(scope), "1")
    else storage.removeItem(skipStorageKey(scope))
  } catch {
    // Blocked storage: the skip lasts for this visit only.
  }
}
