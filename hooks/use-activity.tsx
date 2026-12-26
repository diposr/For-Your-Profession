"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import {
  EMPTY_ACTIVITY,
  completeLesson as completeLessonIn,
  isSaved as isSavedIn,
  reachMilestone as reachMilestoneIn,
  readStoredActivity,
  recordChallenge as recordChallengeIn,
  toggleSaved as toggleSavedIn,
  writeStoredActivity,
  type LearningActivity,
  type Milestone,
  type SavedKind,
} from "@/lib/activity"

interface ActivityValue {
  activity: LearningActivity
  hydrated: boolean
  isSaved: (kind: SavedKind, key: string) => boolean
  /** Returns true when the item is saved after the toggle. */
  toggleSaved: (kind: SavedKind, key: string) => boolean
  /** Returns true the first time a lesson is completed. */
  completeLesson: (lessonId: string) => boolean
  recordChallenge: (id: string, correct: number, graded: number) => void
  /** Returns true only the first time (for once-only analytics). */
  reachMilestone: (milestone: Milestone) => boolean
}

const ActivityContext = createContext<ActivityValue | null>(null)

/**
 * Learning activity for one account scope ("local", a user id), saved in
 * localStorage. scope null = demo mode: memory only, nothing is stored.
 * Key the provider by scope so a different account starts fresh.
 */
export function ActivityProvider({ scope, children }: { scope: string | null; children: ReactNode }) {
  const [activity, setActivity] = useState<LearningActivity>(EMPTY_ACTIVITY)
  const [hydrated, setHydrated] = useState(false)
  // Mirror for synchronous reads inside callbacks (first-time checks).
  const ref = useRef<LearningActivity>(EMPTY_ACTIVITY)

  useEffect(() => {
    let loaded = EMPTY_ACTIVITY
    if (scope) {
      try {
        loaded = readStoredActivity(window.localStorage, scope)
      } catch {
        loaded = EMPTY_ACTIVITY
      }
    }
    ref.current = loaded
    setActivity(loaded)
    setHydrated(true)
  }, [scope])

  const commit = useCallback(
    (next: LearningActivity) => {
      if (next === ref.current) return
      ref.current = next
      setActivity(next)
      if (!scope) return
      try {
        if (!writeStoredActivity(window.localStorage, scope, next)) console.error("[FYP] Saving activity failed")
      } catch {
        /* storage blocked: kept for this visit */
      }
    },
    [scope]
  )

  const isSaved = useCallback((kind: SavedKind, key: string) => isSavedIn(activity, kind, key), [activity])

  const toggleSaved = useCallback(
    (kind: SavedKind, key: string) => {
      const next = toggleSavedIn(ref.current, kind, key)
      commit(next)
      return isSavedIn(next, kind, key)
    },
    [commit]
  )

  const completeLesson = useCallback(
    (lessonId: string) => {
      const before = ref.current
      const next = completeLessonIn(before, lessonId)
      commit(next)
      return next !== before
    },
    [commit]
  )

  const recordChallenge = useCallback(
    (id: string, correct: number, graded: number) => commit(recordChallengeIn(ref.current, id, correct, graded)),
    [commit]
  )

  const reachMilestone = useCallback(
    (milestone: Milestone) => {
      const next = reachMilestoneIn(ref.current, milestone)
      if (!next) return false
      commit(next)
      return true
    },
    [commit]
  )

  const value = useMemo(
    () => ({ activity, hydrated, isSaved, toggleSaved, completeLesson, recordChallenge, reachMilestone }),
    [activity, hydrated, isSaved, toggleSaved, completeLesson, recordChallenge, reachMilestone]
  )
  // Children mount only after the stored activity is loaded, so the Feed's
  // ordering snapshot and once-only milestones never see an empty placeholder.
  if (!hydrated) return null
  return <ActivityContext.Provider value={value}>{children}</ActivityContext.Provider>
}

export function useActivity(): ActivityValue {
  const ctx = useContext(ActivityContext)
  if (!ctx) throw new Error("useActivity must be used inside <ActivityProvider>")
  return ctx
}
