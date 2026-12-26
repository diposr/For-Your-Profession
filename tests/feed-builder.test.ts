import { describe, test } from "node:test"
import assert from "node:assert/strict"
import { interleaveFeed, prioritizeBySkills, rankLearning, JOB_SEARCH_KEY, type PlannedSlot } from "@/lib/feed-builder"
import type { FeedSlot } from "@/lib/feed-order"
import { catalogForTrack, catalogEntry, CATEGORY_LABELS } from "@/lib/catalog"
import { tipsForTrack } from "@/lib/career-tips"

type Item = { id: string }
const L = (id: string): FeedSlot<Item, Item> => ({ kind: "lesson", key: id, lesson: { id } })
const Q = (id: string): FeedSlot<Item, Item> => ({ kind: "quiz", key: `quiz-${id}`, lesson: { id }, afterLessonId: id })
const V = (id: string): FeedSlot<Item, Item> => ({ kind: "video", key: `video-${id}`, video: { id } })

const isExtra = (s: PlannedSlot<Item, Item>) => s.kind === "job" || s.kind === "job-search" || s.kind === "tip" || s.kind === "challenge"
const kinds = (slots: PlannedSlot<Item, Item>[]) => slots.map((s) => s.kind)

describe("interleaveFeed", () => {
  const learning = Array.from({ length: 20 }, (_, i) => L(`l${i + 1}`))

  test("places jobs, tips and the challenge at their slots and ends with a job-search card", () => {
    const out = interleaveFeed(learning, { jobIds: ["a", "b"], tipIds: ["t1", "t2"], challengeId: "wc" })
    const firstJob = out.findIndex((s) => s.kind === "job")
    assert.equal(out.slice(0, firstJob).filter((s) => s.kind === "lesson").length, 3)
    assert.equal(out.filter((s) => s.kind === "challenge").length, 1)
    assert.deepEqual(
      out.filter((s) => s.kind === "job").map((s) => (s as { jobId: string }).jobId),
      ["a", "b"]
    )
    assert.equal(out.filter((s) => s.kind === "job-search").length, 1)
    assert.ok(out.filter((s) => s.kind === "tip").length >= 1)
  })

  test("never two extra cards in a row", () => {
    const out = interleaveFeed(learning, { jobIds: ["a", "b", "c", "d"], tipIds: ["t1", "t2", "t3"], challengeId: "wc" }, {
      jobFirst: 1,
      jobEvery: 1,
      tipFirst: 1,
      tipEvery: 1,
      challengeAt: 1,
    })
    for (let i = 1; i < out.length - 1; i++) assert.ok(!(isExtra(out[i]) && isExtra(out[i - 1])), `extras at ${i - 1} and ${i}`)
  })

  test("never puts an extra card right before a quiz", () => {
    const withQuizzes = [L("l1"), L("l2"), Q("l1"), L("l3"), Q("l2"), L("l4"), Q("l3"), V("v1"), L("l5"), Q("l4")]
    const out = interleaveFeed(withQuizzes, { jobIds: ["a", "b"], tipIds: ["t1"], challengeId: "wc" }, {
      jobFirst: 1,
      jobEvery: 1,
      tipFirst: 1,
      tipEvery: 1,
      challengeAt: 1,
    })
    out.forEach((s, i) => {
      if (s.kind === "quiz") assert.ok(!isExtra(out[i - 1]), `extra before ${s.key}`)
    })
    // Learning order is untouched.
    assert.deepEqual(
      out.filter((s) => !isExtra(s)).map((s) => s.key),
      withQuizzes.map((s) => s.key)
    )
  })

  test("no jobs: the job slot shows the job-search card once", () => {
    const out = interleaveFeed(learning, { jobIds: [], tipIds: [] })
    assert.equal(out.filter((s) => s.kind === "job-search").length, 1)
    assert.equal(out.findIndex((s) => s.kind === "job-search"), 3)
  })

  test("short feed: the job-search card still closes it", () => {
    const out = interleaveFeed([L("l1")], { jobIds: ["a"], tipIds: ["t1"], challengeId: "wc" })
    assert.deepEqual(kinds(out), ["lesson", "job-search"])
    assert.equal(out[1].key, JOB_SEARCH_KEY)
  })

  test("empty learning list: only the job-search card", () => {
    assert.deepEqual(kinds(interleaveFeed([], { jobIds: ["a"], tipIds: [] })), ["job-search"])
  })
})

describe("learning order", () => {
  test("prioritizeBySkills moves content covering a JD skill first, keeping order", () => {
    const items = [{ id: "da-1" }, { id: "da-2" }, { id: "da-7" }, { id: "da-3" }]
    assert.deepEqual(
      prioritizeBySkills(items, new Set(["data-visualization"])).map((i) => i.id),
      ["da-2", "da-7", "da-1", "da-3"]
    )
    assert.deepEqual(prioritizeBySkills(items, new Set()).map((i) => i.id), ["da-1", "da-2", "da-7", "da-3"])
  })

  test("completed lessons move to the end, quizzes stay after their lessons", () => {
    const lessons = ["da-1", "da-2", "da-3", "da-4"].map((id) => ({ id }))
    const slots = rankLearning({
      lessons,
      videos: [],
      level: null,
      hasQuiz: () => true,
      completedLessons: new Set(["da-1"]),
    })
    const lessonOrder = slots.filter((s) => s.kind === "lesson").map((s) => s.key)
    assert.equal(lessonOrder.at(-1), "da-1")
    slots.forEach((s, i) => {
      if (s.kind !== "quiz") return
      const lessonAt = slots.findIndex((x) => x.kind === "lesson" && x.lesson.id === s.lesson.id)
      assert.ok(lessonAt >= 0 && lessonAt < i, `${s.key} before its lesson`)
    })
  })
})

describe("content catalog metadata", () => {
  test("every Data Analyst entry has the fields the brief asks for", () => {
    const entries = catalogForTrack("data-analyst")
    assert.ok(entries.length > 0)
    for (const e of entries) {
      assert.ok(e.title, `${e.key} title`)
      assert.ok(CATEGORY_LABELS[e.category], `${e.key} category`)
      assert.ok(e.difficulty, `${e.key} difficulty`)
      assert.ok(e.source, `${e.key} source`)
      assert.equal(e.track, "data-analyst")
      assert.ok(Array.isArray(e.competencies))
    }
    assert.equal(catalogEntry("does-not-exist"), null)
  })

  test("career tips exist for every track and make no statistical claims", () => {
    for (const track of ["data-analyst", "ui-ux-designer", "digital-marketing", "product-manager"]) {
      const tips = tipsForTrack(track)
      assert.ok(tips.length >= 2, track)
      for (const tip of tips) assert.doesNotMatch(tip.points.join(" "), /\d+\s?%/, `${tip.id} has a percentage`)
    }
  })
})
