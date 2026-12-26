/**
 * The job-first Feed: learning cards ordered for the learner, with job
 * opportunities, career tips and one mini work challenge mixed in.
 *
 * Ordering of the learning cards (lessons, quizzes, videos):
 *  1. Level first (lib/feed-order.ts: tiers per level, quiz placement rules).
 *  2. Within a tier, content covering a skill from the pasted job description
 *     comes first.
 *  3. Lessons the learner already finished move to the end ("ulang").
 * The order is decided from a snapshot taken when the Feed opens, so cards do
 * not jump around while someone is scrolling.
 *
 * The Feed is ordered by relevance to the target job, never by watch time.
 * Sponsored job listings get no boost (see lib/jobs.ts rankJobs).
 *
 * Pure module: no React, no browser APIs, so it can be unit tested.
 */
import { competenciesOfContent } from "@/lib/competencies"
import { buildFeedSequence, orderByLevel, type FeedSlot } from "@/lib/feed-order"
import type { LearnerLevel } from "@/lib/learner"

export type ExtraSlot =
  | { kind: "job"; key: string; jobId: string }
  | { kind: "job-search"; key: string }
  | { kind: "tip"; key: string; tipId: string }
  | { kind: "challenge"; key: string; challengeId: string }

export type PlannedSlot<L extends { id: string }, V extends { id: string }> = FeedSlot<L, V> | ExtraSlot

export const jobCardKey = (jobId: string) => `job-${jobId}`
export const JOB_SEARCH_KEY = "job-search"

/** Stable: items covering any priority competency first, the rest after, order kept. */
export function prioritizeBySkills<T extends { id: string }>(items: readonly T[], priority: ReadonlySet<string>): T[] {
  if (priority.size === 0) return [...items]
  const covers = (item: T) => competenciesOfContent(item.id).some((c) => priority.has(c))
  return [...items.filter(covers), ...items.filter((item) => !covers(item))]
}

export function rankLearning<L extends { id: string }, V extends { id: string }>({
  lessons,
  videos,
  level,
  hasQuiz,
  prioritySkills = new Set<string>(),
  completedLessons = new Set<string>(),
}: {
  lessons: readonly L[]
  videos: readonly V[]
  level: LearnerLevel | null | undefined
  hasQuiz: (lesson: L) => boolean
  prioritySkills?: ReadonlySet<string>
  completedLessons?: ReadonlySet<string>
}): FeedSlot<L, V>[] {
  const leveled = orderByLevel(prioritizeBySkills(lessons, prioritySkills), level)
  const ordered = [...leveled.filter((l) => !completedLessons.has(l.id)), ...leveled.filter((l) => completedLessons.has(l.id))]
  const orderedVideos = orderByLevel(prioritizeBySkills(videos, prioritySkills), level)
  return buildFeedSequence(ordered, orderedVideos, hasQuiz, lessons)
}

export interface InterleaveOptions {
  /** Learning cards before the first job card, and between job cards. */
  jobFirst: number
  jobEvery: number
  tipFirst: number
  tipEvery: number
  /** Learning cards before the challenge card. */
  challengeAt: number
}

export const DEFAULT_INTERLEAVE: InterleaveOptions = {
  jobFirst: 3,
  jobEvery: 6,
  tipFirst: 8,
  tipEvery: 8,
  challengeAt: 5,
}

/**
 * Mixes extra cards into the learning sequence. Rules:
 *  - extras are only placed between learning cards, never right before a quiz
 *    (a quiz stays next to the lessons it tests; the extra waits one card);
 *  - jobs go in ranked order; when they run out, one "search on job sites"
 *    card takes the next job slot, then job slots stop;
 *  - at most one extra per gap, priority challenge > job > tip, so two
 *    non-learning cards never sit next to each other;
 *  - anything still due after the last learning card is dropped, except the
 *    job-search card, which always closes the Feed if it was not shown.
 */
export function interleaveFeed<L extends { id: string }, V extends { id: string }>(
  learning: readonly FeedSlot<L, V>[],
  extras: { jobIds: readonly string[]; tipIds: readonly string[]; challengeId?: string | null },
  options: InterleaveOptions = DEFAULT_INTERLEAVE
): PlannedSlot<L, V>[] {
  const out: PlannedSlot<L, V>[] = []
  let jobIndex = 0
  let tipIndex = 0
  let searchShown = false
  let challengeShown = !extras.challengeId
  let nextJobAt = options.jobFirst
  let nextTipAt = options.tipFirst

  learning.forEach((slot, i) => {
    out.push(slot)
    const count = i + 1
    const next = learning[i + 1]
    if (!next || next.kind === "quiz") return

    if (!challengeShown && count >= options.challengeAt) {
      out.push({ kind: "challenge", key: extras.challengeId!, challengeId: extras.challengeId! })
      challengeShown = true
      return
    }
    if (count >= nextJobAt && (jobIndex < extras.jobIds.length || !searchShown)) {
      if (jobIndex < extras.jobIds.length) {
        const jobId = extras.jobIds[jobIndex++]
        out.push({ kind: "job", key: jobCardKey(jobId), jobId })
      } else {
        out.push({ kind: "job-search", key: JOB_SEARCH_KEY })
        searchShown = true
      }
      nextJobAt = count + options.jobEvery
      return
    }
    if (count >= nextTipAt && tipIndex < extras.tipIds.length) {
      const tipId = extras.tipIds[tipIndex++]
      out.push({ kind: "tip", key: tipId, tipId })
      nextTipAt = count + options.tipEvery
    }
  })
  if (!searchShown) out.push({ kind: "job-search", key: JOB_SEARCH_KEY })
  return out
}
