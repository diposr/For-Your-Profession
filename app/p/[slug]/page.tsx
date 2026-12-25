import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { cache } from "react"
import { ExternalLink } from "lucide-react"
import { createPublicClient } from "@/lib/supabase/public"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { getCareerContent } from "@/lib/content"
import { SLUG_PATTERN } from "@/lib/slug"
import BrandLogo from "@/components/brand-logo"

// Always read fresh data: unpublishing must take effect immediately.
export const dynamic = "force-dynamic"

const font = "'Cabinet Grotesk', sans-serif"

const CAREER_LABELS: Record<string, string> = {
  "data-analyst": "Data Analyst",
  "ui-ux-designer": "UI/UX Designer",
  "digital-marketing": "Digital Marketing",
  "product-manager": "Product Manager",
}

interface PublicEntry {
  career_track: string
  title: string
  problem: string | null
  approach: string | null
  outcome: string | null
  evidence_url: string
  skills: string[]
  submitted_at: string
}

interface PublicPortfolio {
  displayName: string
  headline: string | null
  bio: string | null
  careerTrack: string | null
  entries: PublicEntry[]
}

/**
 * Loads only what the owner chose to publish. RLS already restricts the
 * anonymous role to public rows; the explicit filters and column lists here
 * are a second layer so nothing private is ever selected.
 */
const getPublicPortfolio = cache(async (slug: string): Promise<PublicPortfolio | null> => {
  if (!isSupabaseConfigured || !SLUG_PATTERN.test(slug)) return null
  const supabase = createPublicClient()

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, display_name, headline, bio, career_track")
    .eq("slug", slug)
    .eq("is_public", true)
    .maybeSingle()
  if (error) console.error("[FYP] public profile load failed:", error.message)
  if (!profile) return null

  const { data: entries, error: entriesError } = await supabase
    .from("submissions")
    .select("career_track, title, problem, approach, outcome, evidence_url, skills, submitted_at")
    .eq("user_id", profile.id)
    .eq("is_public", true)
    .order("submitted_at", { ascending: false })
  if (entriesError) console.error("[FYP] public entries load failed:", entriesError.message)

  return {
    displayName: profile.display_name || "Pengguna FYP",
    headline: profile.headline,
    bio: profile.bio,
    careerTrack: profile.career_track,
    entries: (entries ?? []) as PublicEntry[],
  }
})

type PageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const portfolio = await getPublicPortfolio(slug)
  if (!portfolio) return { title: "Portofolio tidak ditemukan · FYP", robots: { index: false } }

  const title = `${portfolio.displayName} · Skill Portfolio | FYP`
  const description =
    portfolio.headline ||
    `${portfolio.entries.length} karya ${CAREER_LABELS[portfolio.careerTrack ?? ""] ?? ""} di FYP`.replace(/\s+/g, " ")
  return {
    title,
    description,
    // Shared by link only; keep personal portfolios out of search engines.
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "profile", url: `/p/${slug}`, images: ["/og-image.png"] },
    twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
  }
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
}

/** Defence in depth: the DB only accepts https URLs, but never render anything else as a link. */
function safeHttpsUrl(url: string): URL | null {
  try {
    const u = new URL(url)
    return u.protocol === "https:" ? u : null
  } catch {
    return null
  }
}

