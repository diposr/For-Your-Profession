import { describe, test } from "node:test"
import assert from "node:assert/strict"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import JobReadyPackScreen from "@/components/screens/job-ready-pack"
import SkillMap from "@/components/skill-map"
import SkillSearchScreen from "@/components/screens/skill-search"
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

describe("Skill search screen (server render)", () => {
  const render = (props: Partial<Parameters<typeof SkillSearchScreen>[0]> = {}) =>
    renderToStaticMarkup(createElement(SkillSearchScreen, { onSubmit: () => {}, ...props }))

  test("asks what skill to learn, with a search box, level chips and suggestions", () => {
    const html = render()
    assert.match(html, /Mau belajar skill apa hari ini\?/)
    assert.match(html, /role="search"/)
    assert.match(html, /type="search"/)
    assert.match(html, /maxLength="60"/)
    assert.match(html, /Masih nol/)
    assert.match(html, /Public speaking/)
    assert.match(html, /disusun AI \(Claude\) dan bisa saja keliru/)
  })

  test("signed-out visitors see that generating needs a free account", () => {
    const html = render({ signedOut: true, onSignIn: () => {} })
    assert.match(html, /perlu akun gratis/)
    assert.match(html, />Masuk</)
  })

  test("demo mode suggests only skills with FYP content and says it uses no AI", () => {
    const html = render({ curatedOnly: true })
    assert.doesNotMatch(html, /Public speaking/)
    assert.match(html, /tanpa AI/)
  })

  test("recent packs and the track Feed are listed", () => {
    const html = render({ recent: [{ id: "abcd1234", title: "Excel untuk Pemula", source: "ai" }], trackFeed: { label: "Data Analyst", onOpen: () => {} } })
    assert.match(html, /Excel untuk Pemula/)
    assert.match(html, /Feed jalur Data Analyst/)
    assert.match(html, />AI</)
  })

  test("while generating, shows progress and a cancel button instead of the form", () => {
    const html = render({ loadingQuery: "Figma", onCancel: () => {} })
    assert.match(html, /MENYIAPKAN FEED/)
    assert.match(html, /Figma/)
    assert.match(html, /Batal/)
    assert.doesNotMatch(html, /role="search"/)
  })
})
