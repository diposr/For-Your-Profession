"use client"

import { Bookmark, Share2, Briefcase, ChevronRight, Award, TrendingUp, LogOut, Gauge, Target, UserPlus } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { getCareerContent, getLevel, getBadgeStatus } from "@/lib/content"
import PortfolioScreen from "@/components/screens/portfolio"
import LearnerSettingsScreen from "@/components/screens/learner-settings"
import { EMPTY_PREFS, goalLabel, levelLabel, type LearnerPrefs, type PartialLearnerPrefs } from "@/lib/learner"
import type { SaveResult } from "@/hooks/use-learner-prefs"
import { useQuestProgress } from "@/hooks/use-quest-progress"
import { DEMO_PAUSE_EVENT } from "@/hooks/use-demo-mode"
import { referralCode } from "@/lib/analytics-client"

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
  /** Target job title shown in the menu. */
  targetTitle: string
  onEditTarget: () => void
  onOpenJobs: () => void
  onOpenSaved: () => void
  onOpenProgress: () => void
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0]?.slice(0, 2) ?? ""
  return letters.toUpperCase() || "?"
}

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
  onOpenProgress,
}: ProfileScreenProps) {
  const [view, setView] = useState<"main" | "portfolio" | "learner">("main")
  const [shareNotice, setShareNotice] = useState<string | null>(null)
  const [portfolioNotice, setPortfolioNotice] = useState(false)
  const badgesRef = useRef<HTMLDivElement>(null)

  // Hold the ?demo=1 auto-tour while a sub-screen (portfolio, jobs) is open.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: view !== "main" }))
    return () => {
      window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: false }))
    }
  }, [view])
  const signedIn = Boolean(onSignOut)
  const content = getCareerContent(careerTrack)
  const { totalXP, isHydrated, getStats } = useQuestProgress()
  const stats = getStats(careerTrack)
  const name = displayName?.trim() || "Pelajar FYP"
  const initials = initialsOf(name)
  const { level, toNext } = getLevel(totalXP)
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

  // Items without an onClick are not built yet: they render dimmed with "Segera hadir"
  // instead of looking tappable and doing nothing.
  const menuItems = [
    {
      id: "target",
      label: "Target pekerjaan",
      icon: <Target className="w-5 h-5" color="#FF8C42" />,
      detail: targetTitle,
      onClick: onEditTarget,
    },
    {
      id: "learner",
      label: "Level & Tujuan",
      icon: <Gauge className="w-5 h-5" color="#FF8C42" />,
      badge: learnerPrefs.level ? levelLabel(learnerPrefs.level) : "Belum diatur",
      badgeAccent: !learnerPrefs.level || !learnerPrefs.goal,
      detail: learnerPrefs.goal ? `Tujuan: ${goalLabel(learnerPrefs.goal)}` : "Tujuan belum diatur",
      onClick: onLearnerPrefsChange ? () => setView("learner") : undefined,
    },
    { id: "saved", label: "Tersimpan", icon: <Bookmark className="w-5 h-5" color="#FF8C42" />, detail: "Lowongan, materi, dan tips yang kamu simpan", onClick: onOpenSaved },
    { id: "share", label: "Bagikan Portofolio", icon: <Share2 className="w-5 h-5" color="#FF8C42" />, onClick: openPortfolio },
    {
      id: "badges",
      label: "Badge Collection",
      icon: <Award className="w-5 h-5" color="#FF8C42" />,
      badge: `${earnedBadges.length}/${badges.length}`,
      onClick: () => badgesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
    },
    { id: "jobs", label: "Lowongan", icon: <Briefcase className="w-5 h-5" color="#FF8C42" />, detail: "Lowongan untuk targetmu + situs kerja", onClick: onOpenJobs },
    { id: "progress", label: "Progres & peta skill", icon: <TrendingUp className="w-5 h-5" color="#FF8C42" />, onClick: onOpenProgress },
    { id: "invite", label: "Ajak teman", icon: <UserPlus className="w-5 h-5" color="#FF8C42" />, detail: "Bagikan link FYP", onClick: inviteFriend },
    ...(onSignOut
      ? [{ id: "sign-out", label: "Keluar", icon: <LogOut className="w-5 h-5" color="#FF8C42" />, onClick: onSignOut }]
      : []),
  ] as {
    id: string
    label: string
    icon: React.ReactNode
    badge?: string
    badgeAccent?: boolean
    detail?: string
    onClick?: () => void | Promise<void>
  }[]

  if (view === "learner" && onLearnerPrefsChange) {
    return <LearnerSettingsScreen prefs={learnerPrefs} onSave={onLearnerPrefsChange} onBack={() => setView("main")} isDemo={isDemo} />
  }

  if (view === "portfolio") {
    return <PortfolioScreen onBack={() => setView("main")} onDisplayNameChange={onDisplayNameChange} />
  }

  return (
    <div
      className="h-full flex flex-col p-5 overflow-y-auto *:shrink-0"
      style={{ background: '#0A0A0A' }}
    >
      {/* Profile Header */}
      <div className="flex flex-col items-center mt-6 mb-6 gap-2">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center relative"
          style={{ background: '#FF4D1C' }}
        >
          <span
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: '24px',
              color: '#FFFFFF'
            }}
          >
            {initials}
          </span>
          <div
            className="absolute -bottom-2 px-2 py-0.5 rounded-full text-xs"
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontWeight: 700,
              background: '#FFD60A',
              color: '#0A0A0A',
              border: '2px solid #0A0A0A'
            }}
          >
            Lv. {v(level)}
          </div>
        </div>

        <div className="flex flex-col items-center gap-2">
          <h1
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: '20px',
              color: '#FAFAFA',
              letterSpacing: '-0.02em'
            }}
          >
            {name}
          </h1>
          <span
            className="px-3 py-1 rounded-full text-xs uppercase"
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontWeight: 600,
              letterSpacing: '0.05em',
              background: 'transparent',
              border: '1px solid #FF4D1C',
              color: '#FF4D1C'
            }}
          >
            {targetTitle}
          </span>
          <div className="flex items-center gap-1.5 mt-1">
            <TrendingUp className="w-3 h-3" color="#FFD60A" />
            <p
              style={{
                fontFamily: "'Cabinet Grotesk', sans-serif",
                fontSize: '13px',
                color: '#FFD60A',
                fontWeight: 500
              }}
            >
              {v(`${stats.completedDays}/${stats.totalDays}`)} hari quest selesai
            </p>
          </div>
        </div>
      </div>

      {/* Skill Portfolio: the product's main outcome, so it leads the page */}
      <button
        onClick={openPortfolio}
        className="w-full text-left p-4 mb-4 rounded-xl flex items-center gap-3 transition-transform active:scale-[0.99]"
        style={{ background: '#CC3B10', color: '#FFFFFF', border: '1px solid #FF4D1C' }}
      >
        <div className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(0,0,0,0.18)' }}>
          <Briefcase className="w-5 h-5" color="#FFFFFF" />
        </div>
        <div className="flex-1 min-w-0">
          <p style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 800, fontSize: '16px', letterSpacing: '-0.01em' }}>
            Skill Portfolio
          </p>
          <p style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 600, fontSize: '14px', lineHeight: 1.4 }}>
            {signedIn ? "Kumpulkan karya Capstone & bagikan lewat satu link" : "Masuk untuk menyimpan dan membagikan karyamu"}
          </p>
        </div>
        <ChevronRight className="w-5 h-5 flex-shrink-0" color="#FFFFFF" />
      </button>

      {portfolioNotice && (
        <p
          role="status"
          className="mb-4 px-3 py-2 rounded-lg"
          style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: '13px', color: '#FFD60A', background: '#FFD60A15', border: '1px solid #FFD60A40' }}
        >
          Skill Portfolio butuh akun supaya karyamu tersimpan dan bisa dibagikan. Masuk atau daftar dulu.
        </p>
      )}

      {/* Career Score Card */}
      <div
        className="p-4 mb-6 rounded-xl"
        style={{
          background: 'linear-gradient(135deg, #FF4D1C15 0%, #1C1C1C 100%)',
          border: '1px solid #FF4D1C40'
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <span
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontSize: '12px',
              color: '#999999',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase'
            }}
          >
            Total XP
          </span>
          <span
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontSize: '12px',
              color: '#FF4D1C',
              fontWeight: 600
            }}
          >
            {isHydrated ? `Level ${level} · ${toNext} XP lagi` : "–"}
          </span>
        </div>
        <div className="flex items-baseline gap-1">
          <span
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontSize: '32px',
              color: '#FFFFFF',
              fontWeight: 800,
              letterSpacing: '-0.02em'
            }}
          >
            {v(totalXP.toLocaleString())}
          </span>
          <span
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontSize: '14px',
              color: '#888888',
              fontWeight: 600
            }}
          >
            XP
          </span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="flex gap-3 mb-6">
        <div
          className="flex-1 flex flex-col items-center justify-center py-4 px-3 rounded-xl gap-1"
          style={{ background: '#1C1C1C' }}
        >
          <span
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              color: '#888888',
              fontSize: '12px',
              fontWeight: 500
            }}
          >
            Hari Selesai
          </span>
          <span
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              color: '#FF4D1C',
              fontSize: '20px',
              fontWeight: 700
            }}
          >
            {v(`${stats.completedDays}/${stats.totalDays}`)}
          </span>
        </div>

        <div
          className="flex-1 flex flex-col items-center justify-center py-4 px-3 rounded-xl gap-1"
          style={{ background: '#1C1C1C' }}
        >
          <span
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              color: '#888888',
              fontSize: '12px',
              fontWeight: 500
            }}
          >
            Tugas Selesai
          </span>
          <span
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              color: '#FF8C42',
              fontSize: '20px',
              fontWeight: 700
            }}
          >
            {v(stats.completedCount)}
          </span>
        </div>

        <div
          className="flex-1 flex flex-col items-center justify-center py-4 px-3 rounded-xl gap-1"
          style={{ background: '#1C1C1C' }}
        >
          <span
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              color: '#888888',
              fontSize: '12px',
              fontWeight: 500
            }}
          >
            Badge
          </span>
          <span
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              color: '#FFD60A',
              fontSize: '20px',
              fontWeight: 700
            }}
          >
            {v(earnedBadges.length)}
          </span>
        </div>
      </div>

      {/* Skill Badges Section */}
      <div className="mb-6 scroll-mt-4" ref={badgesRef}>
        <div className="flex items-center justify-between mb-3">
          <h2
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: '14px',
              color: '#FAFAFA'
            }}
          >
            Skill Badges
          </h2>
          <span
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontSize: '12px',
              color: '#999999'
            }}
          >
            {earnedBadges.length}/{badges.length}
          </span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {badges.map((badge) => (
            <div
              key={badge.id}
              title={badge.earned ? undefined : `Selesaikan ${badge.daysRequired} hari quest`}
              className="flex-shrink-0 flex flex-col items-center gap-1.5 p-3 rounded-xl"
              style={{
                background: badge.earned ? '#1C1C1C' : '#0F0F0F',
                border: badge.earned ? '1px solid #FF4D1C40' : '1px dashed #333333',
                minWidth: '80px'
              }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                style={{
                  background: badge.earned ? '#FF4D1C20' : '#1C1C1C',
                  filter: badge.earned ? 'none' : 'grayscale(1)',
                  opacity: badge.earned ? 1 : 0.5
                }}
              >
                {badge.icon}
              </div>
              <p
                className="text-center"
                style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  fontSize: '12px',
                  color: badge.earned ? '#FAFAFA' : '#999999',
                  fontWeight: 600,
                  lineHeight: '1.2'
                }}
              >
                {badge.name}
              </p>
              {!badge.earned && (
                <p style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: '12px', color: '#999999' }}>
                  Butuh {badge.daysRequired} hari
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Top Skills Section */}
      <div className="mb-6">
        <h2
          className="mb-3"
          style={{
            fontFamily: "'Cabinet Grotesk', sans-serif",
            fontWeight: 700,
            fontSize: '14px',
            color: '#FAFAFA'
          }}
        >
          Skill di Jalur Ini
        </h2>
        <div className="flex flex-wrap gap-2">
          {content.topSkills.map((skill, i) => (
            <span
              key={skill}
              className="px-3 py-1.5 rounded-full text-xs"
              style={{
                fontFamily: "'Cabinet Grotesk', sans-serif",
                fontWeight: 600,
                background: i === 0 ? '#FF4D1C' : '#1C1C1C',
                color: i === 0 ? '#FFFFFF' : '#FAFAFA',
                border: i === 0 ? 'none' : '1px solid #2A2A2A'
              }}
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Reminder after "Nanti saja": non-blocking, re-opens only the missing questions */}
      {onCompleteLearnerPrefs && (
        <div
          className="mb-4 p-4 rounded-xl flex items-center gap-3"
          style={{ background: 'rgba(255,140,66,0.08)', border: '1px solid rgba(255,140,66,0.35)' }}
        >
          <p className="flex-1" style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: '13px', lineHeight: 1.45, color: '#DDDDDD' }}>
            {!learnerPrefs.level && !learnerPrefs.goal
              ? "Level dan tujuanmu belum diatur, jadi Feed masih memakai urutan umum."
              : !learnerPrefs.level
                ? "Levelmu belum diatur, jadi Feed masih memakai urutan umum."
                : "Tujuanmu belum diatur, jadi lowongan belum punya pilihan level awal."}
          </p>
          <button
            onClick={onCompleteLearnerPrefs}
            className="shrink-0 px-3 rounded-lg"
            style={{ minHeight: '40px', fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 700, fontSize: '13px', color: '#FFFFFF', background: '#CC3B10' }}
          >
            Lengkapi
          </button>
        </div>
      )}

      {shareNotice && (
        <p role="status" className="mb-2 text-center" style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: '13px', color: '#7BE0A0' }}>
          {shareNotice}
        </p>
      )}

      {/* Menu List */}
      <div
        className="flex flex-col overflow-hidden"
        style={{
          background: '#1C1C1C',
          borderRadius: '12px'
        }}
      >
        {menuItems.map((item, index) => {
          const soon = !item.onClick
          return (
          <button
            key={item.id}
            onClick={item.onClick}
            disabled={soon}
            className="flex items-center justify-between transition-colors active:bg-[#2A2A2A] disabled:cursor-default"
            style={{
              padding: '14px 16px',
              minHeight: '52px',
              borderBottom: index < menuItems.length - 1 ? '0.5px solid #2A2A2A' : 'none',
            }}
          >
            <div className="flex items-center gap-3">
              {item.icon}
              <span className="flex flex-col items-start text-left">
                <span
                  style={{
                    fontFamily: "'Cabinet Grotesk', sans-serif",
                    fontWeight: 500,
                    fontSize: '14px',
                    color: soon ? '#999999' : '#FAFAFA'
                  }}
                >
                  {item.label}
                </span>
                {item.detail && (
                  <span style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: '12px', color: '#AAAAAA' }}>
                    {item.detail}
                  </span>
                )}
              </span>
              {item.badge && (
                <span
                  className="px-2 py-[2px] rounded-full text-xs ml-1"
                  style={{
                    fontFamily: "'Cabinet Grotesk', sans-serif",
                    background: item.badgeAccent ? '#FF8C4226' : '#2A2A2A',
                    color: item.badgeAccent ? '#FF8C42' : '#FAFAFA',
                    fontWeight: 700
                  }}
                >
                  {item.badge}
                </span>
              )}
            </div>
            {soon ? (
              <span style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: '12px', fontWeight: 600, color: '#999999' }}>
                Segera hadir
              </span>
            ) : (
              <ChevronRight className="w-5 h-5" color="#888888" />
            )}
          </button>
          )
        })}
      </div>
    </div>
  )
}
