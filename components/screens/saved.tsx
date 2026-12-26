"use client"

import { useState } from "react"
import { Bookmark, Briefcase, ChevronRight, X } from "lucide-react"
import ScreenHeader from "@/components/screen-header"
import { CategoryChip, SampleBadge } from "@/components/feed-cards"
import { useActivity } from "@/hooks/use-activity"
import { useTarget } from "@/hooks/use-target"
import { CATEGORY_LABELS, catalogEntry } from "@/lib/catalog"
import { getJobListing } from "@/lib/job-listings"
import { STATUS_LABELS, isSample, jobStatus } from "@/lib/jobs"

const font = "'Cabinet Grotesk', sans-serif"

type Filter = "all" | "job" | "content"

/** Saved jobs and content (on this device). Content opens at its card in the Feed. */
export default function SavedScreen({
  onOpenJob,
  onOpenInFeed,
  onOpenChallenge,
  onBack,
  reserveTop = false,
}: {
  /** Opened from Profil as a full-screen view. */
  onBack?: () => void
  onOpenJob: (id: string) => void
  onOpenInFeed: (key: string) => void
  onOpenChallenge: (id: string) => void
  reserveTop?: boolean
}) {
  const { activity, toggleSaved } = useActivity()
  const target = useTarget()
  const [filter, setFilter] = useState<Filter>("all")
  const items = activity.saved.filter((s) => filter === "all" || s.kind === filter)
  const counts = { all: activity.saved.length, job: activity.saved.filter((s) => s.kind === "job").length, content: activity.saved.filter((s) => s.kind === "content").length }

  return (
    <div className="h-full flex flex-col" style={{ background: "#0A0A0A" }}>
      <ScreenHeader title="Tersimpan" onBack={onBack} reserveTop={reserveTop} />
      <div className="shrink-0 px-5 pb-3 flex gap-2" role="tablist" aria-label="Jenis simpanan">
        {(
          [
            ["all", "Semua"],
            ["job", "Lowongan"],
            ["content", "Materi & tips"],
          ] as [Filter, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={filter === id}
            onClick={() => setFilter(id)}
            className="h-9 px-3 rounded-full focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
            style={{
              fontFamily: font,
              fontSize: "13px",
              fontWeight: 700,
              background: filter === id ? "#FF4D1C" : "#1C1C1C",
              color: filter === id ? "#FFFFFF" : "#BBBBBB",
              border: `1px solid ${filter === id ? "#FF4D1C" : "#2E2E2E"}`,
            }}
          >
            {label} ({counts[id]})
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-6">
        {items.length === 0 ? (
          <div className="mt-16 flex flex-col items-center text-center gap-3 px-4">
            <Bookmark className="w-10 h-10" color="#444444" aria-hidden />
            <p style={{ fontFamily: font, fontSize: "16px", fontWeight: 700, color: "#FAFAFA" }}>Belum ada yang disimpan</p>
            <p style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#999999" }}>
              Tekan ikon simpan di kartu Feed untuk menyimpan lowongan, materi, atau tips.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {items.map((s) => {
              if (s.kind === "job") {
                const job = getJobListing(s.key)
                const status = job ? jobStatus(job, target.today) : null
                return (
                  <li key={`job:${s.key}`} className="flex items-center gap-2">
                    <button
                      onClick={() => job && onOpenJob(job.id)}
                      disabled={!job}
                      className="flex-1 min-w-0 text-left flex items-center gap-3 p-3 rounded-xl active:bg-[#242424] focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
                      style={{ background: "#1C1C1C", border: "1px solid #2A2A2A" }}
                    >
                      <Briefcase className="w-5 h-5 shrink-0" color="#FF8C42" aria-hidden />
                      <span className="flex-1 min-w-0">
                        <span className="flex items-center gap-1.5">
                          <CategoryChip label={CATEGORY_LABELS.jobs} />
                          {job && isSample(job) && <SampleBadge />}
                        </span>
                        <span className="block mt-1 truncate" style={{ fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA" }}>
                          {job ? job.title : "Lowongan sudah tidak ada"}
                        </span>
                        {job && (
                          <span className="block truncate" style={{ fontFamily: font, fontSize: "12px", color: status === "active" ? "#999999" : "#FFB020" }}>
                            {job.company.name} · {STATUS_LABELS[status!]}
                          </span>
                        )}
                      </span>
                      <ChevronRight className="w-5 h-5 shrink-0" color="#666666" aria-hidden />
                    </button>
                    <RemoveButton label={job?.title ?? "lowongan"} onClick={() => toggleSaved("job", s.key)} />
                  </li>
                )
              }
              const entry = catalogEntry(s.key)
              const inCurrentTrack = entry?.track === target.goal.track
              const open = () => {
                if (!entry || !inCurrentTrack) return
                if (entry.kind === "challenge") onOpenChallenge(entry.contentId)
                else onOpenInFeed(entry.key)
              }
              return (
                <li key={`content:${s.key}`} className="flex items-center gap-2">
                  <button
                    onClick={open}
                    disabled={!entry || !inCurrentTrack}
                    className="flex-1 min-w-0 text-left p-3 rounded-xl active:bg-[#242424] focus-visible:outline-2 focus-visible:outline-[#FFD60A] disabled:opacity-60"
                    style={{ background: "#1C1C1C", border: "1px solid #2A2A2A" }}
                  >
                    <span className="flex items-center gap-1.5">
                      {entry && <CategoryChip label={CATEGORY_LABELS[entry.category]} color={entry.category === "tips" ? "#22C55E" : entry.category === "practice" ? "#FFD60A" : "#FF8C42"} />}
                      {entry && <span style={{ fontFamily: font, fontSize: "12px", color: "#888888" }}>{entry.duration}</span>}
                    </span>
                    <span className="block mt-1" style={{ fontFamily: font, fontWeight: 700, fontSize: "15px", lineHeight: 1.3, color: "#FAFAFA" }}>
                      {entry?.title ?? "Konten sudah tidak ada"}
                    </span>
                    {entry && !inCurrentTrack && (
                      <span className="block mt-0.5" style={{ fontFamily: font, fontSize: "12px", color: "#999999" }}>
                        Dari target sebelumnya. Ganti target untuk membukanya.
                      </span>
                    )}
                  </button>
                  <RemoveButton label={entry?.title ?? "konten"} onClick={() => toggleSaved("content", s.key)} />
                </li>
              )
            })}
          </ul>
        )}
        <p className="mt-6" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#777777" }}>
          Simpanan tersimpan di perangkat ini dan belum tersinkron antar perangkat.
        </p>
      </div>
    </div>
  )
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={`Hapus ${label} dari simpanan`}
      className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
      style={{ background: "#161616", color: "#999999" }}
    >
      <X className="w-4 h-4" />
    </button>
  )
}
