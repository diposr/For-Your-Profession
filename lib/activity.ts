/**
 * Learning activity on this device: finished lessons, saved items, finished
 * work challenges, and one-time milestones. Stored per account scope in
 * localStorage (like Feed quiz answers), so it does not sync across devices
 * yet. Demo mode keeps it in memory only.
 *
 * Kept apart on purpose (see lib/skill-progress.ts): studying a lesson,
 * answering its quiz, practicing in a challenge, and professionally
 * demonstrating a skill are different things and are never merged.
 *
 * Pure module: no React, no browser APIs, so it can be unit tested.
 */
import type { StorageLike } from "@/lib/learner-persistence"

export type SavedKind = "content" | "job"

export interface SavedItem {
  /** Feed key of a catalog item, or a job listing id. */
  key: string
  kind: SavedKind
  savedAt: string
}

export interface ChallengeRecord {
  completedAt: string
  correct: number
  graded: number
}

export interface LearningActivity {
  /** Lesson content ids whose last slide was reached ("da-1"). */
  completedLessons: string[]
  saved: SavedItem[]
  challenges: Record<string, ChallengeRecord>
  /** ISO timestamps of one-time milestones (used for once-only analytics). */
  milestones: Partial<Record<Milestone, string>>
}

export type Milestone = "feed_activated" | "first_lesson_completed" | "cohort_activated"

export const EMPTY_ACTIVITY: LearningActivity = { completedLessons: [], saved: [], challenges: {}, milestones: {} }

export const MAX_SAVED = 200
const ID_RE = /^[a-z0-9-]{1,80}$/
const ISO_RE = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/
const MILESTONES: Milestone[] = ["feed_activated", "first_lesson_completed", "cohort_activated"]

/** Validates stored data field by field; anything malformed is dropped. */
export function readActivity(input: unknown): LearningActivity {
  if (!input || typeof input !== "object") return EMPTY_ACTIVITY
  const raw = input as Record<string, unknown>
  const completedLessons = Array.isArray(raw.completedLessons)
    ? [...new Set(raw.completedLessons.filter((id): id is string => typeof id === "string" && ID_RE.test(id)))]
    : []
  const saved: SavedItem[] = []
  if (Array.isArray(raw.saved)) {
    const seen = new Set<string>()
    for (const s of raw.saved) {
      if (!s || typeof s !== "object") continue
      const { key, kind, savedAt } = s as Record<string, unknown>
      if (typeof key !== "string" || !ID_RE.test(key) || (kind !== "content" && kind !== "job")) continue
      if (typeof savedAt !== "string" || !ISO_RE.test(savedAt) || seen.has(`${kind}:${key}`)) continue
      seen.add(`${kind}:${key}`)
      saved.push({ key, kind, savedAt })
    }
  }
  const challenges: Record<string, ChallengeRecord> = {}
  if (raw.challenges && typeof raw.challenges === "object") {
    for (const [id, rec] of Object.entries(raw.challenges as Record<string, unknown>)) {
      if (!ID_RE.test(id) || !rec || typeof rec !== "object") continue
      const { completedAt, correct, graded } = rec as Record<string, unknown>
      if (typeof completedAt !== "string" || !ISO_RE.test(completedAt)) continue
      if (!Number.isInteger(correct) || !Number.isInteger(graded) || (correct as number) < 0 || (correct as number) > (graded as number)) continue
      challenges[id] = { completedAt, correct: correct as number, graded: graded as number }
    }
  }
  const milestones: LearningActivity["milestones"] = {}
  if (raw.milestones && typeof raw.milestones === "object") {
    for (const m of MILESTONES) {
      const v = (raw.milestones as Record<string, unknown>)[m]
      if (typeof v === "string" && ISO_RE.test(v)) milestones[m] = v
    }
  }
  return { completedLessons, saved: saved.slice(0, MAX_SAVED), challenges, milestones }
}

export function isSaved(activity: LearningActivity, kind: SavedKind, key: string): boolean {
  return activity.saved.some((s) => s.kind === kind && s.key === key)
}

/** Adds (newest first) or removes a saved item. */
export function toggleSaved(activity: LearningActivity, kind: SavedKind, key: string, now: Date = new Date()): LearningActivity {
  if (!ID_RE.test(key)) return activity
  if (isSaved(activity, kind, key)) return { ...activity, saved: activity.saved.filter((s) => !(s.kind === kind && s.key === key)) }
  return { ...activity, saved: [{ key, kind, savedAt: now.toISOString() }, ...activity.saved].slice(0, MAX_SAVED) }
}

export function completeLesson(activity: LearningActivity, lessonId: string): LearningActivity {
  if (!ID_RE.test(lessonId) || activity.completedLessons.includes(lessonId)) return activity
  return { ...activity, completedLessons: [...activity.completedLessons, lessonId] }
}

/** Keeps the best result; the first completion date stays. */
export function recordChallenge(activity: LearningActivity, id: string, correct: number, graded: number, now: Date = new Date()): LearningActivity {
  if (!ID_RE.test(id) || correct < 0 || correct > graded) return activity
  const prev = activity.challenges[id]
  const record: ChallengeRecord = prev
    ? { completedAt: prev.completedAt, correct: Math.max(prev.correct, correct), graded }
    : { completedAt: now.toISOString(), correct, graded }
  return { ...activity, challenges: { ...activity.challenges, [id]: record } }
}

/** Sets a milestone once; returns null when it was already set. */
export function reachMilestone(activity: LearningActivity, milestone: Milestone, now: Date = new Date()): LearningActivity | null {
  if (activity.milestones[milestone]) return null
  return { ...activity, milestones: { ...activity.milestones, [milestone]: now.toISOString() } }
}

export const activityStorageKey = (scope: string) => `fyp-activity:${scope}`

export function readStoredActivity(storage: StorageLike, scope: string): LearningActivity {
  try {
    const raw = storage.getItem(activityStorageKey(scope))
    return raw ? readActivity(JSON.parse(raw)) : EMPTY_ACTIVITY
  } catch {
    return EMPTY_ACTIVITY
  }
}

export function writeStoredActivity(storage: StorageLike, scope: string, activity: LearningActivity): boolean {
  try {
    storage.setItem(activityStorageKey(scope), JSON.stringify(activity))
    return true
  } catch {
    return false
  }
}
