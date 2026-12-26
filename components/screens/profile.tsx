"use client"

import { Bookmark, Briefcase, ChevronRight, LogOut, Gauge, Target, UserPlus } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"
import { getLevel, getBadgeStatus } from "@/lib/content"
import PortfolioScreen from "@/components/screens/portfolio"
import LearnerSettingsScreen from "@/components/screens/learner-settings"
import { EMPTY_PREFS, goalLabel, levelLabel, type LearnerPrefs, type PartialLearnerPrefs } from "@/lib/learner"
import type { SaveResult } from "@/hooks/use-learner-prefs"
import { useQuestProgress } from "@/hooks/use-quest-progress"
import { useBackLayer } from "@/hooks/use-back-layer"
import { DEMO_PAUSE_EVENT } from "@/hooks/use-demo-mode"
import { referralCode } from "@/lib/analytics-client"

const font = "'Cabinet Grotesk', sans-serif"

interface ProfileScreenProps {
  careerTrack: string
  isFullscreen?: boolean
  /** Real name from the signed-in user's profile; falls back to a neutral label. */
  displayName?: string | null
  /** Present only when signed in with Supabase. */
  onSignOut?: () => void | Promise<void>
  /** Called after the user renames themself in the portfolio editor. */
  onDisplayNameChange?: (name: string) => void
  /** Level + goal from onboarding (either may be unset). */
  learnerPrefs?: PartialLearnerPrefs
  /** Saves a new level/goal (demo mode: applied for this visit only). */
  onLearnerPrefsChange?: (prefs: LearnerPrefs) => Promise<SaveResult>
  isDemo?: boolean
  /** Shown as a reminder when level/goal were skipped: re-opens the missing questions. */
  onCompleteLearnerPrefs?: () => void
  /** Target job title shown in the header and the menu. */
  targetTitle: string
  onEditTarget: () => void
  onOpenJobs: () => void
  onOpenSaved: () => void
}

interface MenuItem {
  id: string
  label: string
  icon: ReactNode
  badge?: string
  badgeAccent?: boolean
  detail?: string
  /** Without one the item is not built yet: dimmed, with "Segera hadir". */
  onClick?: () => void | Promise<void>
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0]?.slice(0, 2) ?? ""
  return letters.toUpperCase() || "?"
}

const menuIcon = (Icon: typeof Target) => <Icon className="w-5 h-5" color="#FF8C42" aria-hidden />

/**
 * Profil: who you are, your progress at a glance, and settings. Kept short:
 * one stats row, the badges, and two small menus. Entries that only repeated
 * another control were removed (Bagikan Portofolio = the Skill Portfolio card,
 * Badge Collection = the badge row, Progres = its own tab).
 */
