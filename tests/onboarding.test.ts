import { describe, test } from "node:test"
import assert from "node:assert/strict"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { onboardingSteps, stepAnswered } from "@/lib/onboarding"
import OnboardingScreen from "@/components/screens/onboarding"
import LearnerSettingsScreen from "@/components/screens/learner-settings"
import { derivedJobGoal } from "@/lib/job-goal"
import type { PartialLearnerPrefs } from "@/lib/learner"

const EMPTY: PartialLearnerPrefs = { level: null, goal: null }
const ok = async () => ({ ok: true as const })

const count = (html: string, needle: RegExp) => (html.match(needle) ?? []).length

describe("onboarding steps", () => {
  test("new learner: job, level, goal, then the skill map", () => {
    assert.deepEqual(onboardingSteps({ hasJobGoal: false, known: EMPTY }), ["job", "level", "goal", "map"])
  })

  test("existing account asks only what is missing", () => {
    assert.deepEqual(onboardingSteps({ hasJobGoal: true, known: EMPTY }), ["level", "goal"])
    assert.deepEqual(onboardingSteps({ hasJobGoal: true, known: { level: "nol", goal: null } }), ["goal"])
    assert.deepEqual(onboardingSteps({ hasJobGoal: true, known: { level: null, goal: "pindah-karier" } }), ["level"])
    assert.deepEqual(onboardingSteps({ hasJobGoal: true, known: { level: "nol", goal: "pindah-karier" } }), [])
  })

  test("account with level and goal but no target job: job step and its map only", () => {
    assert.deepEqual(onboardingSteps({ hasJobGoal: false, known: { level: "dikit", goal: "mulai-karier" } }), ["job", "map"])
  })

  test("a step needs its own answer to continue; the map needs none", () => {
    assert.equal(stepAnswered("job", { job: false, level: "nol", goal: null }), false)
    assert.equal(stepAnswered("job", { job: true, level: null, goal: null }), true)
    assert.equal(stepAnswered("level", { job: true, level: "nol", goal: null }), true)
    assert.equal(stepAnswered("goal", { job: true, level: "nol", goal: null }), false)
    assert.equal(stepAnswered("map", { job: false, level: null, goal: null }), true)
  })
})

describe("onboarding markup (server render)", () => {
  test("job step first: free-text field, suggestions, optional JD; Lanjut disabled until a job is typed", () => {
    const html = renderToStaticMarkup(createElement(OnboardingScreen, { onComplete: ok }))
    assert.match(html, /Pekerjaan apa yang kamu incar\?/)
    assert.match(html, /type="text"/)
    assert.match(html, /Junior Data Analyst/)
    assert.match(html, /Business Analyst/)
    assert.match(html, /Tempel deskripsi lowongan \(opsional\)/)
    assert.match(html, /Preferensi lowongan \(opsional\)/)
    assert.match(html, /1\/4/)
    assert.match(html, /<button[^>]*disabled=""[^>]*>Lanjut/)
    assert.doesNotMatch(html, /Nanti saja/)
  })

  test("existing account without a target job: title prefilled from the track, skip offered", () => {
    const html = renderToStaticMarkup(
      createElement(OnboardingScreen, { onComplete: ok, initialCareer: "data-analyst", known: { level: "nol", goal: "mulai-karier" }, onSkip: () => {} })
    )
    assert.match(html, /value="Junior Data Analyst"/)
    assert.match(html, /Jalur belajar: Data Analyst/)
    assert.match(html, /1\/2/)
    assert.match(html, /Nanti saja/)
    assert.doesNotMatch(html, /<button[^>]*disabled=""[^>]*>Lanjut/)
  })

  test("existing account with a target job and only the goal missing: one step with skip", () => {
    const html = renderToStaticMarkup(
      createElement(OnboardingScreen, {
        onComplete: ok,
        initialCareer: "product-manager",
        existingGoal: derivedJobGoal("product-manager"),
        known: { level: "dikit", goal: null },
        onSkip: () => {},
      })
    )
    assert.match(html, /Apa tujuan utama kamu\?/)
    assert.match(html, /1\/1/)
    assert.match(html, /Mulai Belajar/)
    assert.match(html, /Nanti saja/)
    assert.equal(count(html, /type="radio"/g), 3)
  })

  test("level step names the target's track", () => {
    const html = renderToStaticMarkup(
      createElement(OnboardingScreen, { onComplete: ok, initialCareer: "data-analyst", existingGoal: derivedJobGoal("data-analyst"), known: EMPTY })
    )
    assert.match(html, /Seberapa jauh kamu sudah belajar Data Analyst\?/)
    assert.match(html, /1\/2/)
    assert.equal(count(html, /checked=""/g), 0)
  })
})

describe("Level & Tujuan settings (server render)", () => {
  test("shows both current values; Simpan disabled until something changes", () => {
    const html = renderToStaticMarkup(
      createElement(LearnerSettingsScreen, {
        prefs: { level: "lumayan", goal: "kembang-karier" },
        onSave: async (p) => ({ ok: true as const, prefs: p }),
        onBack: () => {},
      })
    )
    assert.match(html, /Udah lumayan · Mengembangkan karier/)
    assert.match(html, /<button[^>]*disabled=""[^>]*>Simpan/)
    assert.equal(count(html, /checked=""/g), 2)
    assert.doesNotMatch(html, /Mode demo/)
  })

  test("demo mode says changes are not stored", () => {
    const html = renderToStaticMarkup(
      createElement(LearnerSettingsScreen, {
        prefs: { level: "nol", goal: "mulai-karier" },
        onSave: async (p) => ({ ok: true as const, prefs: p }),
        onBack: () => {},
        isDemo: true,
      })
    )
    assert.match(html, /Mode demo: perubahan hanya berlaku di sesi ini dan tidak disimpan\./)
  })
})
