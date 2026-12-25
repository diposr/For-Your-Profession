"use client"

import { useCallback, useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { EMPTY_PREFS, prefsFromMetadata, type LearnerPrefs, type PartialLearnerPrefs } from "@/lib/learner"
import {
  SAVE_ERRORS,
  readSkipped,
  readStoredPrefs,
  saveAccountPrefs,
  writeSkipped,
  writeStoredPrefs,
  type SaveResult,
  type StorageLike,
} from "@/lib/learner-persistence"

export type { SaveResult }

/** "off" = demo mode: nothing is read from or written to storage. */
export type LearnerPrefsMode = "cloud" | "local" | "off"

function browserStorage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage
  } catch {
    return null // storage blocked (e.g. some private modes)
  }
}

const same = (a: PartialLearnerPrefs, b: PartialLearnerPrefs) => a.level === b.level && a.goal === b.goal

/**
 * The learner's level and goal.
 *  - cloud: the account's Supabase user_metadata (fyp_level, fyp_goal)
 *  - local: localStorage, scoped to the local profile
 *  - off:   nothing (demo mode keeps its own in-memory copy)
 * Values may be partial for accounts created before onboarding asked them.
 */
export function useLearnerPrefs({ mode, user }: { mode: LearnerPrefsMode; user: User | null }) {
  const scope = mode === "local" ? "local" : mode === "cloud" ? user?.id ?? null : null
  const [local, setLocal] = useState<PartialLearnerPrefs>(EMPTY_PREFS)
  const [localReady, setLocalReady] = useState(false)
  // Confirmed by Supabase; shown until the auth hook reports the updated user.
  const [saved, setSaved] = useState<{ userId: string; prefs: LearnerPrefs } | null>(null)
  const [skip, setSkip] = useState<{ scope: string; value: boolean } | null>(null)

  useEffect(() => {
    const storage = browserStorage()
    if (mode === "local" && storage) setLocal(readStoredPrefs(storage, "local"))
    setLocalReady(true)
  }, [mode])

  useEffect(() => {
    if (!scope) return
    const storage = browserStorage()
    setSkip({ scope, value: storage ? readSkipped(storage, scope) : false })
  }, [scope])

  const fromMetadata = user ? prefsFromMetadata(user.user_metadata) : EMPTY_PREFS
  const pending = user && saved?.userId === user.id ? saved.prefs : null
  // Drop the optimistic copy once the session's user carries the same values.
  const caughtUp = Boolean(pending && same(pending, fromMetadata))
  useEffect(() => {
    if (caughtUp) setSaved(null)
  }, [caughtUp])

  const prefs: PartialLearnerPrefs =
    mode === "cloud" ? pending ?? fromMetadata : mode === "local" ? local : EMPTY_PREFS
  const skipped = scope !== null && skip?.scope === scope && skip.value
  const hydrated = localReady && (scope === null || skip?.scope === scope)

  const setSkipped = useCallback((target: string, value: boolean) => {
    const storage = browserStorage()
    if (storage) writeSkipped(storage, target, value)
    setSkip({ scope: target, value })
  }, [])

  const save = useCallback(
    async (next: LearnerPrefs): Promise<SaveResult> => {
      if (mode === "cloud") {
        if (!user) return { ok: false, error: SAVE_ERRORS.session }
        const online = typeof navigator === "undefined" ? true : navigator.onLine
        const result = await saveAccountPrefs(createClient().auth, next, online)
        if (!result.ok) {
          console.error("[FYP] Saving learner prefs failed:", result.error)
          return result
        }
        setSaved({ userId: user.id, prefs: result.prefs })
        setSkipped(user.id, false)
        return result
      }
      if (mode === "local") {
        const storage = browserStorage()
        const result = storage ? writeStoredPrefs(storage, "local", next) : { ok: false as const, error: SAVE_ERRORS.generic }
        if (result.ok) {
          setLocal(result.prefs)
          setSkipped("local", false)
        }
        return result
      }
      return { ok: false, error: SAVE_ERRORS.generic }
    },
    [mode, user, setSkipped]
  )

  /** "Nanti saja": stop asking on this device until the learner opens it again. */
  const skipForNow = useCallback(() => {
    if (scope) setSkipped(scope, true)
  }, [scope, setSkipped])

  /** Re-open the questions that are still missing (Profile reminder). */
  const resume = useCallback(() => {
    if (scope) setSkipped(scope, false)
  }, [scope, setSkipped])

  return { prefs, hydrated, skipped, save, skipForNow, resume }
}
