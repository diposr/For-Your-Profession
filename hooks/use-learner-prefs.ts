"use client"

import { useCallback, useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { parseLearnerPrefs, type LearnerPrefs } from "@/lib/learner"

const STORAGE_KEY = "fyp-learner-prefs"

export type SaveResult = { ok: true } | { ok: false; error: string }

/**
 * The learner's level and goal from onboarding.
 * Signed in: kept in the account's Supabase user metadata (no extra table).
 * Local mode: kept in localStorage.
 */
export function useLearnerPrefs({ cloud, user }: { cloud: boolean; user: User | null }) {
  const [local, setLocal] = useState<LearnerPrefs | null>(null)
  const [hydrated, setHydrated] = useState(false)
  // Shown right after saving, before Supabase reports the updated user.
  const [saved, setSaved] = useState<{ userId: string; prefs: LearnerPrefs } | null>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setLocal(parseLearnerPrefs(JSON.parse(raw)))
    } catch {
      // Corrupt storage: treat as not set; onboarding asks again.
    }
    setHydrated(true)
  }, [])

  const fromAccount = user
    ? saved?.userId === user.id
      ? saved.prefs
      : parseLearnerPrefs({ level: user.user_metadata?.fyp_level, goal: user.user_metadata?.fyp_goal })
    : null
  const prefs = cloud ? fromAccount : local

  const save = useCallback(
    async (next: LearnerPrefs): Promise<SaveResult> => {
      if (cloud) {
        if (!user) return { ok: false, error: "Sesi berakhir. Silakan masuk lagi." }
        const { error } = await createClient().auth.updateUser({
          data: { fyp_level: next.level, fyp_goal: next.goal },
        })
        if (error) {
          console.error("[FYP] Saving learner prefs failed:", error.message)
          return { ok: false, error: "Gagal menyimpan. Coba lagi." }
        }
        setSaved({ userId: user.id, prefs: next })
        return { ok: true }
      }
      setLocal(next)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Storage full or blocked: keep it for this session only.
      }
      return { ok: true }
    },
    [cloud, user]
  )

  return { prefs, hydrated, save }
}
