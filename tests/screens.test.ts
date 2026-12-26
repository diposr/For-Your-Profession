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

  test("greets, asks what skill to learn, and shows a search box with a level filter", () => {
    const html = render({ displayName: "Budi Santoso", now: new Date("2026-12-26T00:00:00Z") })
    assert.match(html, /Selamat pagi, Budi/)
    assert.match(html, /Mau belajar skill apa hari ini\?/)
    assert.match(html, /role="search"/)
    assert.match(html, /type="search"/)
    assert.match(html, /maxLength="60"/)
    assert.match(html, /aria-label="Filter level"/)
    assert.match(html, /aria-expanded="false"/)
    assert.match(html, /disusun AI \(Claude\) dan bisa saja keliru/)
  })

  test("lists trending skills with a sources toggle", () => {
    const html = render()
    assert.match(html, /Lagi tren/)
    assert.match(html, /Prompt AI/)
    assert.match(html, /Keamanan Siber/)
    assert.match(html, /Public Speaking/)
    assert.match(html, />.*Sumber</)
  })

  test("recommends one starter per track, or the learner's own track", () => {
    const starters = render()
    assert.match(starters, /Mulai dari sini/)
    assert.match(starters, /Figma Dasar/)
    assert.match(starters, /Product Roadmap/)
    const mine = render({ recommendTrack: "data-analyst" })
    assert.match(mine, /Rekomendasi untukmu/)
    assert.match(mine, /SQL Dasar/)
    assert.match(mine, /Jalur Data Analyst/)
    assert.doesNotMatch(mine, /Figma Dasar/)
  })

  test("signed-out visitors can sign in and are told the feed needs a free account", () => {
    const html = render({ signedOut: true, onSignIn: () => {} })
    assert.match(html, /setelah kamu masuk\. Gratis\./)
    assert.match(html, />Masuk</)
  })

  test("demo mode shows only trending skills with FYP content and says it uses no AI", () => {
    const html = render({ curatedOnly: true })
    assert.doesNotMatch(html, /Public Speaking/)
    assert.doesNotMatch(html, /Prompt AI/)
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
