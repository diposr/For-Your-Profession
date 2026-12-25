"use client"

import { useEffect, useState } from "react"
import { useAppState } from "@/hooks/use-app-state"
import { useDemoMode } from "@/hooks/use-demo-mode"
import { useAuth } from "@/hooks/use-auth"
import { useLearnerPrefs, type SaveResult } from "@/hooks/use-learner-prefs"
import { SAVE_ERRORS } from "@/lib/learner-persistence"
import { EMPTY_PREFS, levelChangeNotice, missingPrefs, type LearnerLevel, type LearnerPrefs, type PartialLearnerPrefs } from "@/lib/learner"
import { QuestProgressProvider } from "@/hooks/use-quest-progress"
import { clearAllDrafts } from "@/lib/drafts"
import { updateCareerTrack } from "@/app/actions/profile"
import AuthScreen from "@/components/screens/auth"
import OnboardingScreen, { type OnboardingResult } from "@/components/screens/onboarding"
import FeedScreen from "@/components/screens/feed"
import QuestScreen from "@/components/screens/quest"
import ProfileScreen from "@/components/screens/profile"
import BottomNav from "@/components/bottom-nav"
import { FullScreenLoader } from "@/components/logo-loader"

/**
 * Demo mode overlay — small floating badge with a progress bar.
 * Shown only when ?demo=1 is in the URL. Auto-cycles tabs and shows
 * the judge a visible countdown of when the next tab will activate.
 */
function DemoOverlay({
  activeTab,
  timeRemaining,
  totalDuration,
}: {
  activeTab: "feed" | "quest" | "profile"
  timeRemaining: number
  totalDuration: number
}) {
  const progress =
    totalDuration > 0
      ? Math.max(0, Math.min(1, 1 - timeRemaining / totalDuration))
      : 0
  const tabLabel =
    activeTab === "feed"
      ? "Feed"
      : activeTab === "quest"
        ? "Quest"
        : "Profile"
  return (
    <div
      className="fixed z-50 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5"
      style={{ top: "max(12px, env(safe-area-inset-top, 12px))" }}
      aria-hidden="true"
    >
      <div
        className="flex items-center gap-2 px-3 py-1.5 rounded-full shadow-lg"
        style={{
          background: "rgba(13, 27, 42, 0.85)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          border: "1px solid rgba(255, 77, 28, 0.4)",
        }}
      >
        <span
          className="inline-block w-2 h-2 rounded-full animate-pulse"
          style={{ background: "#FF4D1C" }}
        />
        <span
          style={{
            fontFamily: "'Cabinet Grotesk', sans-serif",
            fontWeight: 700,
            fontSize: "12px",
            letterSpacing: "0.12em",
            color: "#FF4D1C",
            textTransform: "uppercase",
          }}
        >
          DEMO MODE
        </span>
        <span
          style={{
            color: "rgba(255,255,255,0.5)",
            fontSize: "12px",
            fontWeight: 500,
          }}
        >
          · {tabLabel}
        </span>
      </div>
      {/* Progress bar */}
      <div
        className="rounded-full overflow-hidden"
        style={{
          width: "140px",
          height: "3px",
          background: "rgba(255, 255, 255, 0.08)",
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: "100%",
            background:
              "linear-gradient(90deg, #FF4D1C 0%, #FF8C42 100%)",
            transition: "width 0.1s linear",
          }}
        />
      </div>
    </div>
  )
}

/**
 * FYP App Root Component
 * Orchestrates the complete user flow:
 * 1. Hydration Guard - Ensures client-side state is ready
 * 2. Onboarding - Career track selection
 * 3. Main Dashboard - Tab-based navigation between Feed, Quest, and Profile
 * Signed-in users are stored in Supabase; without Supabase env vars
 * (or in ?demo=1) the app falls back to localStorage only.
 */
