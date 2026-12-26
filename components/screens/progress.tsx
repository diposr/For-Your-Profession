"use client"

import { useState } from "react"
import { CalendarDays, ChevronRight, ClipboardList, Package, Target } from "lucide-react"
import ScreenHeader from "@/components/screen-header"
import SkillMap from "@/components/skill-map"
import CampusCode from "@/components/campus-code"
import QuestScreen from "@/components/screens/quest"
import { useActivity } from "@/hooks/use-activity"
import { useTarget } from "@/hooks/use-target"
import { useBackLayer } from "@/hooks/use-back-layer"
import { challengesForTrack } from "@/lib/challenge"
import { READINESS_DISCLAIMER } from "@/lib/skill-progress"
import type { MyAccess } from "@/app/actions/entitlements"
import type { LearnerLevel } from "@/lib/learner"

const font = "'Cabinet Grotesk', sans-serif"

function Stat({ value, total, label }: { value: number; total: number; label: string }) {
  return (
    <div className="p-3 rounded-xl" style={{ background: "#151515", border: "1px solid #262626" }}>
      <p style={{ fontFamily: font, fontWeight: 800, fontSize: "22px", color: "#FAFAFA" }}>
        {value}
        <span style={{ fontSize: "14px", color: "#777777" }}>/{total}</span>
      </p>
      <p style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.35, color: "#AAAAAA" }}>{label}</p>
    </div>
  )
}

function Row({ icon, title, detail, onClick }: { icon: React.ReactNode; title: string; detail: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left flex items-center gap-3 p-4 rounded-xl active:bg-[#242424] focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
      style={{ background: "#1C1C1C", border: "1px solid #2A2A2A" }}
    >
      <span className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: "#2A2A2A" }}>
        {icon}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block" style={{ fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA" }}>
          {title}
        </span>
        <span className="block" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.4, color: "#AAAAAA" }}>
          {detail}
        </span>
      </span>
      <ChevronRight className="w-5 h-5 shrink-0" color="#666666" aria-hidden />
    </button>
  )
}

/**
 * My progress for the target job: simple counts, the skill map with separate
 * states (studied / quiz / practiced / demonstrated), the mini challenge, the
 * existing 7-day plan, the Job Ready Pack and campus access.
 */
