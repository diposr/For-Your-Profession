import { describe, test } from "node:test"
import assert from "node:assert/strict"
import { CAREER_TRACK_IDS, getCareerContent } from "@/lib/content"
import { getLesson, getQuiz } from "@/lib/lessons"
import { getVideos } from "@/lib/videos"
import {
  CONTENT_TIER,
  TIER_ORDER,
  TIER_REVIEW,
  buildFeedSequence,
  contentIdOfKey,
  contentTier,
  orderByLevel,
  personalizeFeed,
  type FeedSlot,
} from "@/lib/feed-order"
import type { LearnerLevel } from "@/lib/learner"

const LEVELS: LearnerLevel[] = ["nol", "dikit", "lumayan"]

/** Expected lesson order per track and level (original order kept within a tier). */
const EXPECTED_LESSONS: Record<string, Record<LearnerLevel, string[]>> = {
  "data-analyst": {
    nol: ["da-2", "da-7", "da-1", "da-6", "da-3", "da-4", "da-5"],
    dikit: ["da-1", "da-6", "da-2", "da-7", "da-3", "da-4", "da-5"],
    lumayan: ["da-3", "da-4", "da-5", "da-1", "da-6", "da-2", "da-7"],
  },
  "ui-ux-designer": {
    nol: ["ux-1", "ux-2", "ux-3", "ux-4", "ux-6", "ux-5", "ux-7"],
    dikit: ["ux-3", "ux-4", "ux-6", "ux-1", "ux-2", "ux-5", "ux-7"],
    lumayan: ["ux-5", "ux-7", "ux-3", "ux-4", "ux-6", "ux-1", "ux-2"],
  },
  "digital-marketing": {
    nol: ["dm-2", "dm-1", "dm-3", "dm-4", "dm-5", "dm-6", "dm-7"],
    dikit: ["dm-1", "dm-3", "dm-4", "dm-5", "dm-2", "dm-6", "dm-7"],
    lumayan: ["dm-6", "dm-7", "dm-1", "dm-3", "dm-4", "dm-5", "dm-2"],
  },
  "product-manager": {
    nol: ["pm-1", "pm-3", "pm-2", "pm-5", "pm-6", "pm-4", "pm-7"],
    dikit: ["pm-2", "pm-5", "pm-6", "pm-1", "pm-3", "pm-4", "pm-7"],
    lumayan: ["pm-4", "pm-7", "pm-2", "pm-5", "pm-6", "pm-1", "pm-3"],
  },
}

const hasQuiz = (item: { id: string }) => Boolean(getQuiz(item.id))

function feedFor(track: string, level: LearnerLevel | null) {
  const lessons = getCareerContent(track).feed.filter((item) => getLesson(item.id))
  const videos = getVideos(track)
  return { lessons, videos, slots: personalizeFeed({ lessons, videos, level, hasQuiz }) }
}

/** Positions of each tier in the level's tier order must never go backwards. */
function assertTierOrder(ids: string[], level: LearnerLevel) {
  const rank = ids.map((id) => TIER_ORDER[level].indexOf(contentTier(id)))
  for (let i = 1; i < rank.length; i++) {
    assert.ok(rank[i] >= rank[i - 1], `tier order broken at ${ids[i]} (${ids.join(", ")})`)
  }
}

/** Items of one tier keep their original relative order. */
function assertStableWithinTier(ordered: string[], original: string[]) {
  for (const tier of [1, 2, 3]) {
    const a = ordered.filter((id) => contentTier(id) === tier)
    const b = original.filter((id) => contentTier(id) === tier)
    assert.deepEqual(a, b, `tier ${tier} order changed`)
  }
}

describe("tier order per level", () => {
  test("dikit is 2 → 1 → 3, nol 1 → 2 → 3, lumayan 3 → 2 → 1", () => {
    assert.deepEqual(TIER_ORDER.nol, [1, 2, 3])
    assert.deepEqual(TIER_ORDER.dikit, [2, 1, 3])
    assert.deepEqual(TIER_ORDER.lumayan, [3, 2, 1])
  })

  test("orderByLevel is stable and returns a copy without a level", () => {
    const items = [{ id: "x-3" }, { id: "x-1" }, { id: "x-2" }]
    const same = orderByLevel(items, null)
    assert.deepEqual(same, items)
    assert.notEqual(same, items)
  })

  test("every flagged classification refers to real content", () => {
    for (const id of Object.keys(TIER_REVIEW)) assert.ok(id in CONTENT_TIER, id)
  })
})