export default function FYPApp() {
  const appState = useAppState()
  const demo = useDemoMode()
  const auth = useAuth()

  // Cloud mode = Supabase configured and not running the ?demo=1 tour.
  // Otherwise the app keeps its original local-only (localStorage) behaviour.
  const cloud = !demo.isDemo && auth.status !== "disabled"

  // In demo mode, override real state. Real state is left untouched.
  const activeTab = demo.isDemo ? demo.activeTab : appState.activeTab
  const hasOnboarded = demo.isDemo
    ? true
    : cloud
      ? Boolean(auth.profile?.careerTrack)
      : appState.hasOnboarded
  const selectedCareer = demo.isDemo
    ? demo.selectedCareer
    : cloud
      ? auth.profile?.careerTrack ?? null
      : appState.selectedCareer
  // Level + goal from onboarding. Demo mode uses ?level= / ?goal= and keeps
  // any change in memory only; local mode uses localStorage; signed-in
  // accounts use Supabase user_metadata.
  const learner = useLearnerPrefs({ mode: demo.isDemo ? "off" : cloud ? "cloud" : "local", user: auth.user })
  const learnerPrefs: PartialLearnerPrefs = demo.isDemo ? demo.learnerPrefs : learner.prefs
  const missing = missingPrefs(learnerPrefs)
  // Onboarded before level/goal existed: ask only what is missing, unless
  // they chose "Nanti saja" (then the Feed keeps its default order).
  const needsLearnerPrefs = !demo.isDemo && hasOnboarded && missing.length > 0 && !learner.skipped

  // "Feed disusun untuk level: …": only after a successful change of level,
  // shown at the bottom of the Feed for ~3 s. Never on page load.
  const [levelNotice, setLevelNotice] = useState<string | null>(null)
  const announce = (previous: LearnerLevel | null, next: LearnerLevel) => {
    const text = levelChangeNotice(previous, next)
    if (text) setLevelNotice(text)
  }
  useEffect(() => {
    if (!levelNotice || activeTab !== "feed") return
    const timer = setTimeout(() => setLevelNotice(null), 2800)
    return () => clearTimeout(timer)
  }, [levelNotice, activeTab])

  /** Profile → Level & Tujuan. The UI only changes after the save succeeds. */
  const changeLearnerPrefs = async (next: LearnerPrefs): Promise<SaveResult> => {
    const previous = learnerPrefs.level
    if (demo.isDemo) {
      demo.setLearnerPrefs(next) // this visit only, never stored
      announce(previous, next.level)
      return { ok: true, prefs: next }
    }
    const result = await learner.save(next)
    if (result.ok) announce(previous, result.prefs.level)
    return result
  }

  const setActiveTab = demo.isDemo
    ? () => {
        /* no-op: demo mode drives tab changes via its own timer */
      }
    : appState.setActiveTab
  // Quest task → its card in the Feed ("Buka di Feed")
  const [feedFocus, setFeedFocus] = useState<string | null>(null)
  const openInFeed = (key: string) => {
    setFeedFocus(key)
    if (demo.isDemo) demo.goTo("feed")
    else appState.setActiveTab("feed")
  }
  /** Saves track (if new) + level + goal; the app moves on only after both succeed. */
  const completeOnboarding = async (career: string, prefs: LearnerPrefs): Promise<OnboardingResult> => {
    if (demo.isDemo) return { ok: true } // demo mode pre-onboards via demo.selectedCareer
    const previous = learnerPrefs.level
    if (cloud && auth.profile?.careerTrack !== career) {
      const result = await updateCareerTrack(career)
      if (!result.ok) return { ok: false, error: result.error === SAVE_ERRORS.session ? result.error : SAVE_ERRORS.generic }
    }
    const saved = await learner.save(prefs)
    if (!saved.ok) return saved
    if (cloud) auth.setCareerTrack(career)
    appState.completeOnboarding(career)
    announce(previous, saved.prefs.level)
    return { ok: true }
  }
  const isHydrated = demo.isDemo
    ? true
    : appState.isHydrated && learner.hydrated && auth.status !== "loading"

  const signOut = cloud
    ? async () => {
        await auth.signOut()
        clearAllDrafts()
        appState.resetAppState()
      }
    : undefined

  // ==============================
  // 1. HYDRATION GUARD - Loading State
  // ==============================
  if (!isHydrated) {
    return <FullScreenLoader />
  }

  // ==============================
  // 2. SIGN-IN + ONBOARDING FLOW
  // ==============================
  // On mobile (<md): render fullscreen — the screens already use min-h-screen + w-full.
  // On desktop (>=md): wrap in a centered 390x844 phone frame for a prototype demo look.
  const preDashboardScreen =
    cloud && auth.status === "signed-out" ? (
      <AuthScreen />
    ) : !hasOnboarded || needsLearnerPrefs ? (
      <OnboardingScreen
        onComplete={completeOnboarding}
        initialCareer={hasOnboarded ? selectedCareer : null}
        known={hasOnboarded ? learnerPrefs : EMPTY_PREFS}
        onSkip={hasOnboarded ? learner.skipForNow : undefined}
      />
    ) : null

  if (preDashboardScreen) {
    return (
      <div
        className="min-h-screen w-full md:flex md:items-center md:justify-center md:px-4"
        style={{ background: '#0A0A0A' }}
      >
        {/* Desktop-only centered Mobile Frame */}
        <div
          className="hidden md:block w-full max-w-sm shadow-2xl overflow-y-auto scrollbar-hide"
          style={{
            width: '390px',
            height: '844px',
            borderRadius: '40px',
            border: '8px solid #1A1A1A',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8)',
            background: '#0A0A0A',
          }}
        >
          {preDashboardScreen}
        </div>

        {/* Mobile: fullscreen, no frame */}
        <div className="md:hidden w-full min-h-screen">
          {preDashboardScreen}
        </div>
      </div>
    )
  }

  // ==============================
  // 3. MAIN DASHBOARD - Tab-Based Navigation
  // ==============================
  // Same responsive strategy as onboarding.
  // Progress is stored per account when signed in, else in localStorage.
  const progressOwner = cloud ? auth.user?.id ?? null : null
  return (
    <QuestProgressProvider key={progressOwner ?? "local"} userId={progressOwner}>
    <div
      className="min-h-screen w-full md:flex md:items-center md:justify-center md:px-4 md:py-8"
      style={{ background: '#0A0A0A' }}
    >
      {/* Demo mode overlay (only visible when ?demo=1) */}
      {demo.isDemo && (
        <DemoOverlay
          activeTab={activeTab}
          timeRemaining={demo.timeRemaining}
          totalDuration={demo.totalDuration}
        />
      )}
      {/* Desktop-only centered Mobile Frame */}
      <div
        className="hidden md:flex w-full max-w-sm flex-col shadow-2xl overflow-hidden"
        style={{
          width: '390px',
          height: '844px',
          borderRadius: '40px',
          border: '8px solid #1A1A1A',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8)',
          background: '#0A0A0A',
        }}
      >
        {/* Content Area - Tab Conditional Rendering */}
        <main className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
          {/* Feed Tab */}
          {activeTab === "feed" && (
            <FeedScreen careerTrack={selectedCareer!} isFullscreen={false} reserveTop={demo.isDemo} focusKey={feedFocus} onFocusHandled={() => setFeedFocus(null)} learnerLevel={learnerPrefs.level} levelNotice={levelNotice} />
          )}

          {/* Quest Tab - Gamification */}
          {activeTab === "quest" && (
            <QuestScreen careerTrack={selectedCareer!} isFullscreen={false} onOpenInFeed={openInFeed} learnerLevel={learnerPrefs.level} />
          )}

          {/* Profile Tab */}
          {activeTab === "profile" && (
            <ProfileScreen careerTrack={selectedCareer!} isFullscreen={false} learnerPrefs={learnerPrefs} onLearnerPrefsChange={changeLearnerPrefs} isDemo={demo.isDemo} onCompleteLearnerPrefs={!demo.isDemo && missing.length > 0 ? learner.resume : undefined} displayName={auth.profile?.displayName} onSignOut={signOut} onDisplayNameChange={auth.setDisplayName} />
          )}
        </main>

        {/* Bottom Navigation Bar */}
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* Mobile: fullscreen, no frame */}
      <div className="md:hidden flex flex-col w-full h-dvh">
        <main className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
          {/* Feed Tab */}
          {activeTab === "feed" && (
            <FeedScreen careerTrack={selectedCareer!} isFullscreen reserveTop={demo.isDemo} focusKey={feedFocus} onFocusHandled={() => setFeedFocus(null)} learnerLevel={learnerPrefs.level} levelNotice={levelNotice} />
          )}

          {/* Quest Tab - Gamification */}
          {activeTab === "quest" && (
            <QuestScreen careerTrack={selectedCareer!} isFullscreen onOpenInFeed={openInFeed} learnerLevel={learnerPrefs.level} />
          )}

          {/* Profile Tab */}
          {activeTab === "profile" && (
            <ProfileScreen careerTrack={selectedCareer!} isFullscreen learnerPrefs={learnerPrefs} onLearnerPrefsChange={changeLearnerPrefs} isDemo={demo.isDemo} onCompleteLearnerPrefs={!demo.isDemo && missing.length > 0 ? learner.resume : undefined} displayName={auth.profile?.displayName} onSignOut={signOut} onDisplayNameChange={auth.setDisplayName} />
          )}
        </main>

        {/* Bottom Navigation Bar */}
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </div>
    </QuestProgressProvider>
  )
}