export default function ProgressScreen({
  onEditTarget,
  onOpenChallenge,
  onOpenPack,
  onOpenInFeed,
  learnerLevel,
  access,
  signedIn,
  campusCode,
  onAccessChanged,
  reserveTop = false,
}: {
  onEditTarget: () => void
  onOpenChallenge: (id: string) => void
  onOpenPack: () => void
  onOpenInFeed: (key: string) => void
  learnerLevel: LearnerLevel | null
  access: MyAccess
  signedIn: boolean
  campusCode?: string
  onAccessChanged: () => void
  reserveTop?: boolean
}) {
  const target = useTarget()
  const { activity } = useActivity()
  const [view, setView] = useState<"main" | "plan">("main")
  useBackLayer(view === "plan", () => setView("main"))
  const challenge = challengesForTrack(target.goal.track)[0] ?? null
  const s = target.summary

  if (view === "plan") {
    return (
      <div className="h-full flex flex-col" style={{ background: "#0A0A0A" }}>
        <ScreenHeader title="Rencana 7 Hari" onBack={() => setView("main")} reserveTop={reserveTop} />
        <div className="flex-1 min-h-0 overflow-y-auto">
          <QuestScreen careerTrack={target.goal.track} onOpenInFeed={onOpenInFeed} learnerLevel={learnerLevel} />
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col" style={{ background: "#0A0A0A" }}>
      <ScreenHeader title="Progres" reserveTop={reserveTop} />
      <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-8">
        {/* Target */}
        <section className="p-4 rounded-xl" style={{ background: "linear-gradient(135deg, rgba(255,77,28,0.16), rgba(255,140,66,0.06))", border: "1px solid rgba(255,77,28,0.35)" }}>
          <p className="flex items-center gap-1.5" style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#FF8C42" }}>
            <Target className="w-4 h-4" aria-hidden /> TARGET PEKERJAAN
          </p>
          <p className="mt-1" style={{ fontFamily: font, fontWeight: 800, fontSize: "20px", color: "#FFFFFF" }}>
            {target.goal.title}
          </p>
          {target.role?.note && (
            <p className="mt-1" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.45, color: "#DDDDDD" }}>
              {target.role.note}
            </p>
          )}
          {target.derived && (
            <p className="mt-1" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.45, color: "#DDDDDD" }}>
              Target ini dibuat otomatis dari jalur belajarmu. Atur sendiri supaya Feed dan lowongan lebih tepat.
            </p>
          )}
          <p className="mt-1" style={{ fontFamily: font, fontSize: "13px", color: "#BBBBBB" }}>
            {target.goal.jdSkills.length ? `${target.goal.jdSkills.length} skill diprioritaskan dari lowongan yang kamu tempel` : "Belum ada lowongan yang ditempel"}
          </p>
          <button
            onClick={onEditTarget}
            className="mt-3 h-10 px-4 rounded-lg focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
            style={{ background: "#FF4D1C", color: "#FFFFFF", fontFamily: font, fontWeight: 700, fontSize: "14px" }}
          >
            {target.derived ? "Atur target" : "Ubah target"}
          </button>
        </section>

        {/* Counts */}
        <div className="grid grid-cols-2 gap-2 mt-4">
          <Stat value={s.lessonsDone} total={s.lessonsTotal} label="Materi FYP selesai" />
          <Stat value={s.quizzesCorrect} total={s.quizzesTotal} label="Kuis dijawab benar" />
          <Stat value={s.challengesDone} total={s.challengesTotal} label="Tantangan kerja selesai" />
          <Stat value={s.skillsWithEvidence} total={s.skillsTotal} label="Skill target dengan bukti belajar" />
        </div>
        <p className="mt-2" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#999999" }}>
          {READINESS_DISCLAIMER}
        </p>

        {/* Practice */}
        <div className="mt-5 flex flex-col gap-2">
          {challenge ? (
            <Row
              icon={<ClipboardList className="w-5 h-5" color="#FFD60A" aria-hidden />}
              title="Tantangan kerja mini"
              detail={activity.challenges[challenge.id] ? `Selesai · ${activity.challenges[challenge.id].correct}/${activity.challenges[challenge.id].graded} benar · kerjakan lagi` : `${challenge.title} · ± ${challenge.estimatedMinutes} menit`}
              onClick={() => onOpenChallenge(challenge.id)}
            />
          ) : (
            <div className="flex items-center gap-3 p-4 rounded-xl" style={{ background: "#141414", border: "1px dashed #2A2A2A" }}>
              <ClipboardList className="w-5 h-5 shrink-0" color="#555555" aria-hidden />
              <p style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.45, color: "#888888" }}>
                Tantangan kerja untuk jalur ini sedang disiapkan. Saat ini baru tersedia untuk Data Analyst.
              </p>
            </div>
          )}
          <Row icon={<CalendarDays className="w-5 h-5" color="#FF8C42" aria-hidden />} title="Rencana 7 Hari" detail="Tugas harian dan Capstone untuk Skill Portfolio" onClick={() => setView("plan")} />
          <Row icon={<Package className="w-5 h-5" color="#FF8C42" aria-hidden />} title="FYP Job Ready Pack" detail="Paket persiapan 14 hari · belum bisa dibeli" onClick={onOpenPack} />
        </div>

        {/* Skill map */}
        <h2 className="mt-7 mb-1" style={{ fontFamily: font, fontWeight: 800, fontSize: "18px", color: "#FAFAFA" }}>
          Peta skill
        </h2>
        <p className="mb-3" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.5, color: "#AAAAAA" }}>
          Materi = materi FYP selesai · Kuis = kuis materi itu benar · Latihan = tantangan kerja selesai · Terbukti di kerja = dinilai dari hasil kerja nyata (belum ada di FYP).
        </p>
        <SkillMap required={target.required} progress={target.progress} />

        <div className="mt-6">
          <CampusCode signedIn={signedIn} access={access} initialCode={campusCode} onJoined={onAccessChanged} />
        </div>
      </div>
    </div>
  )
}
