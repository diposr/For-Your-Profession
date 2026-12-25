/**
 * Learner profile from onboarding: how far someone already is in their track
 * and what they want out of it. The level orders the Feed and the Quest
 * recommendation (see lib/feed-order.ts, lib/quest-level.ts); the goal sets
 * the Job Portal's starting filter (lib/job-search.ts).
 *
 * Pure module: no React, no browser APIs, so it can be unit tested.
 */

export type LearnerLevel = "nol" | "dikit" | "lumayan"
export type LearnerGoal = "mulai-karier" | "pindah-karier" | "kembang-karier"

export interface LearnerPrefs {
  level: LearnerLevel
  goal: LearnerGoal
}

/** What is known so far; null = not answered (never a guessed default). */
export interface PartialLearnerPrefs {
  level: LearnerLevel | null
  goal: LearnerGoal | null
}

export const EMPTY_PREFS: PartialLearnerPrefs = { level: null, goal: null }

export const LEVEL_OPTIONS: { id: LearnerLevel; label: string; hint: string }[] = [
  { id: "nol", label: "Masih nol", hint: "Belum pernah belajar sama sekali" },
  { id: "dikit", label: "Pernah coba dikit", hint: "Tahu dasarnya, belum praktik serius" },
  { id: "lumayan", label: "Udah lumayan", hint: "Pernah bikin project, mau naik level" },
]

export const GOAL_OPTIONS: { id: LearnerGoal; label: string; hint: string }[] = [
  { id: "mulai-karier", label: "Mulai karier", hint: "Mencari pengalaman pertama, melalui magang atau pekerjaan awal." },
  { id: "pindah-karier", label: "Pindah karier", hint: "Ingin masuk ke bidang baru dengan skill yang relevan." },
  { id: "kembang-karier", label: "Mengembangkan karier", hint: "Ingin meningkatkan skill untuk berkembang di pekerjaan." },
]

/**
 * Older values that still map to a goal: the ids saved by the first version
 * of onboarding ("kerja-pertama", "upskill") and the demo-link aliases.
 * Lets existing accounts keep their answer without a data migration.
 */
const GOAL_ALIASES: Record<string, LearnerGoal> = {
  "kerja-pertama": "mulai-karier",
  upskill: "kembang-karier",
  "naik-level": "kembang-karier",
}

export const levelLabel = (level: LearnerLevel) => LEVEL_OPTIONS.find((o) => o.id === level)?.label ?? level
export const goalLabel = (goal: LearnerGoal) => GOAL_OPTIONS.find((o) => o.id === goal)?.label ?? goal

export function parseLevel(input: unknown): LearnerLevel | null {
  return LEVEL_OPTIONS.some((o) => o.id === input) ? (input as LearnerLevel) : null
}

export function parseGoal(input: unknown): LearnerGoal | null {
  if (typeof input !== "string") return null
  if (GOAL_OPTIONS.some((o) => o.id === input)) return input as LearnerGoal
  return Object.prototype.hasOwnProperty.call(GOAL_ALIASES, input) ? GOAL_ALIASES[input] : null
}

/** Validates stored or remote data field by field; anything unexpected is "not set". */
export function readLearnerPrefs(input: unknown): PartialLearnerPrefs {
  if (!input || typeof input !== "object") return EMPTY_PREFS
  const { level, goal } = input as Record<string, unknown>
  return { level: parseLevel(level), goal: parseGoal(goal) }
}

/** Reads `fyp_level` / `fyp_goal` from Supabase user_metadata. */
export function prefsFromMetadata(metadata: unknown): PartialLearnerPrefs {
  if (!metadata || typeof metadata !== "object") return EMPTY_PREFS
  const m = metadata as Record<string, unknown>
  return readLearnerPrefs({ level: m.fyp_level, goal: m.fyp_goal })
}

export function completePrefs(prefs: PartialLearnerPrefs | null | undefined): LearnerPrefs | null {
  return prefs?.level && prefs.goal ? { level: prefs.level, goal: prefs.goal } : null
}

export type PrefStep = "level" | "goal"

/** The questions still unanswered, in onboarding order. */
export function missingPrefs(prefs: PartialLearnerPrefs | null | undefined): PrefStep[] {
  const missing: PrefStep[] = []
  if (!prefs?.level) missing.push("level")
  if (!prefs?.goal) missing.push("goal")
  return missing
}

/**
 * Text for the Feed's toast after a successful save, or null when the level
 * did not change (a goal-only change re-orders nothing in the Feed).
 */
export function levelChangeNotice(previous: LearnerLevel | null | undefined, next: LearnerLevel): string | null {
  return previous === next ? null : `Feed disusun untuk level: ${levelLabel(next)}`
}
