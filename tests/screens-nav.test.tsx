import { describe, test } from "node:test"
import assert from "node:assert/strict"
import { renderToStaticMarkup } from "react-dom/server"
import { FeedHeader } from "@/components/screens/feed"
import ProfileScreen from "@/components/screens/profile"
import OnboardingScreen from "@/components/screens/onboarding"
import { QuestProgressProvider } from "@/hooks/use-quest-progress"

// The full Feed mounts only after its providers load stored data (an effect),
// so a server render can't reach it: its header is tested on its own.
const noop = () => {}
const header = (pack: { title: string; source: "ai" | "curated" } | null) =>
  renderToStaticMarkup(<FeedHeader pack={pack} targetTitle="Junior Data Analyst" onBack={noop} onEditTarget={noop} />)

describe("a way back from every Feed (server render)", () => {
  test("a skill Feed has Back top-left, then its title and source", () => {
    const html = header({ title: "Excel untuk Pemula", source: "curated" })
    assert.match(html, /aria-label="Kembali"/)
    assert.ok(html.indexOf('aria-label="Kembali"') < html.indexOf("Excel untuk Pemula"), "Back comes first")
    assert.ok(html.indexOf("Excel untuk Pemula") < html.indexOf("KURASI"))
    assert.doesNotMatch(html, /Cari skill lain/, "no search icon: Back already leads to the search home")
  })

  test("an AI Feed is labelled AI", () => {
    assert.match(header({ title: "SEO", source: "ai" }), />AI</)
  })

  test("the career-track Feed has Back and the target-job chip", () => {
    const html = header(null)
    assert.match(html, /aria-label="Kembali"/)
    assert.match(html, /Target pekerjaan: Junior Data Analyst\. Ubah target/)
  })
})

describe("Profil (server render)", () => {
  const html = renderToStaticMarkup(
    <QuestProgressProvider userId={null}>
      <ProfileScreen
        careerTrack="data-analyst"
        displayName="Budi Santoso"
        targetTitle="Junior Data Analyst"
        onEditTarget={noop}
        onOpenJobs={noop}
        onOpenSaved={noop}
        onSignOut={noop}
        onLearnerPrefsChange={async () => ({ ok: true as const, prefs: { level: "nol" as const, goal: "mulai-karier" as const } })}
      />
    </QuestProgressProvider>
  )

  test("two short menus, Tersimpan first", () => {
    assert.match(html, /Belajar &amp; karier/)
    assert.match(html, />Akun</)
    for (const item of ["Tersimpan", "Target pekerjaan", "Level &amp; Tujuan", "Lowongan", "Ajak teman", "Keluar"]) assert.match(html, new RegExp(item))
    assert.ok(html.indexOf("Tersimpan") < html.indexOf("Target pekerjaan"))
  })

  test("entries that only repeated another control are gone", () => {
    assert.doesNotMatch(html, /Bagikan Portofolio/)
    assert.doesNotMatch(html, /Badge Collection/)
    assert.doesNotMatch(html, /Progres &amp; peta skill/)
    assert.doesNotMatch(html, /Skill di Jalur Ini/)
    assert.match(html, /Skill Portfolio/)
    assert.match(html, /Skill Badges/)
  })

  test("one stats row: XP, quest days, badges", () => {
    assert.match(html, /Total XP/)
    assert.match(html, /Hari quest/)
    assert.match(html, />Badge</)
    assert.doesNotMatch(html, /Tugas Selesai/)
  })
})

describe("job setup: always a way out (server render)", () => {
  test("opened from Profil: the first question already has Back", () => {
    const html = renderToStaticMarkup(
      <OnboardingScreen onComplete={async () => ({ ok: true as const })} initialCareer="data-analyst" known={{ level: "nol", goal: "mulai-karier" }} onSkip={noop} />
    )
    assert.match(html, /aria-label="Kembali"/)
    assert.match(html, /Pekerjaan apa yang kamu incar\?/)
  })

  test("without a way to skip, the first question has no Back", () => {
    const html = renderToStaticMarkup(<OnboardingScreen onComplete={async () => ({ ok: true as const })} />)
    assert.doesNotMatch(html, /aria-label="Kembali"/)
  })
})
