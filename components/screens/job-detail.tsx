"use client"

import { useEffect } from "react"
import { AlertTriangle, Bookmark, Check, ExternalLink, Info, MapPin } from "lucide-react"
import ScreenHeader from "@/components/screen-header"
import { SampleBadge, SponsoredBadge } from "@/components/feed-cards"
import { useActivity } from "@/hooks/use-activity"
import { useTarget } from "@/hooks/use-target"
import { DEMO_PAUSE_EVENT } from "@/hooks/use-demo-mode"
import { track } from "@/lib/analytics-client"
import { getJobListing } from "@/lib/job-listings"
import {
  SKILL_MATCH_DISCLAIMER,
  STATUS_LABELS,
  canApply,
  companyInitials,
  employmentLabel,
  formatDate,
  formatSalary,
  isSample,
  jobStatus,
  scoreJob,
  skillLabel,
  skillMatch,
  skillMatchText,
  workModeLabel,
} from "@/lib/jobs"

const font = "'Cabinet Grotesk', sans-serif"

const SOURCE_LABELS = { sample: "Contoh dari FYP", employer: "Perusahaan", partner: "Mitra FYP", curated: "Dikurasi tim FYP" } as const

/**
 * Full job detail. Applying always opens the official page (applyUrl) in a
 * new tab: FYP has no application form and never receives a CV. Sample
 * listings explain that they are fictional and cannot be applied to.
 */
