"use client"

import { useEffect, useId, useState } from "react"
import { AlertTriangle, Briefcase, Check, ChevronRight, ExternalLink, Info } from "lucide-react"
import ScreenHeader from "@/components/screen-header"
import { SampleBadge, SponsoredBadge } from "@/components/feed-cards"
import { useTarget } from "@/hooks/use-target"
import { DEMO_PAUSE_EVENT } from "@/hooks/use-demo-mode"
import { JOB_LEVEL_OPTIONS, JOB_PLATFORMS, jobLevelsForGoal, toggleJobLevel, type JobLevel } from "@/lib/job-search"
import { STATUS_LABELS, companyInitials, employmentLabel, isSample, skillMatch, workModeLabel } from "@/lib/jobs"
import { goalLabel } from "@/lib/learner"

const font = "'Cabinet Grotesk', sans-serif"

/** Search terms per track for the job-site links (entry-level friendly titles). */
const SEARCH_ROLES: Record<string, string[]> = {
  "data-analyst": ["Data Analyst", "Business Intelligence Analyst", "Business Analyst"],
  "ui-ux-designer": ["UI/UX Designer", "Product Designer", "UX Researcher"],
  "digital-marketing": ["Digital Marketing", "SEO Specialist", "Social Media Specialist"],
  "product-manager": ["Product Manager", "Associate Product Manager", "Product Owner"],
}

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

/**
 * All job opportunities for the target: FYP's listings (ranked by relevance)
 * plus search links to real job sites. Replaces the old Profile → Job Portal.
 */
