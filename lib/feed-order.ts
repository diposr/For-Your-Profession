/**
 * Level-aware Feed ordering. Pure functions only (no React), shared by the
 * Feed, the Quest recommendation and the unit tests.
 *
 * Every lesson and video has a difficulty tier:
 *   1 = intro / orientation, 2 = core skill, 3 = advanced, portfolio or career.
 * The learner's level picks the order in which tiers are shown:
 *   Masih nol          1 → 2 → 3
 *   Pernah coba dikit  2 → 1 → 3   (core first, then a refresher, advanced last)
 *   Udah lumayan       3 → 2 → 1
 * Nothing is hidden, duplicated or dropped: the Feed only changes order.
 */
import type { LearnerLevel } from "@/lib/learner"

export type Tier = 1 | 2 | 3

/**
 * Tier per lesson / video id. Assigned by the FYP team from the lesson text
 * and the video titles; not validated with learners yet (see TIER_REVIEW).
 * Every Feed item should be listed here; the tests check that.
 */
export const CONTENT_TIER: Record<string, Tier> = {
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
  "dm-2": 1, "dm-1": 2, "dm-3": 2, "dm-4": 2, "dm-5": 2, "dm-6": 3, "dm-7": 3,
  // Digital Marketing videos
  "dm-v1": 1, "dm-v4": 1, "dm-v2": 1, "dm-v12": 1,
  "dm-v5": 2, "dm-v6": 2, "dm-v7": 2, "dm-v8": 2, "dm-v9": 2, "dm-v10": 2, "dm-v11": 2,
  "dm-v3": 3,

  // Product Manager lessons
  "pm-1": 1, "pm-3": 1, "pm-2": 2, "pm-5": 2, "pm-6": 2, "pm-4": 3, "pm-7": 3,
  // Product Manager videos
  "pm-v1": 1, "pm-v4": 1, "pm-v5": 1, "pm-v6": 1, "pm-v3": 1,
  "pm-v8": 2, "pm-v9": 2, "pm-v10": 2, "pm-v11": 2, "pm-v12": 2,
  "pm-v2": 3, "pm-v7": 3,
}

/** Tier choices that are judgement calls and should be checked by a subject expert. */
export const TIER_REVIEW: Record<string, string> = {
  "da-7": "Dashboard Tableau Pertamamu: tier 1 because the lesson is a beginner walkthrough, but it is hands-on tool work that could be tier 2.",
  "dm-1": "Dasar Google Ads: moved from tier 1 to 2. Despite the title, it covers match types, Quality Score and Ad Rank.",
  "dm-v10": "3 Kesalahan Pemula dalam Beriklan Meta Ads: moved from tier 3 to 2. The title targets beginners who already run ads. Judged from the title only.",
  "dm-v3": "Jangan Mulai dari Iklan! Pahami Ini Dulu: tier 3, but the title reads like orientation (tier 1). Judged from the title only.",
  "da-v11": "5 Project Data Analyst untuk Bangun Portfolio dari Nol: tier 3 (portfolio), although the title says \"dari Nol\".",
}

export const TIER_ORDER: Record<LearnerLevel, readonly Tier[]> = {
  nol: [1, 2, 3],
  dikit: [2, 1, 3],
  lumayan: [3, 2, 1],
}

/** Unlisted ids count as core skill (tier 2). */
export function contentTier(id: string): Tier {
  return Object.prototype.hasOwnProperty.call(CONTENT_TIER, id) ? CONTENT_TIER[id] : 2
}

/**
 * Stable reorder by tier for the learner's level; within a tier the original
 * order is kept. Without a level the original order is returned (as a copy).
 */
export function orderByLevel<T extends { id: string }>(items: readonly T[], level: LearnerLevel | null | undefined): T[] {
  if (!level) return [...items]
  return TIER_ORDER[level].flatMap((tier) => items.filter((item) => contentTier(item.id) === tier))
}

/** Feed card keys. Quest tasks point at these (`feedKey`), so keep them stable. */
export const lessonKey = (lessonId: string) => lessonId
export const quizKey = (lessonId: string) => `quiz-${lessonId}`
export const videoKey = (videoId: string) => `video-${videoId}`

