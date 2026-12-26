"use client"

import type { ReactNode } from "react"
import { Briefcase, Check, ClipboardList, ExternalLink, Lightbulb, MapPin, SkipForward, Bookmark, Info, AlertTriangle } from "lucide-react"
import type { ChallengeRecord } from "@/lib/activity"
import type { CareerTip } from "@/lib/career-tips"
import type { WorkChallenge } from "@/lib/challenge"
import type { LearnerGoal } from "@/lib/learner"
import { JOB_PLATFORMS, jobLevelsForGoal } from "@/lib/job-search"
import {
  SKILL_MATCH_DISCLAIMER,
  STATUS_LABELS,
  companyInitials,
  employmentLabel,
  isSample,
  skillLabel,
  skillMatch,
  skillMatchText,
  workModeLabel,
  type RankedJob,
} from "@/lib/jobs"

const font = "'Cabinet Grotesk', sans-serif"

export function CategoryChip({ label, color = "#FF8C42" }: { label: string; color?: string }) {
  return (
    <span
      className="px-2.5 py-1 rounded-full uppercase"
      style={{ fontFamily: font, fontSize: "11px", fontWeight: 800, letterSpacing: "0.08em", color, border: `1px solid ${color}66`, background: `${color}14` }}
    >
      {label}
    </span>
  )
}

export function SampleBadge() {
  return (
    <span
      className="px-2 py-0.5 rounded"
      title="Lowongan contoh. Perusahaan dan posisinya fiktif."
      style={{ fontFamily: font, fontSize: "11px", fontWeight: 800, letterSpacing: "0.08em", color: "#0A0A0A", background: "#FFD60A" }}
    >
      CONTOH
    </span>
  )
}

export function SponsoredBadge() {
  return (
    <span className="px-2 py-0.5 rounded" style={{ fontFamily: font, fontSize: "11px", fontWeight: 700, color: "#BBBBBB", border: "1px solid #444444" }}>
      Bersponsor
    </span>
  )
}

function IconButton({ label, onClick, pressed, children }: { label: string; onClick: () => void; pressed?: boolean; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
      style={{ background: pressed ? "#FF4D1C" : "rgba(28,28,28,0.85)", color: pressed ? "#FFFFFF" : "#BBBBBB" }}
    >
      {children}
    </button>
  )
}

function Shell({ reserveTop, gradient, children, bottom }: { reserveTop: boolean; gradient: string; children: ReactNode; bottom: ReactNode }) {
  return (
    <div className="h-full flex flex-col" style={{ background: gradient }}>
      <div className={`flex-1 min-h-0 overflow-y-auto px-5 ${reserveTop ? "pt-16" : "pt-5"} pb-2 flex flex-col`}>
        <div className="my-auto flex flex-col">{children}</div>
      </div>
      <div className="shrink-0 flex items-center gap-3 px-5 pt-2 pb-4">{bottom}</div>
    </div>
  )
}

