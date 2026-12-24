"use client"

import { useCallback, useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { isSupabaseConfigured } from "@/lib/supabase/config"

export interface Profile {
  id: string
  displayName: string | null
  careerTrack: string | null
}

export type AuthStatus = "disabled" | "loading" | "signed-out" | "signed-in"

/**
 * Tracks the Supabase session and the signed-in user's profile row.
 * Returns status "disabled" when Supabase env vars are missing, so the app
 * can fall back to its local-only prototype mode.
 */
export function useAuth() {
  const [status, setStatus] = useState<AuthStatus>(
    isSupabaseConfigured ? "loading" : "disabled"
  )
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)

  const loadProfile = useCallback(async (u: User) => {
    const supabase = createClient()
    const { data, error } = await supabase
      .from("profiles")
      .select("id, display_name, career_track")
      .eq("id", u.id)
      .maybeSingle()

    if (error) {
      console.error("[FYP] Failed to load profile:", error.message)
    }

    if (data) {
      setProfile({
        id: data.id,
        displayName: data.display_name,
        careerTrack: data.career_track,
      })
      return
    }

    // No row (e.g. account created before the signup trigger existed).
    const displayName =
      typeof u.user_metadata?.display_name === "string"
        ? u.user_metadata.display_name.slice(0, 60)
        : null
    const { error: insertError } = await supabase
      .from("profiles")
      .insert({ id: u.id, display_name: displayName || null })
    if (insertError) {
      console.error("[FYP] Failed to create profile:", insertError.message)
    }
    setProfile({ id: u.id, displayName: displayName || null, careerTrack: null })
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    const supabase = createClient()
    let cancelled = false

    const apply = async (u: User | null) => {
      if (cancelled) return
      setUser(u)
      if (!u) {
        setProfile(null)
        setStatus("signed-out")
        return
      }
      await loadProfile(u)
      if (!cancelled) setStatus("signed-in")
    }

    supabase.auth.getUser().then(({ data }) => apply(data.user))

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      // Only react to real identity changes; token refreshes keep the same user.
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        // Defer: calling Supabase inside this callback can deadlock the client.
        setTimeout(() => apply(session?.user ?? null), 0)
      }
    })

    return () => {
      cancelled = true
      sub.subscription.unsubscribe()
    }
  }, [loadProfile])

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured) return
    await createClient().auth.signOut()
  }, [])

  /** Optimistically reflect a saved career track without refetching. */
  const setCareerTrack = useCallback((careerTrack: string) => {
    setProfile((prev) => (prev ? { ...prev, careerTrack } : prev))
  }, [])

  const setDisplayName = useCallback((displayName: string) => {
    setProfile((prev) => (prev ? { ...prev, displayName } : prev))
  }, [])

  return { status, user, profile, signOut, setCareerTrack, setDisplayName }
}
