"use client"

import { useState } from "react"
import { ArrowLeft, ExternalLink, Briefcase, Info } from "lucide-react"
import { useQuestProgress } from "@/hooks/use-quest-progress"
import { goalLabel, jobLevelForGoal, type LearnerGoal } from "@/lib/learner"

const font = "'Cabinet Grotesk', sans-serif"

/** Roles worth searching for, per FYP career track (entry-level friendly titles). */
const ROLES: Record<string, string[]> = {
  "data-analyst": ["Data Analyst", "Business Intelligence Analyst", "Business Analyst"],
  "ui-ux-designer": ["UI/UX Designer", "Product Designer", "UX Researcher"],
  "digital-marketing": ["Digital Marketing", "SEO Specialist", "Social Media Specialist"],
  "product-manager": ["Product Manager", "Associate Product Manager", "Product Owner"],
}

type Level = "entry" | "intern"

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

/**
 * Deep links into the public search pages of real job sites. FYP does not
 * scrape, filter or partner with any of them — the user lands on live results.
 */
const PLATFORMS: {
  id: string
  name: string
  note: string
  url: (role: string, level: Level) => string
}[] = [
  {
    id: "linkedin",
    name: "LinkedIn",
    note: "Paling banyak lowongan perusahaan besar & startup",
    url: (role, level) =>
      `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(role)}&location=Indonesia&f_E=${level === "intern" ? 1 : 2}`,
  },
  {
    id: "glints",
    name: "Glints",
    note: "Banyak startup Indonesia & program magang",
    url: (role, level) =>
      `https://glints.com/id/opportunities/jobs/explore?keyword=${encodeURIComponent(level === "intern" ? `${role} intern` : role)}&country=ID&locationName=All+Cities%2FProvinces`,
  },
  {
    id: "jobstreet",
    name: "JobStreet",
    note: "Lowongan dari berbagai industri di seluruh Indonesia",
    url: (role, level) => `https://id.jobstreet.com/id/${slug(level === "intern" ? `${role} intern` : role)}-jobs`,
  },
  {
    id: "kalibrr",
    name: "Kalibrr",
    note: "Fokus talenta muda & fresh graduate",
    url: (role, level) => `https://www.kalibrr.com/id-ID/home/te/${slug(level === "intern" ? `${role} intern` : role)}/1`,
  },
]

interface JobPortalScreenProps {
  careerTrack: string
  trackLabel: string
  onBack: () => void
  /** Opens the Skill Portfolio (or explains why it needs an account). */
  onOpenPortfolio: () => void
  /** Goal from onboarding: picks the level shown first. */
  goal?: LearnerGoal | null
}