for (const track of CAREER_TRACK_IDS) {
  describe(track, () => {
    const { lessons, videos } = feedFor(track, null)

    test("every lesson and video has an explicit tier (no silent default)", () => {
      for (const item of [...lessons, ...videos]) assert.ok(item.id in CONTENT_TIER, `${item.id} has no tier`)
      assert.equal(lessons.length, 7)
      assert.equal(videos.length, 12)
    })

    test("no level: the default Feed order is unchanged", () => {
      const { slots } = feedFor(track, null)
      const lessonIds = slots.flatMap((s) => (s.kind === "lesson" ? [s.lesson.id] : []))
      const videoIds = slots.flatMap((s) => (s.kind === "video" ? [s.video.id] : []))
      assert.deepEqual(lessonIds, lessons.map((l) => l.id))
      assert.deepEqual(videoIds, videos.map((v) => v.id))
    })

    for (const level of LEVELS) {
      test(`${level}: lessons and videos ordered by tier, nothing lost or duplicated`, () => {
        const { slots } = feedFor(track, level)
        const lessonIds = slots.flatMap((s) => (s.kind === "lesson" ? [s.lesson.id] : []))
        const videoIds = slots.flatMap((s) => (s.kind === "video" ? [s.video.id] : []))
        const quizIds = slots.flatMap((s) => (s.kind === "quiz" ? [s.lesson.id] : []))

        assert.deepEqual(lessonIds, EXPECTED_LESSONS[track][level])
        assertTierOrder(lessonIds, level)
        assertTierOrder(videoIds, level)
        assertStableWithinTier(lessonIds, lessons.map((l) => l.id))
        assertStableWithinTier(videoIds, videos.map((v) => v.id))

        // Same items, once each
        assert.deepEqual([...lessonIds].sort(), lessons.map((l) => l.id).sort())
        assert.deepEqual([...videoIds].sort(), videos.map((v) => v.id).sort())
        assert.deepEqual([...quizIds].sort(), lessons.filter(hasQuiz).map((l) => l.id).sort())
        const keys = slots.map((s) => s.key)
        assert.equal(new Set(keys).size, keys.length, "duplicate Feed keys")
        assert.equal(slots.length, lessons.length + lessons.filter(hasQuiz).length + videos.length)
      })

      test(`${level}: each quiz sits after the next lesson; the last one at the end`, () => {
        const { slots } = feedFor(track, level)
        const order = EXPECTED_LESSONS[track][level]
        const position = new Map(slots.map((s, i) => [s.key, i]))
        for (const slot of slots) {
          if (slot.kind !== "quiz") continue
          const i = order.indexOf(slot.lesson.id)
          const next = order[i + 1] ?? null
          assert.equal(slot.afterLessonId, next, `${slot.key} anchor`)
          assert.ok(position.get(slot.key)! > position.get(slot.lesson.id)!, `${slot.key} before its lesson`)
          if (next) {
            assert.ok(position.get(slot.key)! > position.get(next)!, `${slot.key} before ${next}`)
            const lessonAfterNext = order[i + 2]
            if (lessonAfterNext) assert.ok(position.get(slot.key)! < position.get(lessonAfterNext)!, `${slot.key} too late`)
          } else {
            const lastNonVideo = slots.filter((s) => s.kind !== "video").at(-1)!
            assert.equal(lastNonVideo.key, slot.key, "last quiz should close the Feed")
          }
        }
      })

      test(`${level}: videos are spread evenly, first one right after the first lesson`, () => {
        const { slots } = feedFor(track, level)
        assert.equal(slots[0].kind, "lesson")
        assert.equal(slots[1].kind, "video")
        for (let i = 1; i < slots.length; i++) {
          assert.ok(!(slots[i].kind === "video" && slots[i - 1].kind === "video"), `two videos in a row at ${i}`)
        }
        // Gaps between videos differ by at most one card
        const gaps: number[] = []
        let last = -1
        slots.forEach((s, i) => {
          if (s.kind !== "video") return
          if (last >= 0) gaps.push(i - last - 1)
          last = i
        })
        assert.ok(Math.max(...gaps) - Math.min(...gaps) <= 1, `uneven gaps ${gaps.join(",")}`)
      })

      test(`${level}: deterministic`, () => {
        const a = feedFor(track, level).slots.map((s) => s.key)
        const b = feedFor(track, level).slots.map((s) => s.key)
        assert.deepEqual(a, b)
      })
    }
  })
}

describe("buildFeedSequence edge cases", () => {
  type Item = { id: string }
  const keys = (slots: FeedSlot<Item, Item>[]) => slots.map((s) => s.key)

  test("lessons without a quiz still anchor the previous quiz correctly", () => {
    const lessons = [{ id: "a" }, { id: "b" }, { id: "c" }]
    const slots = buildFeedSequence<Item, Item>(lessons, [], (l) => l.id !== "b")
    assert.deepEqual(keys(slots), ["a", "b", "quiz-a", "c", "quiz-c"])
  })

  test("no lessons: videos only, in order", () => {
    const slots = buildFeedSequence<Item, Item>([], [{ id: "v1" }, { id: "v2" }], () => true)
    assert.deepEqual(keys(slots), ["video-v1", "video-v2"])
  })

  test("more videos than cards: all videos placed, none dropped", () => {
    const slots = buildFeedSequence<Item, Item>([{ id: "a" }], [{ id: "v1" }, { id: "v2" }, { id: "v3" }], () => false)
    assert.deepEqual(keys(slots), ["a", "video-v1", "video-v2", "video-v3"])
  })

  test("contentIdOfKey strips quiz/video prefixes", () => {
    assert.equal(contentIdOfKey("quiz-da-1"), "da-1")
    assert.equal(contentIdOfKey("video-da-v1"), "da-v1")
    assert.equal(contentIdOfKey("da-1"), "da-1")
  })
})