// ============================================================
// Job opportunity
// ============================================================
export function JobFeedCard({
  ranked,
  track,
  studied,
  saved,
  onToggleSave,
  onOpen,
  onSkip,
  reserveTop,
}: {
  ranked: RankedJob
  track: string
  studied: ReadonlySet<string>
  saved: boolean
  onToggleSave: () => void
  onOpen: () => void
  onSkip?: () => void
  reserveTop: boolean
}) {
  const { job, status, reasons } = ranked
  const match = skillMatch(job, studied)
  return (
    <Shell
      reserveTop={reserveTop}
      gradient="linear-gradient(160deg, #FF8C4218 0%, #0A0A0A 55%)"
      bottom={
        <>
          <button
            onClick={onOpen}
            className="flex-1 h-11 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD60A]"
            style={{ background: "#FF4D1C", fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FFFFFF" }}
          >
            Lihat detail
          </button>
          <IconButton label={saved ? "Hapus lowongan dari simpanan" : "Simpan lowongan"} onClick={onToggleSave} pressed={saved}>
            <Bookmark className="h-5 w-5" fill={saved ? "currentColor" : "none"} />
          </IconButton>
          {onSkip && (
            <IconButton label="Konten berikutnya" onClick={onSkip}>
              <SkipForward className="h-5 w-5" />
            </IconButton>
          )}
        </>
      }
    >
      <div className="flex items-center gap-2 flex-wrap">
        <CategoryChip label="Lowongan" />
        {isSample(job) && <SampleBadge />}
        {job.sponsored && <SponsoredBadge />}
      </div>

      <div className="flex items-center gap-3 mt-4">
        <div
          aria-hidden
          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: "#232323", border: "1px solid #333333", fontFamily: font, fontWeight: 800, color: "#FF8C42" }}
        >
          {companyInitials(job.company.name)}
        </div>
        <div className="min-w-0">
          <p style={{ fontFamily: font, fontSize: "14px", fontWeight: 600, color: "#DDDDDD" }}>{job.company.name}</p>
          <p className="flex items-center gap-1" style={{ fontFamily: font, fontSize: "13px", color: "#999999" }}>
            <MapPin className="w-3.5 h-3.5" aria-hidden /> {job.location.label} · {workModeLabel(job.location.workMode)}
          </p>
        </div>
      </div>

      <h3 className="mt-3" style={{ fontFamily: font, fontWeight: 800, fontSize: "24px", lineHeight: 1.2, color: "#FFFFFF", letterSpacing: "-0.01em" }}>
        {job.title}
      </h3>
      <p className="mt-1" style={{ fontFamily: font, fontSize: "14px", color: "#BBBBBB" }}>
        {employmentLabel(job.employmentType)}
        {job.experience ? ` · ${job.experience.label}` : ""}
      </p>
      {status !== "active" && (
        <p className="mt-2 flex items-center gap-1.5" style={{ fontFamily: font, fontSize: "13px", fontWeight: 600, color: status === "stale" ? "#FFB020" : "#FF8C42" }}>
          <AlertTriangle className="w-4 h-4" aria-hidden /> {STATUS_LABELS[status]}
        </p>
      )}

      <div className="mt-4 p-3 rounded-xl" style={{ background: "#151515", border: "1px solid #262626" }}>
        <p style={{ fontFamily: font, fontSize: "14px", fontWeight: 700, color: "#FAFAFA" }}>{skillMatchText(match)}</p>
        {match.total > 0 && (
          <ul className="flex flex-wrap gap-1.5 mt-2" aria-label="Skill di lowongan">
            {job.skills.map((s) => {
              const done = studied.has(s)
              return (
                <li
                  key={s}
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5"
                  style={{ fontFamily: font, fontSize: "12px", color: done ? "#7BE0A0" : "#AAAAAA", border: `1px solid ${done ? "rgba(34,197,94,0.45)" : "#333333"}` }}
                >
                  {done && <Check className="w-3 h-3" strokeWidth={3} aria-hidden />}
                  {skillLabel(track, s)}
                  <span className="sr-only">{done ? " (sudah dipelajari)" : " (belum)"}</span>
                </li>
              )
            })}
          </ul>
        )}
        <p className="mt-2" style={{ fontFamily: font, fontSize: "11px", lineHeight: 1.45, color: "#8A8A8A" }}>
          {SKILL_MATCH_DISCLAIMER}
        </p>
      </div>

      {reasons.length > 0 && (
        <p className="mt-3" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#999999" }}>
          Kenapa muncul: {reasons.slice(0, 2).join(" · ")}
        </p>
      )}
    </Shell>
  )
}

