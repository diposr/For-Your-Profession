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

describe("Skill search home (server render)", () => {
  const render = (props: Partial<Parameters<typeof SkillSearchScreen>[0]> = {}) =>
    renderToStaticMarkup(createElement(SkillSearchScreen, { onSubmit: () => {}, ...props }))
  const count = (html: string, re: RegExp) => (html.match(re) ?? []).length

  test("greets, asks one question, and shows one search box; the level option is folded away", () => {
    const html = render({ displayName: "Budi Santoso", now: new Date("2026-12-26T00:00:00Z") })
    assert.match(html, /Selamat pagi, Budi/)
    assert.match(html, /Mau belajar skill apa hari ini\?/)
    assert.equal(count(html, /role="search"/g), 1)
    assert.match(html, /type="search"/)
    assert.match(html, /maxLength="60"/)
    assert.match(html, /Atur level \(opsional\)/)
    assert.match(html, /aria-expanded="false"/)
    assert.doesNotMatch(html, /Masih nol/, "level choices stay hidden until asked for")
    assert.match(render({ initialLevel: "dikit" }), /Level: Pernah coba dikit/)
  })

  test("six trending skills as quiet chips, with the sources one tap away", () => {
    const html = render()
    assert.match(html, /Lagi tren/)
    for (const label of ["Prompt AI", "Analisis Data", "Keamanan Siber", "Public Speaking", "Otomasi Kerja", "Social Branding"]) assert.match(html, new RegExp(label))
    assert.match(html, /Sumber<\/button>/)
    assert.doesNotMatch(html, /weforum\.org/, "sources stay folded")
    assert.doesNotMatch(html, /disusun AI/, "the AI note moved to the loading screen and the feed's first card")
  })

  test("feeds to resume come first, three at a time, removable only after Kelola", () => {
    const html = render({
      continueItems: [
        { id: "track", title: "Feed jalur Data Analyst", source: "track" },
        { id: "a1", title: "Excel untuk Pemula", source: "ai" },
        { id: "c1", title: "SQL Dasar", source: "curated" },
        { id: "a2", title: "Copywriting Iklan", source: "ai" },
      ],
      onOpenFeed: () => {},
      onRemoveFeed: () => {},
    })
    assert.match(html, /Lanjutkan/)
    assert.ok(html.indexOf("Lanjutkan") < html.indexOf("Lagi tren"))
    assert.match(html, /Feed jalur Data Analyst/)
    assert.match(html, /Excel untuk Pemula/)
    assert.match(html, /Materi kurasi FYP/)
    assert.doesNotMatch(html, /Copywriting Iklan/)
    assert.match(html, /Lihat semua \(4\)/)
    assert.match(html, /Kelola/)
    assert.doesNotMatch(html, /Hapus feed/)
  })

  test("no feeds yet: no Lanjutkan section", () => {
    assert.doesNotMatch(render(), /Lanjutkan/)
  })

  test("signed-out visitors get a sign-in button and are told the feed needs a free account", () => {
    const html = render({ signedOut: true, onSignIn: () => {} })
    assert.match(html, />Masuk</)
    assert.match(html, /Masuk dulu supaya feed-nya bisa dibuat/)
  })

  test("demo mode offers only skills with FYP content and says it uses no AI", () => {
    const html = render({ curatedOnly: true })
    assert.match(html, /Coba skill ini/)
    assert.doesNotMatch(html, /Lagi tren/)
    assert.doesNotMatch(html, /Prompt AI/)
    assert.match(html, /Analisis Data/)
    assert.match(html, /Excel untuk Pemula/)
    assert.match(html, /tanpa AI/)
    assert.doesNotMatch(html, /Sumber/)
  })

  test("when AI can't help, the message comes with skills whose content is already there", () => {
    const html = render({ error: "AI belum aktif di server ini.", recommendTrack: "data-analyst" })
    assert.match(html, /role="alert"/)
    assert.match(html, /AI belum aktif di server ini\./)
    assert.match(html, /SQL Dasar/)
    assert.match(html, /Pivot Table Excel/)
    const starters = render({ error: "AI sedang sibuk." })
    assert.match(starters, /Excel untuk Pemula/)
    assert.match(starters, /Figma Dasar/)
  })

  test("while generating: progress, a cancel button and the AI note, instead of the form", () => {
    const html = render({ loadingQuery: "Figma", onCancel: () => {} })
    assert.match(html, /MENYIAPKAN FEED/)
    assert.match(html, /Figma/)
    assert.match(html, /Batal/)
    assert.match(html, /disusun AI \(Claude\) dan bisa saja keliru/)
    assert.doesNotMatch(html, /role="search"/)
  })
})
