import { describe, test } from "node:test"
import assert from "node:assert/strict"
import {
  GOAL_OPTIONS,
  LEVEL_OPTIONS,
  completePrefs,
  levelChangeNotice,
  missingPrefs,
  parseGoal,
  parseLevel,
  prefsFromMetadata,
  readLearnerPrefs,
} from "@/lib/learner"
import { demoPrefsFromParams, DEMO_PREFS } from "@/hooks/use-demo-mode"

describe("learner values", () => {
  test("goal ids and copy match the spec", () => {
    assert.deepEqual(
      GOAL_OPTIONS.map((o) => [o.id, o.label]),
      [
        ["mulai-karier", "Mulai karier"],
        ["pindah-karier", "Pindah karier"],
        ["kembang-karier", "Mengembangkan karier"],
      ]
    )
    assert.deepEqual(LEVEL_OPTIONS.map((o) => o.id), ["nol", "dikit", "lumayan"])
  })

  test("legacy and demo goal aliases map to the new ids", () => {
    assert.equal(parseGoal("kerja-pertama"), "mulai-karier")
    assert.equal(parseGoal("upskill"), "kembang-karier")
    assert.equal(parseGoal("naik-level"), "kembang-karier")
    assert.equal(parseGoal("pindah-karier"), "pindah-karier")
  })

  test("unknown or wrong-typed values are rejected", () => {
    assert.equal(parseLevel("expert"), null)
    assert.equal(parseLevel(1), null)
    assert.equal(parseGoal(""), null)
    assert.equal(parseGoal(null), null)
    assert.equal(parseGoal("__proto__"), null)
    assert.equal(parseGoal("toString"), null)
  })

  test("partial prefs are kept field by field", () => {
    assert.deepEqual(readLearnerPrefs({ level: "dikit", goal: "nope" }), { level: "dikit", goal: null })
    assert.deepEqual(readLearnerPrefs("garbage"), { level: null, goal: null })
    assert.deepEqual(prefsFromMetadata({ fyp_level: "lumayan", fyp_goal: "upskill", display_name: "X" }), {
      level: "lumayan",
      goal: "kembang-karier",
    })
    assert.deepEqual(prefsFromMetadata(undefined), { level: null, goal: null })
  })

  test("missing questions and completeness", () => {
    assert.deepEqual(missingPrefs({ level: null, goal: null }), ["level", "goal"])
    assert.deepEqual(missingPrefs({ level: "nol", goal: null }), ["goal"])
    assert.deepEqual(missingPrefs({ level: null, goal: "mulai-karier" }), ["level"])
    assert.deepEqual(missingPrefs({ level: "nol", goal: "mulai-karier" }), [])
    assert.equal(completePrefs({ level: "nol", goal: null }), null)
    assert.deepEqual(completePrefs({ level: "nol", goal: "mulai-karier" }), { level: "nol", goal: "mulai-karier" })
  })

  test("level toast only when the level changes", () => {
    assert.equal(levelChangeNotice("nol", "nol"), null)
    assert.equal(levelChangeNotice("nol", "dikit"), "Feed disusun untuk level: Pernah coba dikit")
    assert.equal(levelChangeNotice(null, "lumayan"), "Feed disusun untuk level: Udah lumayan")
  })
})

describe("demo link params", () => {
  const parse = (query: string) => demoPrefsFromParams(new URLSearchParams(query))

  test("defaults: Masih nol + Mulai karier", () => {
    assert.deepEqual(DEMO_PREFS, { level: "nol", goal: "mulai-karier" })
    assert.deepEqual(parse("demo=1"), DEMO_PREFS)
  })

  test("URL values and aliases win", () => {
    assert.deepEqual(parse("demo=1&level=dikit&goal=kerja-pertama"), { level: "dikit", goal: "mulai-karier" })
    assert.deepEqual(parse("demo=1&level=lumayan&goal=naik-level"), { level: "lumayan", goal: "kembang-karier" })
    assert.deepEqual(parse("demo=1&goal=pindah-karier"), { level: "nol", goal: "pindah-karier" })
  })

  test("an invalid value falls back per field, keeping the valid one", () => {
    assert.deepEqual(parse("demo=1&level=pro&goal=pindah-karier"), { level: "nol", goal: "pindah-karier" })
    assert.deepEqual(parse("demo=1&level=dikit&goal=x"), { level: "dikit", goal: "mulai-karier" })
  })
})
