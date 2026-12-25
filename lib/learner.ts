/**
 * Learner profile from onboarding: how far someone already is in their track
 * and what they want out of it. Used to order the Feed (start at the right
 * level) and to pre-set the Job Portal.
 */

export type LearnerLevel = "nol" | "dikit" | "lumayan"
export type LearnerGoal = "kerja-pertama" | "pindah-karier" | "upskill"

export interface LearnerPrefs {
  level: LearnerLevel
  goal: LearnerGoal
}

export const LEVEL_OPTIONS: { id: LearnerLevel; label: string; hint: string }[] = [
  { id: "nol", label: "Masih nol", hint: "Belum pernah belajar sama sekali" },
  { id: "dikit", label: "Pernah coba dikit", hint: "Tahu dasarnya, belum praktik serius" },
  { id: "lumayan", label: "Udah lumayan", hint: "Pernah bikin project, mau naik level" },
]

export const GOAL_OPTIONS: { id: LearnerGoal; label: string; hint: string }[] = [
  { id: "kerja-pertama", label: "Dapat kerja pertama", hint: "Masih kuliah atau baru lulus" },
  { id: "pindah-karier", label: "Pindah karier", hint: "Udah kerja di bidang lain" },
  { id: "upskill", label: "Naik level di kerjaan sekarang", hint: "Butuh skill ini buat kerjaanmu" },
]

export const levelLabel = (level: LearnerLevel) => LEVEL_OPTIONS.find((o) => o.id === level)?.label ?? level
export const goalLabel = (goal: LearnerGoal) => GOAL_OPTIONS.find((o) => o.id === goal)?.label ?? goal

/** Validates stored or remote data; anything unexpected counts as "not set". */
export function parseLearnerPrefs(input: unknown): LearnerPrefs | null {
  if (!input || typeof input !== "object") return null
  const { level, goal } = input as Record<string, unknown>
  const okLevel = LEVEL_OPTIONS.some((o) => o.id === level)
  const okGoal = GOAL_OPTIONS.some((o) => o.id === goal)
  return okLevel && okGoal ? { level: level as LearnerLevel, goal: goal as LearnerGoal } : null
}

/**
 * Difficulty of each Feed lesson and video:
 * 1 = intro / orientation, 2 = core skill, 3 = advanced, portfolio or career.
 * Anything not listed counts as 2.
 */
const CONTENT_TIER: Record<string, 1 | 2 | 3> = {
  // Data Analyst lessons
  "da-2": 1, "da-7": 1, "da-1": 2, "da-6": 2, "da-4": 3, "da-5": 3, "da-3": 3,
  // Data Analyst videos
  "da-v1": 1, "da-v2": 1, "da-v4": 1, "da-v5": 1, "da-v7": 1, "da-v12": 1,
  "da-v6": 2, "da-v8": 2, "da-v9": 2, "da-v10": 2,
  "da-v11": 3, "da-v3": 3,

  // UI/UX lessons
  "ux-1": 1, "ux-2": 1, "ux-3": 2, "ux-4": 2, "ux-6": 2, "ux-5": 3, "ux-7": 3,
  // UI/UX videos
  "ux-v1": 1, "ux-v2": 1, "ux-v4": 1,
  "ux-v5": 2, "ux-v6": 2, "ux-v7": 2, "ux-v8": 2, "ux-v3": 2, "ux-v9": 2, "ux-v10": 2, "ux-v11": 2,
  "ux-v12": 3,

  // Digital Marketing lessons
  "dm-1": 1, "dm-2": 1, "dm-3": 2, "dm-4": 2, "dm-5": 2, "dm-6": 3, "dm-7": 3,
  // Digital Marketing videos
  "dm-v1": 1, "dm-v4": 1, "dm-v2": 1, "dm-v12": 1,
  "dm-v5": 2, "dm-v6": 2, "dm-v7": 2, "dm-v8": 2, "dm-v9": 2, "dm-v11": 2,
  "dm-v3": 3, "dm-v10": 3,

  // Product Manager lessons
  "pm-1": 1, "pm-3": 1, "pm-2": 2, "pm-5": 2, "pm-6": 2, "pm-4": 3, "pm-7": 3,
  // Product Manager videos
  "pm-v1": 1, "pm-v4": 1, "pm-v5": 1, "pm-v6": 1, "pm-v3": 1,
  "pm-v8": 2, "pm-v9": 2, "pm-v10": 2, "pm-v11": 2, "pm-v12": 2,
  "pm-v2": 3, "pm-v7": 3,
}

const START_TIER: Record<LearnerLevel, 1 | 2 | 3> = { nol: 1, dikit: 2, lumayan: 3 }

/**
 * Reorders lessons or videos so the Feed starts at the learner's level:
 * their tier first, then harder tiers, then the easier ones they likely know.
 *   Masih nol:          1 → 2 → 3
 *   Pernah coba dikit:  2 → 3 → 1
 *   Udah lumayan:       3 → 2 → 1
 * Order within a tier is kept. Without a level the list is returned as is.
 */
export function orderByLevel<T extends { id: string }>(items: T[], level: LearnerLevel | null | undefined): T[] {
  if (!level) return items
  const start = START_TIER[level]
  const rank = (tier: number) => (tier >= start ? tier - start : 10 + (start - tier))
  return items
    .map((item, i) => ({ item, i, r: rank(CONTENT_TIER[item.id] ?? 2) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.item)
}

/** Job Portal level to show first for a goal. */
export const jobLevelForGoal = (goal: LearnerGoal | null | undefined): "entry" | "intern" =>
  goal === "kerja-pertama" ? "intern" : "entry"
