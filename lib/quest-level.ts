/**
 * Level-aware help for the existing 7-day Quest. One Quest for everyone (same
 * days, same tasks, same completion); the level only changes the guidance
 * text and which existing task is suggested first. Pure, for unit tests.
 */
import type { DayQuest, QuestTask } from "@/lib/content"
import { TIER_ORDER, contentIdOfKey, contentTier, type Tier } from "@/lib/feed-order"
import type { LearnerLevel } from "@/lib/learner"

export interface QuestGuidance {
  mode: string
  summary: string
  /** Tip shown on Praktik (build) tasks. */
  build: string
}

export const QUEST_GUIDANCE: Record<LearnerLevel, QuestGuidance> = {
  nol: {
    mode: "Mode terpandu",
    summary: "Ikuti urutan harinya. Tonton materinya dulu lewat “Buka di Feed”, baru kerjakan praktiknya.",
    build: "Tonton materi hari ini dulu, lalu ikuti langkahnya satu per satu.",
  },
  dikit: {
    mode: "Mode terapan",
    summary: "Kamu sudah tahu dasarnya. Fokus menerapkan materi ke skenario nyata di setiap tugas praktik.",
    build: "Terapkan ke kasus nyata, misalnya data, produk, atau brand yang kamu kenal.",
  },
  lumayan: {
    mode: "Mode mandiri",
    summary: "Langsung kerjakan tugas praktiknya. Buka materi hanya kalau perlu mengecek.",
    build: "Coba kerjakan sendiri dulu, lalu cocokkan hasilnya dengan materi terkait.",
  },
}

export interface QuestRecommendation {
  task: QuestTask
  day: DayQuest
  tier: Tier
  /** False when nothing at the learner's own tier is left and this is the next best. */
  atLevel: boolean
}

/**
 * The next unfinished "watch"/"read" task to start with, picked from the
 * tasks' existing Feed links in the level's tier order (see feed-order), and
 * in day order within a tier. Null without a level or when all are done.
 */
export function recommendQuestTask(
  days: readonly DayQuest[],
  level: LearnerLevel | null | undefined,
  isDone: (taskId: string) => boolean
): QuestRecommendation | null {
  if (!level) return null
  const open = days.flatMap((day) =>
    day.tasks
      .filter((task) => task.feedKey && (task.type === "watch" || task.type === "read") && !isDone(task.id))
      .map((task) => ({ task, day, tier: contentTier(contentIdOfKey(task.feedKey!)) }))
  )
  const tiers = TIER_ORDER[level]
  for (const tier of tiers) {
    const match = open.find((c) => c.tier === tier)
    if (match) return { ...match, atLevel: tier === tiers[0] }
  }
  return null
}