// ============================================================
// Search real job sites (the former Job Portal, now in the Feed)
// ============================================================
export function JobSearchCard({
  roleTitle,
  learnerGoal,
  onOpenJobs,
  reserveTop,
}: {
  roleTitle: string
  learnerGoal: LearnerGoal | null
  onOpenJobs: () => void
  reserveTop: boolean
}) {
  const levels = jobLevelsForGoal(learnerGoal)
  const query = roleTitle.replace(/^junior\s+/i, "")
  return (
    <Shell
      reserveTop={reserveTop}
      gradient="linear-gradient(160deg, #FF4D1C14 0%, #0A0A0A 55%)"
      bottom={
        <button
          onClick={onOpenJobs}
          className="flex-1 h-11 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD60A]"
          style={{ background: "#1C1C1C", border: "1px solid #333333", fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA" }}
        >
          Lihat semua lowongan
        </button>
      }
    >
      <CategoryChip label="Lowongan" />
      <h3 className="mt-4" style={{ fontFamily: font, fontWeight: 800, fontSize: "22px", lineHeight: 1.25, color: "#FFFFFF" }}>
        Cari lowongan {query} yang asli
      </h3>
      <p className="mt-2 mb-4" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#BBBBBB" }}>
        Buka hasil pencarian terbaru langsung di situs kerja. Melamar selalu di halaman resmi, gratis.
      </p>
      <div className="flex flex-col gap-2">
        {JOB_PLATFORMS.map((p) => (
          <a
            key={p.id}
            href={p.url(query, levels)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 rounded-xl active:bg-[#242424] focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
            style={{ background: "#1C1C1C", border: "1px solid #2A2A2A" }}
          >
            <Briefcase className="w-5 h-5 shrink-0" color="#FF8C42" aria-hidden />
            <span className="flex-1" style={{ fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA" }}>
              Cari di {p.name}
            </span>
            <ExternalLink className="w-4 h-4 shrink-0" color="#888888" aria-label="Buka di tab baru" />
          </a>
        ))}
      </div>
      <p className="mt-3 flex gap-1.5 items-start" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#999999" }}>
        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden />
        Lowongan ditampilkan oleh situs masing-masing. FYP tidak menyalin, menyaring, atau memverifikasi lowongan di situs itu.
      </p>
    </Shell>
  )
}

// ============================================================
// Career tip
// ============================================================
export function TipCard({ tip, actions, onSkip, reserveTop }: { tip: CareerTip; actions: ReactNode; onSkip?: () => void; reserveTop: boolean }) {
  return (
    <Shell
      reserveTop={reserveTop}
      gradient="linear-gradient(160deg, #22C55E14 0%, #0A0A0A 55%)"
      bottom={
        <>
          <span className="flex-1" style={{ fontFamily: font, fontSize: "12px", color: "#888888" }}>
            Tips dari FYP Learning
          </span>
          {actions}
          {onSkip && (
            <IconButton label="Konten berikutnya" onClick={onSkip}>
              <SkipForward className="h-5 w-5" />
            </IconButton>
          )}
        </>
      }
    >
      <div className="flex items-center gap-2">
        <CategoryChip label="Tips Karier" color="#22C55E" />
      </div>
      <Lightbulb className="w-8 h-8 mt-5" color="#22C55E" aria-hidden />
      <h3 className="mt-3" style={{ fontFamily: font, fontWeight: 800, fontSize: "22px", lineHeight: 1.25, color: "#FFFFFF" }}>
        {tip.title}
      </h3>
      <ol className="mt-4 flex flex-col gap-3">
        {tip.points.map((point, i) => (
          <li key={i} className="flex gap-3">
            <span
              aria-hidden
              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
              style={{ background: "#22C55E22", color: "#7BE0A0", fontFamily: font, fontWeight: 800, fontSize: "13px" }}
            >
              {i + 1}
            </span>
            <span style={{ fontFamily: font, fontSize: "15px", lineHeight: 1.5, color: "#E5E5E5" }}>{point}</span>
          </li>
        ))}
      </ol>
    </Shell>
  )
}

// ============================================================
// Mini work challenge
// ============================================================
export function ChallengeCard({
  challenge,
  record,
  onStart,
  onSkip,
  reserveTop,
}: {
  challenge: WorkChallenge
  record?: ChallengeRecord
  onStart: () => void
  onSkip?: () => void
  reserveTop: boolean
}) {
  return (
    <Shell
      reserveTop={reserveTop}
      gradient="linear-gradient(160deg, #FFD60A18 0%, #0A0A0A 55%)"
      bottom={
        <>
          <button
            onClick={onStart}
            className="flex-1 h-11 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD60A]"
            style={{ background: "#FF4D1C", fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FFFFFF" }}
          >
            {record ? "Kerjakan lagi" : "Mulai tantangan"}
          </button>
          {onSkip && (
            <IconButton label="Konten berikutnya" onClick={onSkip}>
              <SkipForward className="h-5 w-5" />
            </IconButton>
          )}
        </>
      }
    >
      <div className="flex items-center gap-2">
        <CategoryChip label="Latihan" color="#FFD60A" />
        <span style={{ fontFamily: font, fontSize: "12px", color: "#999999" }}>Tantangan kerja mini · ± {challenge.estimatedMinutes} menit</span>
      </div>
      <ClipboardList className="w-8 h-8 mt-5" color="#FFD60A" aria-hidden />
      <h3 className="mt-3" style={{ fontFamily: font, fontWeight: 800, fontSize: "22px", lineHeight: 1.25, color: "#FFFFFF" }}>
        {challenge.title}
      </h3>
      <p className="mt-3 p-3 rounded-xl" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.55, color: "#DDDDDD", background: "#151515", border: "1px solid #262626" }}>
        “{challenge.brief}”
      </p>
      <p className="mt-3" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.5, color: "#AAAAAA" }}>
        Baca tabel kecil, hitung satu angka, artikan grafik, lalu tulis satu rekomendasi. Data fiktif, untuk latihan.
      </p>
      {record && (
        <p className="mt-2 flex items-center gap-1.5" style={{ fontFamily: font, fontSize: "13px", fontWeight: 700, color: "#7BE0A0" }}>
          <Check className="w-4 h-4" strokeWidth={3} aria-hidden /> Sudah dikerjakan · {record.correct}/{record.graded} jawaban otomatis benar
        </p>
      )}
    </Shell>
  )
}
