"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  EMPTY_PACK_STATE,
  packQuizAnswers,
  readStoredPackState,
  removePack,
  upsertPack,
  writeStoredPackState,
  type SkillPack,
  type SkillPackState,
} from "@/lib/skill-pack"
import { registerQuizAnswers } from "@/lib/quiz-registry"

/**
 * Skill packs the learner generated, and which Feed is open.
 *
 * `scope`: account id (cloud), "local" (no Supabase), or null for memory only
 * (?demo=1 and signed-out visitors). Packs stay on this device; they are not
 * synced to the account.
 */
export function useSkillPacks(scope: string | null) {
  const [state, setState] = useState<SkillPackState>(EMPTY_PACK_STATE)
  const [loadedScope, setLoadedScope] = useState<string | null | undefined>(undefined)

  useEffect(() => {
    setState(scope ? readStoredPackState(localStorage, scope) : EMPTY_PACK_STATE)
    setLoadedScope(scope)
  }, [scope])

  const hydrated = loadedScope === scope
  useEffect(() => {
    if (!hydrated || !scope) return
    if (!writeStoredPackState(localStorage, scope, state)) console.warn("[FYP] Skill packs could not be saved on this device.")
  }, [hydrated, scope, state])

  useEffect(() => {
    registerQuizAnswers(packQuizAnswers(state.packs))
  }, [state.packs])

  const add = useCallback((pack: SkillPack) => setState((s) => upsertPack(s, pack)), [])
  /** Pack id, TRACK_FEED, or null for the search screen. */
  const open = useCallback((active: string | null) => setState((s) => ({ ...s, active })), [])
  const remove = useCallback((id: string) => setState((s) => removePack(s, id)), [])

  const activePack = useMemo(() => state.packs.find((p) => p.id === state.active) ?? null, [state])
  return { packs: state.packs, active: state.active, activePack, hydrated, add, open, remove }
}
