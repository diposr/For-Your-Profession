import { describe, test } from "node:test"
import assert from "node:assert/strict"
import { CAREER_TRACK_IDS, getCareerContent } from "@/lib/content"
import { QUEST_GUIDANCE, recommendQuestTask } from "@/lib/quest-level"
import { JOB_PLATFORMS, jobLevelsForGoal, normalizeJobLevels, toggleJobLevel } from "@/lib/job-search"
import type { LearnerLevel } from "@/lib/learner"

const none = () => false

/** First suggested task per track and level, from the existing Quest tasks. */
const EXPECTED_FIRST: Record<string, Record<LearnerLevel, string>> = {
  "data-analyst": { nol: "da-d1-t1", dikit: "da-d2-t1", lumayan: "da-d3-t1" },
  "ui-ux-designer": { nol: "ux-d3-t1", dikit: "ux-d1-t1", lumayan: "ux-d5-t2" },
  "digital-marketing": { nol: "dm-d3-t1", dikit: "dm-d1-t1", lumayan: "dm-d5-t2" },
  "product-manager": { nol: "pm-d1-t1", dikit: "pm-d2-t1", lumayan: "pm-d6-t1" },
}

describe("Quest per level", () => {
  for (const track of CAREER_TRACK_IDS) {
    const days = getCareerContent(track).weeklyQuest.days

    test(`${track}: still one 7-day Quest`, () => {
      assert.equal(days.length, 7)
    })

    for (const level of ["nol", "dikit", "lumayan"] as LearnerLevel[]) {
      test(`${track} × ${level}: suggests an existing task linked to the Feed`, () => {
        const rec = recommendQuestTask(days, level, none)
        assert.ok(rec)
        assert.equal(rec.task.id, EXPECTED_FIRST[track][level])
        assert.equal(rec.atLevel, true)
        assert.ok(rec.task.feedKey, "points at an existing Feed card")
        assert.ok(days.some((d) => d.tasks.includes(rec.task)))
      })
    }
  }

  test("completed tasks are skipped; falls back to the next tier when the level's tier is done", () => {
    const days = getCareerContent("data-analyst").weeklyQuest.days
    const done = new Set(["da-d1-t1"])
    assert.equal(recommendQuestTask(days, "nol", (id) => done.has(id))?.task.id, "da-d1-t2")
    // All tier-1 links done → next tier for "nol" is tier 2, flagged as not at level
    const tier1 = new Set(["da-d1-t1", "da-d1-t2", "da-d5-t1"])
    const rec = recommendQuestTask(days, "nol", (id) => tier1.has(id))
    assert.equal(rec?.task.id, "da-d2-t1")
    assert.equal(rec?.atLevel, false)
  })

  test("no level → no suggestion; everything done → none", () => {
    const days = getCareerContent("product-manager").weeklyQuest.days
    assert.equal(recommendQuestTask(days, null, none), null)
    assert.equal(recommendQuestTask(days, "dikit", () => true), null)
  })

  test("guidance differs per level: guided, applied, independent", () => {
    assert.equal(QUEST_GUIDANCE.nol.mode, "Mode terpandu")
    assert.equal(QUEST_GUIDANCE.dikit.mode, "Mode terapan")
    assert.equal(QUEST_GUIDANCE.lumayan.mode, "Mode mandiri")
    assert.equal(new Set(Object.values(QUEST_GUIDANCE).map((g) => g.build)).size, 3)
  })
})

describe("Job Portal per goal", () => {
  const linkedin = JOB_PLATFORMS.find((p) => p.id === "linkedin")!
  const glints = JOB_PLATFORMS.find((p) => p.id === "glints")!
  const jobstreet = JOB_PLATFORMS.find((p) => p.id === "jobstreet")!

  test("starting selection per goal", () => {
    assert.deepEqual(jobLevelsForGoal("mulai-karier"), ["intern", "entry"])
    assert.deepEqual(jobLevelsForGoal("pindah-karier"), ["entry"])
    assert.deepEqual(jobLevelsForGoal("kembang-karier"), ["experienced"])
    assert.deepEqual(jobLevelsForGoal(null), [])
  })

  test("LinkedIn applies the selection as its experience filter", () => {
    assert.match(linkedin.url("Data Analyst", ["intern", "entry"]), /&f_E=1%2C2$/)
    assert.match(linkedin.url("Data Analyst", ["entry"]), /&f_E=2$/)
    assert.match(linkedin.url("Data Analyst", ["experienced"]), /&f_E=3%2C4$/)
    assert.doesNotMatch(linkedin.url("Data Analyst", []), /f_E/)
    assert.equal(linkedin.filtersLevel, true)
  })

  test("other sites stay neutral unless only Magang is picked", () => {
    assert.match(glints.url("Data Analyst", ["intern"]), /keyword=Data%20Analyst%20intern/)
    assert.match(glints.url("Data Analyst", ["intern", "entry"]), /keyword=Data%20Analyst&/)
    assert.match(glints.url("Data Analyst", ["experienced"]), /keyword=Data%20Analyst&/)
    assert.equal(jobstreet.url("UI/UX Designer", ["intern"]), "https://id.jobstreet.com/id/ui-ux-designer-intern-jobs")
    assert.equal(jobstreet.url("UI/UX Designer", []), "https://id.jobstreet.com/id/ui-ux-designer-jobs")
    assert.equal(glints.filtersLevel, false)
  })

  test("toggling keeps a fixed order and no duplicates", () => {
    assert.deepEqual(toggleJobLevel(["entry"], "intern"), ["intern", "entry"])
    assert.deepEqual(toggleJobLevel(["intern", "entry"], "intern"), ["entry"])
    assert.deepEqual(normalizeJobLevels(["entry", "intern", "entry"]), ["intern", "entry"])
  })
})