export default async function PublicPortfolioPage({ params }: PageProps) {
  const { slug } = await params
  const portfolio = await getPublicPortfolio(slug)
  if (!portfolio) notFound()

  const { displayName, headline, bio, careerTrack, entries } = portfolio
  const skills = [...new Set(entries.flatMap((e) => e.skills))]

  return (
    <div className="min-h-screen w-full" style={{ background: "#0A0A0A", color: "#FAFAFA" }}>
      {/* This page is for external visitors: skip the app's launch splash. */}
      <style>{"#landing-splash{display:none!important}"}</style>

      <main className="mx-auto w-full px-5 py-10" style={{ maxWidth: "720px" }}>
        <a href="/" className="inline-flex items-center gap-2" aria-label="FYP — For Your Profession">
          <BrandLogo variant="mark" height={28} labelled={false} />
          <span style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.12em", color: "#FF4D1C" }}>
            SKILL PORTFOLIO
          </span>
        </a>

        {/* Identity */}
        <header className="mt-3 mb-8">
          <h1 style={{ fontFamily: font, fontWeight: 800, fontSize: "36px", letterSpacing: "-0.02em", lineHeight: 1.1 }}>
            {displayName}
          </h1>
          {headline && (
            <p className="mt-2" style={{ fontFamily: font, fontSize: "17px", color: "#FF8C42", fontWeight: 500 }}>
              {headline}
            </p>
          )}
          {careerTrack && CAREER_LABELS[careerTrack] && (
            <span
              className="inline-block mt-3 px-3 py-1 rounded-full text-xs"
              style={{ fontFamily: font, fontWeight: 600, border: "1px solid #FF4D1C", color: "#FF4D1C" }}
            >
              Jalur belajar: {CAREER_LABELS[careerTrack]}
            </span>
          )}
          {bio && (
            <p className="mt-4 whitespace-pre-line" style={{ fontFamily: font, fontSize: "15px", color: "#CCCCCC", lineHeight: 1.6 }}>
              {bio}
            </p>
          )}
          {skills.length > 0 && (
            <div className="mt-5">
              <p style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#888888" }}>
                SKILL YANG DIGUNAKAN DALAM KARYA
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                {skills.map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1 rounded-full text-xs"
                    style={{ fontFamily: font, fontWeight: 600, background: "#1C1C1C", border: "1px solid #2A2A2A" }}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </header>

        {/* Work */}
        <section aria-labelledby="work-heading">
          <h2
            id="work-heading"
            className="mb-4"
            style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.1em", color: "#888888" }}
          >
            KARYA ({entries.length})
          </h2>

          {entries.length === 0 ? (
            <p className="p-6 rounded-xl" style={{ fontFamily: font, fontSize: "14px", color: "#888888", background: "#141414" }}>
              Belum ada karya yang dipublikasikan.
            </p>
          ) : (
            <div className="space-y-5">
              {entries.map((entry, index) => {
                const evidence = safeHttpsUrl(entry.evidence_url)
                const quest = getCareerContent(entry.career_track).weeklyQuest.title
                const sections: [string, string | null][] = [
                  ["Masalah", entry.problem],
                  ["Pendekatan", entry.approach],
                  ["Hasil & insight", entry.outcome],
                ]
                return (
                  <article key={index} className="p-5 rounded-2xl" style={{ background: "#141414", border: "1px solid #242424" }}>
                    <h3 style={{ fontFamily: font, fontWeight: 700, fontSize: "20px", lineHeight: 1.3 }}>{entry.title}</h3>
                    <p className="mt-1" style={{ fontFamily: font, fontSize: "13px", color: "#888888" }}>
                      Capstone Project · {quest} · {formatDate(entry.submitted_at)}
                    </p>

                    {entry.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {entry.skills.map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded-full text-xs"
                            style={{ fontFamily: font, fontWeight: 600, background: "#242424" }}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                    <dl className="mt-4 space-y-3">
                      {sections.map(([label, text]) =>
                        text ? (
                          <div key={label}>
                            <dt style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.06em", color: "#888888" }}>
                              {label.toUpperCase()}
                            </dt>
                            <dd
                              className="mt-1 whitespace-pre-line"
                              style={{ fontFamily: font, fontSize: "14px", color: "#D4D4D4", lineHeight: 1.6 }}
                            >
                              {text}
                            </dd>
                          </div>
                        ) : null
                      )}
                    </dl>

                    {evidence && (
                      <a
                        href={evidence.href}
                        target="_blank"
                        rel="noopener noreferrer nofollow ugc"
                        className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg"
                        style={{ fontFamily: font, fontSize: "13px", fontWeight: 700, background: "#FF4D1C", color: "#FFFFFF" }}
                      >
                        <ExternalLink className="w-4 h-4" />
                        Lihat karya · {evidence.hostname.replace(/^www\./, "")}
                      </a>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </section>

        {/* Transparency */}
        <footer className="mt-10 pt-6" style={{ borderTop: "1px solid #242424" }}>
          <p style={{ fontFamily: font, fontSize: "12px", color: "#999999", lineHeight: 1.6 }}>
            Karya di halaman ini dikirim sendiri oleh pemiliknya sebagai tugas Capstone di FYP (For Your Profession).
            FYP mencatat tanggal pengiriman, tetapi tidak menilai atau memverifikasi isi karya. Silakan buka tautan
            karya untuk melihat hasil aslinya.
          </p>
          <a
            href="/"
            className="inline-block mt-4"
            style={{ fontFamily: font, fontSize: "13px", fontWeight: 700, color: "#FF4D1C" }}
          >
            Buat portofolio kamu di FYP →
          </a>
        </footer>
      </main>
    </div>
  )
}