export default function JobsScreen({ onBack, onOpenJob }: { onBack: () => void; onOpenJob: (id: string) => void }) {
  const target = useTarget()
  const roles = SEARCH_ROLES[target.goal.track] ?? SEARCH_ROLES["data-analyst"]
  const typed = target.goal.title.replace(/^junior\s+/i, "")
  const roleOptions = roles.some((r) => r.toLowerCase() === typed.toLowerCase()) ? roles : [typed, ...roles]
  const [role, setRole] = useState(roleOptions[0])
  const [levels, setLevels] = useState<JobLevel[]>(() => jobLevelsForGoal(target.learnerGoal))
  const levelHeading = useId()

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: true }))
    return () => {
      window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: false }))
    }
  }, [])

  return (
    <div className="h-full flex flex-col" style={{ background: "#0A0A0A" }}>
      <ScreenHeader title="Lowongan" onBack={onBack} />
      <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-6">
        <p className="mb-4" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#BBBBBB" }}>
          Untuk target <span style={{ color: "#FAFAFA", fontWeight: 700 }}>{target.goal.title}</span>, diurutkan dari yang paling cocok.
        </p>

        {target.jobs.length === 0 ? (
          <p className="p-4 rounded-xl" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#AAAAAA", background: "#151515" }}>
            Belum ada lowongan di FYP untuk target ini. Cari di situs kerja di bawah.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {target.jobs.map(({ job, status }) => {
              const match = skillMatch(job, target.studied)
              return (
                <li key={job.id}>
                  <button
                    onClick={() => onOpenJob(job.id)}
                    className="w-full text-left flex items-center gap-3 p-3 rounded-xl active:bg-[#242424] focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
                    style={{ background: "#1C1C1C", border: "1px solid #2A2A2A" }}
                  >
                    <span
                      aria-hidden
                      className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: "#262626", fontFamily: font, fontWeight: 800, color: "#FF8C42" }}
                    >
                      {companyInitials(job.company.name)}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="flex items-center gap-1.5 flex-wrap">
                        {isSample(job) && <SampleBadge />}
                        {job.sponsored && <SponsoredBadge />}
                      </span>
                      <span className="block mt-1 truncate" style={{ fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA" }}>
                        {job.title}
                      </span>
                      <span className="block truncate" style={{ fontFamily: font, fontSize: "13px", color: "#999999" }}>
                        {job.company.name} · {employmentLabel(job.employmentType)} · {workModeLabel(job.location.workMode)}
                      </span>
                      <span className="flex items-center gap-1 mt-0.5" style={{ fontFamily: font, fontSize: "12px", color: status === "active" ? "#7BE0A0" : "#FFB020" }}>
                        {status === "active" ? <Check className="w-3 h-3" strokeWidth={3} aria-hidden /> : <AlertTriangle className="w-3 h-3" aria-hidden />}
                        {status === "active" ? `${match.studied.length}/${match.total} skill sudah dipelajari` : STATUS_LABELS[status]}
                      </span>
                    </span>
                    <ChevronRight className="w-5 h-5 shrink-0" color="#666666" aria-hidden />
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        <h2 className="mt-7 mb-1" style={{ fontFamily: font, fontWeight: 800, fontSize: "18px", color: "#FAFAFA" }}>
          Cari lowongan nyata
        </h2>
        <p className="mb-3" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#BBBBBB" }}>
          Hasil pencarian terbaru di situs kerja. Melamar di situs itu, gratis.
        </p>
        <p className="mb-2" style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#999999" }}>
          POSISI
        </p>
        <div className="flex flex-wrap gap-2 mb-4" role="radiogroup" aria-label="Posisi">
          {roleOptions.map((r) => (
            <button key={r} role="radio" aria-checked={role === r} onClick={() => setRole(r)} className="rounded-full" style={chip(role === r)}>
              {r}
            </button>
          ))}
        </div>
        <p id={levelHeading} className="mb-2" style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#999999" }}>
          LEVEL
        </p>
        <div className="flex flex-wrap gap-2 mb-2" role="group" aria-labelledby={levelHeading}>
          {JOB_LEVEL_OPTIONS.map((option) => {
            const checked = levels.includes(option.id)
            return (
              <label key={option.id} className="relative cursor-pointer">
                <input type="checkbox" checked={checked} onChange={() => setLevels((prev) => toggleJobLevel(prev, option.id))} className="peer sr-only" />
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
        <p className="mb-4" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.5, color: "#AAAAAA" }}>
          {target.learnerGoal ? `Pilihan awal untuk tujuan ${goalLabel(target.learnerGoal)}. ` : ""}
          {levels.length === 0
            ? "Tanpa filter level: semua lowongan ditampilkan."
            : levels.length === 1 && levels[0] === "intern"
              ? "LinkedIn memakai filter Magang; situs lain mencari dengan kata “intern”."
              : "Filter level hanya diterapkan di LinkedIn; situs lain menampilkan semua level."}
        </p>
        <div className="flex flex-col gap-2">
          {JOB_PLATFORMS.map((p) => (
            <a
              key={p.id}
              href={p.url(role, levels)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 rounded-xl active:bg-[#242424] focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
              style={{ background: "#1C1C1C", border: "1px solid #2A2A2A" }}
            >
              <span className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: "#2A2A2A" }}>
                <Briefcase className="w-5 h-5" color="#FF8C42" aria-hidden />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block" style={{ fontFamily: font, fontWeight: 700, fontSize: "16px", color: "#FAFAFA" }}>
                  Cari di {p.name}
                </span>
                <span className="block" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.4, color: "#AAAAAA" }}>
                  {p.note}
                </span>
              </span>
              <ExternalLink className="w-5 h-5 shrink-0" color="#888888" aria-label="Buka di tab baru" />
            </a>
          ))}
        </div>
        <p className="mt-4 flex gap-2 items-start" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#999999" }}>
          <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden />
          Lowongan di situs kerja ditampilkan oleh situs masing-masing. FYP tidak menyalin, menyaring, memverifikasi, atau bekerja sama dengan perusahaan pemasang lowongan. Lowongan berlabel CONTOH dibuat FYP untuk demonstrasi.
        </p>
      </div>
    </div>
  )
}
