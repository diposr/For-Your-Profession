import { describe, test } from "node:test"
import assert from "node:assert/strict"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import JobReadyPackScreen from "@/components/screens/job-ready-pack"
import SkillMap from "@/components/skill-map"
import { JOB_READY_PACK } from "@/lib/billing"
import { requiredCompetencies } from "@/lib/competencies"

const FREE = { available: false, level: "free" as const, entitlements: [], cohorts: [] }

describe("Job Ready Pack screen (server render)", () => {
  const html = renderToStaticMarkup(createElement(JobReadyPackScreen, { onBack: () => {}, access: FREE }))

  test("says it cannot be bought yet and has no buy or pay button", () => {
    assert.match(html, /Belum bisa dibeli/)
    assert.doesNotMatch(html, /<button[^>]*>\s*(Beli|Bayar|Checkout|Lanjut ke pembayaran)/i)
    assert.doesNotMatch(html, /<form/i)
  })

  test("every pack benefit is marked not available", () => {
    assert.equal((html.match(/Belum tersedia/g) ?? []).length, JOB_READY_PACK.benefits.length)
  })

  test("price options are an interest question, one-time, with a not-interested option", () => {
    for (const p of JOB_READY_PACK.priceOptions) assert.ok(html.includes(`Rp${p.toLocaleString("id-ID")} sekali bayar`), `missing ${p}`)
    assert.match(html, /Belum tertarik/)
    assert.doesNotMatch(html, /per bulan|\/bulan/i)
    assert.match(html, /Sekali bayar, tanpa langganan/)
  })
})

describe("Skill map (server render)", () => {
  test("groups by competency type and marks job-description skills", () => {
    const html = renderToStaticMarkup(
      createElement(SkillMap, {
        required: requiredCompetencies("data-analyst", ["bi-tools"]),
        evidence: [{ id: "bi-tools", matched: ["tableau"] }],
        unmapped: ["Python"],
      })
    )
    assert.match(html, /Teknis/)
    assert.match(html, /Analitis/)
    assert.match(html, /Komunikasi/)
    assert.match(html, /Dari lowongan/)
    assert.match(html, /Python/)
  })
})
