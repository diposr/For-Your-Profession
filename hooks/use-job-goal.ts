"use client"

import { useCallback, useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { SAVE_ERRORS, type StorageLike } from "@/lib/learner-persistence"
import {
  jobGoalFromMetadata,
  readStoredJobGoal,
  saveAccountJobGoal,
  sameJobGoal,
  writeStoredJobGoal,
  type JobGoal,
  type JobGoalSaveResult,
} from "@/lib/job-goal"

export type JobGoalMode = "cloud" | "local" | "off"

function browserStorage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage
  } catch {
    return null
  }
}

/**
 * The learner's saved target job (null = not set yet).
 *  - cloud: Supabase user_metadata.fyp_job
 *  - local: localStorage
 *  - off:   demo mode, kept in memory by the caller
 */
export function useJobGoal({ mode, user }: { mode: JobGoalMode; user: User | null }) {
  const [local, setLocal] = useState<JobGoal | null>(null)
  const [ready, setReady] = useState(false)
  const [saved, setSaved] = useState<{ userId: string; goal: JobGoal } | null>(null)

  useEffect(() => {
    const storage = browserStorage()
    if (mode === "local" && storage) setLocal(readStoredJobGoal(storage, "local"))
    setReady(true)
  }, [mode])

  const fromMetadata = user ? jobGoalFromMetadata(user.user_metadata) : null
  const pending = user && saved?.userId === user.id ? saved.goal : null
  const caughtUp = Boolean(pending && sameJobGoal(pending, fromMetadata))
  useEffect(() => {
    if (caughtUp) setSaved(null)
  }, [caughtUp])

  const goal = mode === "cloud" ? pending ?? fromMetadata : mode === "local" ? local : null

  const save = useCallback(
    async (next: JobGoal): Promise<JobGoalSaveResult> => {
      if (mode === "cloud") {
        if (!user) return { ok: false, error: SAVE_ERRORS.session }
        const online = typeof navigator === "undefined" ? true : navigator.onLine
        const result = await saveAccountJobGoal(createClient().auth, next, online)
        if (result.ok) setSaved({ userId: user.id, goal: result.goal })
        else console.error("[FYP] Saving job goal failed:", result.error)
        return result
      }
      if (mode === "local") {
        const storage = browserStorage()
        const result = storage ? writeStoredJobGoal(storage, "local", next) : { ok: false as const, error: SAVE_ERRORS.generic }
        if (result.ok) setLocal(result.goal)
        return result
      }
      return { ok: false, error: SAVE_ERRORS.generic }
    },
    [mode, user]
  )

  return { goal, hydrated: ready, save }
}