export type FeedSlot<L extends { id: string }, V extends { id: string }> =
  | { kind: "lesson"; key: string; lesson: L }
  /** `afterLessonId`: the lesson this quiz is placed after; null = end of the Feed. */
  | { kind: "quiz"; key: string; lesson: L; afterLessonId: string | null }
  | { kind: "video"; key: string; video: V }

/**
 * Lays out the Feed from lessons and videos that are already in order.
 *
 * Quizzes follow the canonical (track) lesson order M1 … M7: the quiz for
 * lesson n waits for lesson n and its canonical successor n+1, and sits right
 * after whichever of the two the Feed shows later. Unordered that gives
 * M1 M2 Q1 M3 Q2 … M7 Q6 Q7; after a level reorder a quiz can never come
 * before the lesson it tests or before lesson n+1. The quiz of the last
 * canonical lesson has no successor and closes the Feed. Quizzes sharing an
 * anchor keep canonical order.
 *
 * Videos: spread evenly over the lesson/quiz cards, keeping their order.
 * After base card i the Feed holds ceil((i + 1) × V / B) videos, so the first
 * video comes right after the first lesson and none are bunched at the end.
 *
 * `canonicalLessons` defaults to `lessons` (no reorder); lessons missing from
 * it are treated as coming after the canonical ones.
 */
export function buildFeedSequence<L extends { id: string }, V extends { id: string }>(
  lessons: readonly L[],
  videos: readonly V[],
  hasQuiz: (lesson: L) => boolean,
  canonicalLessons: readonly L[] = lessons
): FeedSlot<L, V>[] {
  const position = new Map(lessons.map((lesson, i) => [lesson.id, i]))
  const canonicalIds = new Set(canonicalLessons.map((lesson) => lesson.id))
  const canonical = [
    ...canonicalLessons.filter((lesson) => position.has(lesson.id)),
    ...lessons.filter((lesson) => !canonicalIds.has(lesson.id)),
  ]

  const quizzesAfter = new Map<string, FeedSlot<L, V>[]>()
  const quizzesAtEnd: FeedSlot<L, V>[] = []
  canonical.forEach((lesson, n) => {
    if (!hasQuiz(lesson)) return
    const successor = canonical[n + 1]
    const afterLessonId = successor
      ? position.get(successor.id)! > position.get(lesson.id)!
        ? successor.id
        : lesson.id
      : null
    const slot: FeedSlot<L, V> = { kind: "quiz", key: quizKey(lesson.id), lesson, afterLessonId }
    if (afterLessonId === null) quizzesAtEnd.push(slot)
    else quizzesAfter.set(afterLessonId, [...(quizzesAfter.get(afterLessonId) ?? []), slot])
  })

  const base: FeedSlot<L, V>[] = []
  for (const lesson of lessons) {
    base.push({ kind: "lesson", key: lessonKey(lesson.id), lesson })
    base.push(...(quizzesAfter.get(lesson.id) ?? []))
  }
  base.push(...quizzesAtEnd)

  const slots: FeedSlot<L, V>[] = []
  let placed = 0
  const placeVideo = () => {
    const video = videos[placed++]
    slots.push({ kind: "video", key: videoKey(video.id), video })
  }
  base.forEach((slot, i) => {
    slots.push(slot)
    const due = Math.min(videos.length, Math.ceil(((i + 1) * videos.length) / base.length))
    while (placed < due) placeVideo()
  })
  while (placed < videos.length) placeVideo()
  return slots
}

/** Orders lessons and videos independently for the level, then lays out the Feed. */
export function personalizeFeed<L extends { id: string }, V extends { id: string }>({
  lessons,
  videos,
  level,
  hasQuiz,
}: {
  lessons: readonly L[]
  videos: readonly V[]
  level: LearnerLevel | null | undefined
  hasQuiz: (lesson: L) => boolean
}): FeedSlot<L, V>[] {
  return buildFeedSequence(orderByLevel(lessons, level), orderByLevel(videos, level), hasQuiz, lessons)
}

/** Content id behind a Feed / Quest key: "quiz-da-1" → "da-1", "video-da-v1" → "da-v1". */
export function contentIdOfKey(key: string): string {
  return key.replace(/^(quiz|video)-/, "")
}