export default function ProfileScreen({
  careerTrack,
  displayName,
  onSignOut,
  onDisplayNameChange,
  learnerPrefs = EMPTY_PREFS,
  onLearnerPrefsChange,
  isDemo = false,
  onCompleteLearnerPrefs,
  targetTitle,
  onEditTarget,
  onOpenJobs,
  onOpenSaved,
}: ProfileScreenProps) {
  const [view, setView] = useState<"main" | "portfolio" | "learner">("main")
  const [shareNotice, setShareNotice] = useState<string | null>(null)
  const [portfolioNotice, setPortfolioNotice] = useState(false)
  // The phone's Back closes Level & Tujuan or Skill Portfolio first.
  useBackLayer(view !== "main", () => setView("main"))

  // Hold the ?demo=1 auto-tour while a sub-screen (portfolio, jobs) is open.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: view !== "main" }))
    return () => {
      window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: false }))
    }
  }, [view])
  const signedIn = Boolean(onSignOut)
  const { totalXP, isHydrated, getStats } = useQuestProgress()
  const stats = getStats(careerTrack)
  const name = displayName?.trim() || "Pelajar FYP"
  const initials = initialsOf(name)
  const { level } = getLevel(totalXP)
  const badges = getBadgeStatus(careerTrack, stats.completedDays)
  const earnedBadges = badges.filter((b) => b.earned)
  /** Show a dash until localStorage has loaded, never a made-up number. */
  const v = (value: string | number) => (isHydrated ? value : "–")

  const openPortfolio = () => (signedIn ? setView("portfolio") : setPortfolioNotice(true))

  /** "Ajak teman": a link with this browser's random referral code (no personal data). */
  const inviteFriend = async () => {
    const url = `${window.location.origin}/?ref=${referralCode()}&utm_source=referral`
    const text = "Aku belajar persiapan kerja di FYP: materi, latihan, dan lowongan sesuai target pekerjaan."
    try {
      if (navigator.share) {
        await navigator.share({ title: "FYP", text, url })
        return
      }
      await navigator.clipboard.writeText(`${text}
${url}`)
      setShareNotice("Link ajakan disalin")
    } catch (error) {
      if ((error as Error)?.name !== "AbortError") setShareNotice("Gagal membagikan, coba lagi")
    }
    setTimeout(() => setShareNotice(null), 2500)
  }

  const learnItems: MenuItem[] = [
    { id: "saved", label: "Tersimpan", icon: menuIcon(Bookmark), detail: "Lowongan, materi, dan tips yang kamu simpan", onClick: onOpenSaved },
    { id: "target", label: "Target pekerjaan", icon: menuIcon(Target), detail: targetTitle, onClick: onEditTarget },
    {
      id: "learner",
      label: "Level & Tujuan",
      icon: menuIcon(Gauge),
      badge: learnerPrefs.level ? levelLabel(learnerPrefs.level) : "Belum diatur",
      badgeAccent: !learnerPrefs.level || !learnerPrefs.goal,
      detail: learnerPrefs.goal ? `Tujuan: ${goalLabel(learnerPrefs.goal)}` : "Tujuan belum diatur",
      onClick: onLearnerPrefsChange ? () => setView("learner") : undefined,
    },
    { id: "jobs", label: "Lowongan", icon: menuIcon(Briefcase), detail: "Lowongan untuk targetmu + situs kerja", onClick: onOpenJobs },
  ]
  const accountItems: MenuItem[] = [
    { id: "invite", label: "Ajak teman", icon: menuIcon(UserPlus), detail: "Bagikan link FYP", onClick: inviteFriend },
    ...(onSignOut ? [{ id: "sign-out", label: "Keluar", icon: menuIcon(LogOut), onClick: onSignOut }] : []),
  ]

  if (view === "learner" && onLearnerPrefsChange) {
    return <LearnerSettingsScreen prefs={learnerPrefs} onSave={onLearnerPrefsChange} onBack={() => setView("main")} isDemo={isDemo} />
  }

  if (view === "portfolio") {
    return <PortfolioScreen onBack={() => setView("main")} onDisplayNameChange={onDisplayNameChange} />
  }

  return (
    <div className="h-full flex flex-col px-5 pt-6 pb-8 overflow-y-auto *:shrink-0" style={{ background: "#0A0A0A" }}>
      {/* Who, and the job they are working towards */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative w-16 h-16 shrink-0 rounded-full flex items-center justify-center" style={{ background: "#FF4D1C" }}>
          <span style={{ fontFamily: font, fontWeight: 700, fontSize: "24px", color: "#FFFFFF" }}>{initials}</span>
          <span
            className="absolute -bottom-2 px-2 py-0.5 rounded-full text-xs"
            style={{ fontFamily: font, fontWeight: 700, background: "#FFD60A", color: "#0A0A0A", border: "2px solid #0A0A0A" }}
          >
            Lv. {v(level)}
          </span>
        </div>
        <div className="min-w-0">
          <h1 className="truncate" style={{ fontFamily: font, fontWeight: 800, fontSize: "22px", color: "#FAFAFA", letterSpacing: "-0.02em" }}>
            {name}
          </h1>
          <p className="truncate" style={{ fontFamily: font, fontSize: "14px", color: "#AAAAAA" }}>
            Target: {targetTitle}
          </p>
        </div>
      </div>

      {/* Reminder after "Nanti saja": non-blocking, re-opens only the missing questions */}
      {onCompleteLearnerPrefs && (
        <div className="mb-4 p-4 rounded-xl flex items-center gap-3" style={{ background: "rgba(255,140,66,0.08)", border: "1px solid rgba(255,140,66,0.35)" }}>
          <p className="flex-1" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.45, color: "#DDDDDD" }}>
            {!learnerPrefs.level && !learnerPrefs.goal
              ? "Level dan tujuanmu belum diatur, jadi Feed masih memakai urutan umum."
              : !learnerPrefs.level
                ? "Levelmu belum diatur, jadi Feed masih memakai urutan umum."
                : "Tujuanmu belum diatur, jadi lowongan belum punya pilihan level awal."}
          </p>
          <button
            onClick={onCompleteLearnerPrefs}
            className="shrink-0 px-3 rounded-lg"
            style={{ minHeight: "40px", fontFamily: font, fontWeight: 700, fontSize: "13px", color: "#FFFFFF", background: "#CC3B10" }}
          >
            Lengkapi
          </button>
        </div>
      )}

      {/* Skill Portfolio: the product's main outcome */}
      <button
        onClick={openPortfolio}
        className="w-full text-left p-4 mb-4 rounded-xl flex items-center gap-3 transition-transform active:scale-[0.99]"
        style={{ background: "#CC3B10", color: "#FFFFFF", border: "1px solid #FF4D1C" }}
      >
        <div className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "rgba(0,0,0,0.18)" }}>
          <Briefcase className="w-5 h-5" color="#FFFFFF" aria-hidden />
        </div>
        <div className="flex-1 min-w-0">
          <p style={{ fontFamily: font, fontWeight: 800, fontSize: "16px", letterSpacing: "-0.01em" }}>Skill Portfolio</p>
          <p style={{ fontFamily: font, fontWeight: 600, fontSize: "14px", lineHeight: 1.4 }}>
            {signedIn ? "Kumpulkan karya Capstone & bagikan lewat satu link" : "Masuk untuk menyimpan dan membagikan karyamu"}
          </p>
        </div>
        <ChevronRight className="w-5 h-5 flex-shrink-0" color="#FFFFFF" aria-hidden />
      </button>

      {portfolioNotice && (
        <p
          role="status"
          className="mb-4 px-3 py-2 rounded-lg"
          style={{ fontFamily: font, fontSize: "13px", color: "#FFD60A", background: "#FFD60A15", border: "1px solid #FFD60A40" }}
        >
          Skill Portfolio butuh akun supaya karyamu tersimpan dan bisa dibagikan. Masuk atau daftar dulu.
        </p>
      )}

      {/* Progress at a glance: one row */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <Stat label="Total XP" value={v(totalXP.toLocaleString())} color="#FAFAFA" />
        <Stat label="Hari quest" value={v(`${stats.completedDays}/${stats.totalDays}`)} color="#FF8C42" />
        <Stat label="Badge" value={v(`${earnedBadges.length}/${badges.length}`)} color="#FFD60A" />
      </div>

      {/* Skill badges */}
      <div className="mb-6">
        <h2 className="mb-3" style={{ fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA" }}>
          Skill Badges
        </h2>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {badges.map((badge) => (
            <div
              key={badge.id}
              title={badge.earned ? undefined : `Selesaikan ${badge.daysRequired} hari quest`}
              className="flex-shrink-0 flex flex-col items-center gap-1.5 p-3 rounded-xl"
              style={{
                background: badge.earned ? "#1C1C1C" : "#0F0F0F",
                border: badge.earned ? "1px solid #FF4D1C40" : "1px dashed #333333",
                minWidth: "80px",
              }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                style={{ background: badge.earned ? "#FF4D1C20" : "#1C1C1C", filter: badge.earned ? "none" : "grayscale(1)", opacity: badge.earned ? 1 : 0.5 }}
              >
                {badge.icon}
              </div>
              <p className="text-center" style={{ fontFamily: font, fontSize: "12px", color: badge.earned ? "#FAFAFA" : "#999999", fontWeight: 600, lineHeight: "1.2" }}>
                {badge.name}
              </p>
              {!badge.earned && <p style={{ fontFamily: font, fontSize: "12px", color: "#999999" }}>Butuh {badge.daysRequired} hari</p>}
            </div>
          ))}
        </div>
      </div>

      {shareNotice && (
        <p role="status" className="mb-2 text-center" style={{ fontFamily: font, fontSize: "13px", color: "#7BE0A0" }}>
          {shareNotice}
        </p>
      )}

      <MenuGroup title="Belajar & karier" items={learnItems} />
      <MenuGroup title="Akun" items={accountItems} />
    </div>
  )
}

function Stat({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-3.5 px-2 rounded-xl gap-1" style={{ background: "#161616" }}>
      <span style={{ fontFamily: font, color: "#999999", fontSize: "12px", fontWeight: 600 }}>{label}</span>
      <span style={{ fontFamily: font, color, fontSize: "20px", fontWeight: 800 }}>{value}</span>
    </div>
  )
}

function MenuGroup({ title, items }: { title: string; items: readonly MenuItem[] }) {
  if (items.length === 0) return null
  return (
    <section className="mb-5" aria-label={title}>
      <h2 className="mb-2 px-1" style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.06em", color: "#888888", textTransform: "uppercase" }}>
        {title}
      </h2>
      <div className="flex flex-col overflow-hidden" style={{ background: "#161616", borderRadius: "14px" }}>
        {items.map((item, index) => {
          const soon = !item.onClick
          return (
            <button
              key={item.id}
              onClick={item.onClick}
              disabled={soon}
              className="flex items-center justify-between gap-3 text-left transition-colors active:bg-[#2A2A2A] disabled:cursor-default"
              style={{ padding: "14px 16px", minHeight: "56px", borderBottom: index < items.length - 1 ? "0.5px solid #2A2A2A" : "none" }}
            >
              <span className="flex items-center gap-3 min-w-0">
                {item.icon}
                <span className="flex flex-col items-start min-w-0">
                  <span className="flex items-center gap-2">
                    <span style={{ fontFamily: font, fontWeight: 600, fontSize: "15px", color: soon ? "#999999" : "#FAFAFA" }}>{item.label}</span>
                    {item.badge && (
                      <span
                        className="px-2 py-[2px] rounded-full text-xs"
                        style={{
                          fontFamily: font,
                          background: item.badgeAccent ? "#FF8C4226" : "#2A2A2A",
                          color: item.badgeAccent ? "#FF8C42" : "#FAFAFA",
                          fontWeight: 700,
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </span>
                  {item.detail && (
                    <span className="truncate max-w-full" style={{ fontFamily: font, fontSize: "12px", color: "#AAAAAA" }}>
                      {item.detail}
                    </span>
                  )}
                </span>
              </span>
              {soon ? (
                <span className="shrink-0" style={{ fontFamily: font, fontSize: "12px", fontWeight: 600, color: "#999999" }}>
                  Segera hadir
                </span>
              ) : (
                <ChevronRight className="w-5 h-5 shrink-0" color="#888888" aria-hidden />
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}
