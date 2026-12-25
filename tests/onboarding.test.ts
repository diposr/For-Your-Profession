import { describe, test } from "node:test"
import assert from "node:assert/strict"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { onboardingSteps, stepAnswered } from "@/lib/onboarding"
import OnboardingScreen from "@/components/screens/onboarding"
import LearnerSettingsScreen from "@/components/screens/learner-settings"
import type { PartialLearnerPrefs } from "@/lib/learner"

const EMPTY: PartialLearnerPrefs = { level: null, goal: null }
const ok = async () => ({ ok: true as const })

const count = (html: string, needle: RegExp) => (html.match(needle) ?? []).length

describe("onboarding steps", () => {
  test("new learner: career, level, goal", () => {
    assert.deepEqual(onboardingSteps(null, EMPTY), ["career", "level", "goal"])
  })

  test("existing account asks only what is missing", () => {
    assert.deepEqual(onboardingSteps("data-analyst", EMPTY), ["level", "goal"])
    assert.deepEqual(onboardingSteps("data-analyst", { level: "nol", goal: null }), ["goal"])
    assert.deepEqual(onboardingSteps("data-analyst", { level: null, goal: "pindah-karier" }), ["level"])
    assert.deepEqual(onboardingSteps("data-analyst", { level: "nol", goal: "pindah-karier" }), [])
  })

  test("a step needs its own answer to continue", () => {
    assert.equal(stepAnswered("career", { career: null, level: "nol", goal: null }), false)
    assert.equal(stepAnswered("level", { career: "x", level: "nol", goal: null }), true)
    assert.equal(stepAnswered("goal", { career: "x", level: "nol", goal: null }), false)
  })
})

describe("onboarding markup (server render)", () => {
  test("career step: native radios, nothing preselected, no aria-pressed", () => {
    const html = renderToStaticMarkup(createElement(OnboardingScreen, { onComplete: ok }))
    assert.match(html, /Pilih jalur kariermu/)
    assert.equal(count(html, /type="radio"/g), 4)
    assert.equal(count(html, /checked=""/g), 0)
    assert.doesNotMatch(html, /aria-pressed/)
    assert.match(html, /role="radiogroup"/)
    assert.match(html, /1\/3/)
    assert.match(html, /<button[^>]*disabled=""[^>]*>Lanjut/)
    assert.doesNotMatch(html, /Nanti saja/)
  })

  test("existing account with only the goal missing: one step with skip", () => {
    const html = renderToStaticMarkup(
      createElement(OnboardingScreen, {
        onComplete: ok,
        initialCareer: "product-manager",
        known: { level: "dikit", goal: null },
        onSkip: () => {},
      })
    )
    assert.match(html, /Apa tujuan utama kamu\?/)
    assert.match(html, /Biar pengalaman belajar dan rekomendasi peluang karier lebih sesuai dengan langkahmu berikutnya\./)
    assert.match(html, /1\/1/)
    assert.match(html, /Mulai Belajar/)
    assert.match(html, /Nanti saja/)
    assert.equal(count(html, /type="radio"/g), 3)
    assert.match(html, /Mencari pengalaman pertama, melalui magang atau pekerjaan awal\./)
  })

  test("level step names the track and uses the new copy", () => {
    const html = renderToStaticMarkup(createElement(OnboardingScreen, { onComplete: ok, initialCareer: "data-analyst", known: EMPTY }))
    assert.match(html, /Seberapa jauh kamu sudah belajar Data Analyst\?/)
    assert.match(html, /Feed kamu akan menyesuaikan pengalaman belajarmu, supaya materinya tidak terlalu mudah atau terlalu sulit\./)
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
