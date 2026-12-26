"use client"

import { useCallback, useEffect, useState } from "react"
import { getMyAccess, type MyAccess } from "@/app/actions/entitlements"

const NONE: MyAccess = { available: false, level: "free", entitlements: [], cohorts: [] }

/**
 * The signed-in learner's access (free / Job Ready Pack / campus), checked on
 * the server (app/actions/entitlements.ts). Local and demo mode: always free.
 */
export function useAccess(enabled: boolean, userId: string | null) {
  const [access, setAccess] = useState<MyAccess>(NONE)
  const [loading, setLoading] = useState(enabled)

  const refresh = useCallback(async () => {
    if (!enabled || !userId) {
      setAccess(NONE)
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      setAccess(await getMyAccess())
    } catch {
      setAccess(NONE)
    } finally {
      setLoading(false)
    }
  }, [enabled, userId])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { access, loading, refresh }
}