export default function JobDetailScreen({ jobId, onBack, onOpenJobs }: { jobId: string; onBack: () => void; onOpenJobs: () => void }) {
  const job = getJobListing(jobId)
  const target = useTarget()
  const activity = useActivity()

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: true }))
    return () => {
      window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: false }))
    }
  }, [])

  if (!job) {
    return (
      <div className="h-full flex flex-col" style={{ background: "#0A0A0A" }}>
        <ScreenHeader title="Lowongan" onBack={onBack} />
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-2">
          <p style={{ fontFamily: font, fontSize: "16px", fontWeight: 700, color: "#FAFAFA" }}>Lowongan tidak ditemukan</p>
          <p style={{ fontFamily: font, fontSize: "14px", color: "#999999" }}>Mungkin sudah dihapus dari daftar.</p>
        </div>
      </div>
    )
  }

  const status = jobStatus(job, target.today)
  const sample = isSample(job)
  const applicable = canApply(job, target.today)
  const saved = activity.isSaved("job", job.id)
  const match = skillMatch(job, target.studied)
  const { reasons } = scoreJob(job, { goal: target.goal, learnerGoal: target.learnerGoal, requiredSkills: target.required.map((c) => c.id) }, target.today)

  const toggleSave = () => {
    if (activity.toggleSaved("job", job.id)) track("job_saved", { job_id: job.id })
  }

  const fields: [string, string][] = [
    ["Lokasi", job.location.label],
    ["Cara kerja", workModeLabel(job.location.workMode)],
    ["Tipe", employmentLabel(job.employmentType)],
    ["Gaji", formatSalary(job.salary)],
    ["Pengalaman", job.experience?.label ?? "Tidak dicantumkan"],
    ["Pendidikan", job.education ?? "Tidak dicantumkan"],
    ["Dipublikasikan", formatDate(job.publishedAt)],
    ["Batas lamaran", job.deadline ? formatDate(job.deadline) : "Tidak dicantumkan"],
    ["Sumber", job.source.name || SOURCE_LABELS[job.source.kind]],
    ["Status", STATUS_LABELS[status]],
  ]

  return (
    <div className="h-full flex flex-col" style={{ background: "#0A0A0A" }}>
      <ScreenHeader
        title="Detail lowongan"
        onBack={onBack}
        right={
          <button
            onClick={toggleSave}
            aria-label={saved ? "Hapus lowongan dari simpanan" : "Simpan lowongan"}
            aria-pressed={saved}
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ background: saved ? "#FF4D1C" : "#1C1C1C", color: saved ? "#FFFFFF" : "#BBBBBB" }}
          >
            <Bookmark className="w-5 h-5" fill={saved ? "currentColor" : "none"} />
          </button>
        }
      />
      <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-6">
        <div className="flex items-center gap-2 flex-wrap mt-1">
          {sample && <SampleBadge />}
          {job.sponsored && <SponsoredBadge />}
          {status !== "active" && (
            <span className="inline-flex items-center gap-1" style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, color: status === "expired" ? "#FF6B6B" : "#FFB020" }}>
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden /> {STATUS_LABELS[status]}
            </span>
          )}
        </div>

        {sample && (
          <p className="mt-3 p-3 rounded-xl" role="note" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.5, color: "#0A0A0A", background: "#FFD60A" }}>
            Ini lowongan contoh. Perusahaan dan posisinya fiktif, dibuat untuk menunjukkan cara kerja FYP. Tidak bisa dilamar.
          </p>
        )}

        <div className="flex items-center gap-3 mt-4">
          {job.company.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={job.company.logoUrl} alt="" className="w-14 h-14 rounded-xl object-contain" style={{ background: "#FFFFFF" }} />
          ) : (
            <div
              aria-hidden
              className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: "#232323", border: "1px solid #333333", fontFamily: font, fontWeight: 800, fontSize: "18px", color: "#FF8C42" }}
            >
              {companyInitials(job.company.name)}
            </div>
          )}
          <div className="min-w-0">
            <p style={{ fontFamily: font, fontSize: "15px", fontWeight: 600, color: "#DDDDDD" }}>{job.company.name}</p>
            <p className="flex items-center gap-1" style={{ fontFamily: font, fontSize: "13px", color: "#999999" }}>
              <MapPin className="w-3.5 h-3.5" aria-hidden /> {job.location.label}
            </p>
          </div>
        </div>
        <h2 className="mt-3" style={{ fontFamily: font, fontWeight: 800, fontSize: "26px", lineHeight: 1.2, color: "#FFFFFF" }}>
          {job.title}
        </h2>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 p-4 rounded-xl" style={{ background: "#151515", border: "1px solid #262626" }}>
          {fields.map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt style={{ fontFamily: font, fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", color: "#888888" }}>{k.toUpperCase()}</dt>
              <dd style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.35, color: "#FAFAFA" }}>{v}</dd>
            </div>
          ))}
        </dl>

        <h3 className="mt-5 mb-2" style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#999999" }}>
          SKILL YANG DIMINTA
        </h3>
        <ul className="flex flex-col gap-1.5">
          {job.skillsText.map((s) => (
            <li key={s} style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.45, color: "#E5E5E5" }}>
              • {s}
            </li>
          ))}
        </ul>

        <div className="mt-4 p-4 rounded-xl" style={{ background: "#151515", border: "1px solid #262626" }}>
          <p style={{ fontFamily: font, fontSize: "15px", fontWeight: 700, color: "#FAFAFA" }}>{skillMatchText(match)}</p>
          {match.total > 0 && (
            <ul className="mt-2 flex flex-col gap-1">
              {job.skills.map((s) => {
                const done = target.studied.has(s)
                return (
                  <li key={s} className="flex items-center gap-2" style={{ fontFamily: font, fontSize: "14px", color: done ? "#7BE0A0" : "#AAAAAA" }}>
                    {done ? <Check className="w-4 h-4" strokeWidth={3} aria-hidden /> : <span className="w-4 text-center" aria-hidden>–</span>}
                    {skillLabel(target.goal.track, s)}
                    <span className="sr-only">{done ? "sudah dipelajari di FYP" : "belum dipelajari di FYP"}</span>
                  </li>
                )
              })}
            </ul>
          )}
          <p className="mt-2" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#8A8A8A" }}>
            {SKILL_MATCH_DISCLAIMER}
          </p>
        </div>

        {reasons.length > 0 && (
          <div className="mt-4">
            <h3 className="mb-1.5" style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#999999" }}>
              KENAPA LOWONGAN INI MUNCUL
            </h3>
            <ul className="flex flex-col gap-1">
              {reasons.map((r) => (
                <li key={r} style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.45, color: "#BBBBBB" }}>
                  • {r}
                </li>
              ))}
            </ul>
            {job.sponsored && (
              <p className="mt-1.5" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#8A8A8A" }}>
                Label bersponsor tidak mengubah urutan. Lowongan diurutkan dari kecocokan dengan targetmu.
              </p>
            )}
          </div>
        )}

        <div className="mt-6">
          {applicable ? (
            <a
              href={job.applyUrl!}
              target="_blank"
              rel="noopener noreferrer nofollow"
              onClick={() => track("apply_clicked", { job_id: job.id, job_source: job.source.kind, sponsored: job.sponsored })}
              className="w-full h-12 flex items-center justify-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD60A]"
              style={{ background: "#FF4D1C", fontFamily: font, fontWeight: 700, fontSize: "16px", color: "#FFFFFF" }}
            >
              Lamar di situs resmi <ExternalLink className="w-4 h-4" aria-hidden />
            </a>
          ) : (
            <>
              <button
                disabled
                className="w-full h-12 rounded-xl"
                style={{ background: "#222222", fontFamily: font, fontWeight: 700, fontSize: "16px", color: "#777777", cursor: "not-allowed" }}
              >
                {sample ? "Tidak bisa dilamar (contoh)" : status === "expired" ? "Lowongan sudah ditutup" : "Link lamaran tidak tersedia"}
              </button>
              <button
                onClick={onOpenJobs}
                className="w-full h-12 mt-2 rounded-xl focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
                style={{ background: "#1C1C1C", border: "1px solid #333333", fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA" }}
              >
                Cari lowongan nyata
              </button>
            </>
          )}
          <p className="mt-3 flex items-start gap-1.5" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#999999" }}>
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden />
            {applicable
              ? `Kamu akan dibuka ke halaman ${job.source.name}. FYP tidak menerima lamaran atau CV. Melamar selalu gratis.`
              : "Melamar lowongan selalu gratis dan selalu lewat halaman resmi perusahaan atau situs kerja."}
          </p>
        </div>
      </div>
    </div>
  )
}