export default function JobPortalScreen({ careerTrack, trackLabel, onBack, onOpenPortfolio, goal }: JobPortalScreenProps) {
  const roles = ROLES[careerTrack] ?? ROLES["data-analyst"]
  const [role, setRole] = useState(roles[0])
  const [level, setLevel] = useState<Level>(jobLevelForGoal(goal))
  const { isHydrated, getStats } = useQuestProgress()
  const stats = getStats(careerTrack)

  const chip = (active: boolean) => ({
    fontFamily: font,
    fontSize: "14px",
    fontWeight: 600,
    minHeight: "40px",
    padding: "0 14px",
    background: active ? "#FF4D1C" : "transparent",
    color: active ? "#FFFFFF" : "#CCCCCC",
    border: `1px solid ${active ? "#FF4D1C" : "#333333"}`,
  })

  return (
    <div className="h-full flex flex-col p-5 overflow-y-auto *:shrink-0" style={{ background: "#0A0A0A" }}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-2 pt-2">
        <button onClick={onBack} aria-label="Kembali ke profil" className="w-10 h-10 -ml-2 flex items-center justify-center">
          <ArrowLeft className="w-5 h-5" color="#FAFAFA" />
        </button>
        <h1 style={{ fontFamily: font, fontWeight: 800, fontSize: "24px", color: "#FAFAFA", letterSpacing: "-0.02em" }}>Job Portal</h1>
      </div>
      <p className="mb-5" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#BBBBBB" }}>
        Cari lowongan {trackLabel} asli di situs kerja terpercaya, langsung dari hasil pencarian terbaru.
      </p>

      {/* Role */}
      <p className="mb-2" style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#999999" }}>
        POSISI
      </p>
      <div className="flex flex-wrap gap-2 mb-4" role="radiogroup" aria-label="Posisi">
        {roles.map((r) => (
          <button key={r} role="radio" aria-checked={role === r} onClick={() => setRole(r)} className="rounded-full" style={chip(role === r)}>
            {r}
          </button>
        ))}
      </div>

      {/* Level */}
      <p className="mb-2" style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#999999" }}>
        LEVEL
      </p>
      <div className={`flex gap-2 ${goal ? "mb-2" : "mb-6"}`} role="radiogroup" aria-label="Level">
        {(
          [
            ["entry", "Entry level"],
            ["intern", "Magang"],
          ] as [Level, string][]
        ).map(([value, label]) => (
          <button key={value} role="radio" aria-checked={level === value} onClick={() => setLevel(value)} className="rounded-full" style={chip(level === value)}>
            {label}
          </button>
        ))}
      </div>
      {goal && (
        <p className="mb-6" style={{ fontFamily: font, fontSize: "13px", color: "#999999" }}>
          Dipilihkan {jobLevelForGoal(goal) === "intern" ? "Magang" : "Entry level"} sesuai tujuanmu: {goalLabel(goal)}
        </p>
      )}

      {/* Platforms */}
      <div className="flex flex-col gap-3 mb-6">
        {PLATFORMS.map((p) => (
          <a
            key={p.id}
            href={p.url(role, level)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 rounded-xl transition-colors active:bg-[#242424]"
            style={{ background: "#1C1C1C", border: "1px solid #2A2A2A" }}
          >
            <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: "#2A2A2A" }}>
              <Briefcase className="w-5 h-5" color="#FF8C42" />
            </div>
            <div className="flex-1 min-w-0">
              <p style={{ fontFamily: font, fontWeight: 700, fontSize: "16px", color: "#FAFAFA" }}>Cari di {p.name}</p>
              <p style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.4, color: "#AAAAAA" }}>{p.note}</p>
            </div>
            <ExternalLink className="w-5 h-5 shrink-0" color="#888888" aria-label="Buka di tab baru" />
          </a>
        ))}
      </div>

      {/* Readiness: tie applications back to the user's proof of work */}
      <div className="p-4 rounded-xl mb-4" style={{ background: "rgba(255,77,28,0.10)", border: "1px solid rgba(255,77,28,0.35)" }}>
        <p style={{ fontFamily: font, fontWeight: 800, fontSize: "16px", color: "#FFFFFF" }}>Lamar dengan bukti karya</p>
        <p className="mt-1" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#DDDDDD" }}>
          Tempel link Skill Portfolio di CV atau form lamaran, supaya recruiter bisa langsung melihat karya Capstone-mu.
          {isHydrated && stats.completedDays < stats.totalDays
            ? ` Quest kamu: ${stats.completedDays}/${stats.totalDays} hari selesai.`
            : ""}
        </p>
        <button
          onClick={onOpenPortfolio}
          className="mt-3 w-full rounded-lg"
          style={{ minHeight: "44px", fontFamily: font, fontWeight: 700, fontSize: "15px", background: "#CC3B10", color: "#FFFFFF" }}
        >
          Buka Skill Portfolio
        </button>
      </div>

      {/* Transparency */}
      <p className="flex gap-2 items-start" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#999999" }}>
        <Info className="w-4 h-4 shrink-0 mt-0.5" color="#999999" />
        Lowongan ditampilkan oleh situs masing-masing. FYP tidak menyaring, memverifikasi, atau bekerja sama dengan perusahaan pemasang lowongan.
      </p>
    </div>
  )
}
