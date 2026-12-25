"use client"

import { useId, useState } from "react"
import { ArrowLeft, ExternalLink, Briefcase, Info, Check } from "lucide-react"
import { useQuestProgress } from "@/hooks/use-quest-progress"
import { goalLabel, type LearnerGoal } from "@/lib/learner"
import { JOB_LEVEL_OPTIONS, JOB_PLATFORMS, jobLevelsForGoal, toggleJobLevel, type JobLevel } from "@/lib/job-search"

const font = "'Cabinet Grotesk', sans-serif"

/** Roles worth searching for, per FYP career track (entry-level friendly titles). */
const ROLES: Record<string, string[]> = {
  "data-analyst": ["Data Analyst", "Business Intelligence Analyst", "Business Analyst"],
  "ui-ux-designer": ["UI/UX Designer", "Product Designer", "UX Researcher"],
  "digital-marketing": ["Digital Marketing", "SEO Specialist", "Social Media Specialist"],
  "product-manager": ["Product Manager", "Associate Product Manager", "Product Owner"],
}

interface JobPortalScreenProps {
  careerTrack: string
  trackLabel: string
  onBack: () => void
  /** Opens the Skill Portfolio (or explains why it needs an account). */
  onOpenPortfolio: () => void
  /** Goal from onboarding: sets the starting level filter (the parent remounts on change). */
  goal?: LearnerGoal | null
}

export default function JobPortalScreen({ careerTrack, trackLabel, onBack, onOpenPortfolio, goal }: JobPortalScreenProps) {
  const roles = ROLES[careerTrack] ?? ROLES["data-analyst"]
  const [role, setRole] = useState(roles[0])
  const [levels, setLevels] = useState<JobLevel[]>(() => jobLevelsForGoal(goal))
  const levelHeading = useId()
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

      {/* Level: several can be picked; none = all levels */}
      <p id={levelHeading} className="mb-2" style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#999999" }}>
        LEVEL
      </p>
      <div className="flex flex-wrap gap-2 mb-2" role="group" aria-labelledby={levelHeading}>
        {JOB_LEVEL_OPTIONS.map((option) => {
          const checked = levels.includes(option.id)
          return (
            <label key={option.id} className="relative cursor-pointer">
              <input
                type="checkbox"
                checked={checked}
                onChange={() => setLevels((prev) => toggleJobLevel(prev, option.id))}
                className="peer sr-only"
              />
              <span
                className="rounded-full flex items-center gap-1.5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#FFD60A]"
                style={chip(checked)}
              >
                {checked && <Check className="w-3.5 h-3.5" strokeWidth={3} aria-hidden />}
                {option.label}
              </span>
            </label>
          )
        })}
      </div>
      <p className="mb-6" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.5, color: "#AAAAAA" }}>
        {goal ? `Pilihan awal untuk tujuan ${goalLabel(goal)}. Kamu bisa mengubahnya. ` : ""}
        {levels.length === 0
          ? "Tanpa filter level: semua lowongan ditampilkan."
          : levels.length === 1 && levels[0] === "intern"
            ? "LinkedIn memakai filter Magang; situs lain mencari dengan kata “intern”."
            : "Filter level hanya diterapkan di LinkedIn; situs lain menampilkan semua level."}
      </p>

      {/* Platforms */}
      <div className="flex flex-col gap-3 mb-6">
        {JOB_PLATFORMS.map((p) => (
          <a
            key={p.id}
            href={p.url(role, levels)}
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
