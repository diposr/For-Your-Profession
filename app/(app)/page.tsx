"use client"

import { useEffect, useRef, useState } from "react"
import { useAppState } from "@/hooks/use-app-state"
import { useDemoMode } from "@/hooks/use-demo-mode"
import { useAuth } from "@/hooks/use-auth"
import { useLearnerPrefs, type SaveResult } from "@/hooks/use-learner-prefs"
import { useJobGoal } from "@/hooks/use-job-goal"
import { useAccess } from "@/hooks/use-access"
import { useSkillPacks } from "@/hooks/use-skill-packs"
import { BackLayer, useBackLayer } from "@/hooks/use-back-layer"
import { ActivityProvider } from "@/hooks/use-activity"
import { TargetProvider } from "@/hooks/use-target"
import { SAVE_ERRORS } from "@/lib/learner-persistence"
import { EMPTY_PREFS, levelChangeNotice, missingPrefs, type LearnerLevel, type LearnerPrefs, type PartialLearnerPrefs } from "@/lib/learner"
import { derivedJobGoal, type JobGoal } from "@/lib/job-goal"
import {
  CURATED_FALLBACK_ERRORS,
  curatedPack,
  detectTrack,
  findPackByQuery,
  roleOfTrack,
  sanitizeSkillQuery,
  SEARCH_MESSAGES,
  takePendingSearch,
  TRACK_FEED,
  TRACK_LABELS,
  writePendingSearch,
  type GenerateErrorCode,
} from "@/lib/skill-pack"
import { requestSkillPack } from "@/lib/skill-pack-client"
import type { Tab } from "@/lib/tabs"
import type { Attribution } from "@/lib/analytics"
import { initAnalytics, referralCode, setAnalyticsContext, track } from "@/lib/analytics-client"
import { QuestProgressProvider } from "@/hooks/use-quest-progress"
import { clearAllDrafts } from "@/lib/drafts"
import { updateCareerTrack } from "@/app/actions/profile"
import AuthScreen from "@/components/screens/auth"
import OnboardingScreen, { type OnboardingAnswers, type OnboardingResult } from "@/components/screens/onboarding"
import SkillSearchScreen, { type ContinueItem } from "@/components/screens/skill-search"
import FeedScreen from "@/components/screens/feed"
import SavedScreen from "@/components/screens/saved"
import ProgressScreen from "@/components/screens/progress"
import ProfileScreen from "@/components/screens/profile"
import JobDetailScreen from "@/components/screens/job-detail"
import JobsScreen from "@/components/screens/jobs"
import ChallengeScreen from "@/components/screens/challenge"
import JobReadyPackScreen from "@/components/screens/job-ready-pack"
import TargetSettingsScreen, { type TargetSaveResult } from "@/components/screens/target-settings"
import BottomNav from "@/components/bottom-nav"
import { FullScreenLoader } from "@/components/logo-loader"

const TAB_LABELS: Record<Tab, string> = { feed: "Untukmu", progress: "Progres", profile: "Profil" }

/** Shown when a skill has no FYP content and AI cannot be used right now (the screen lists curated skills under it). */
const CURATED_HINT = "Sementara itu, pilih skill di bawah yang materinya sudah tersedia."

/**
 * Demo mode overlay — small floating badge with a progress bar.
 * Shown only when ?demo=1 is in the URL. Auto-cycles tabs and shows
 * the judge a visible countdown of when the next tab will activate.
 */
function DemoOverlay({ activeTab, timeRemaining, totalDuration }: { activeTab: Tab; timeRemaining: number; totalDuration: number }) {
  const progress = totalDuration > 0 ? Math.max(0, Math.min(1, 1 - timeRemaining / totalDuration)) : 0
  return (
    <div className="fixed z-50 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5" style={{ top: "max(12px, env(safe-area-inset-top, 12px))" }} aria-hidden="true">
      <div
        className="flex items-center gap-2 px-3 py-1.5 rounded-full shadow-lg"
        style={{ background: "rgba(13, 27, 42, 0.85)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", border: "1px solid rgba(255, 77, 28, 0.4)" }}
      >
        <span className="inline-block w-2 h-2 rounded-full animate-pulse" style={{ background: "#FF4D1C" }} />
        <span style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 700, fontSize: "12px", letterSpacing: "0.12em", color: "#FF4D1C", textTransform: "uppercase" }}>
          DEMO MODE
        </span>
        <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px", fontWeight: 500 }}>· {TAB_LABELS[activeTab]}</span>
      </div>
      <div className="rounded-full overflow-hidden" style={{ width: "140px", height: "3px", background: "rgba(255, 255, 255, 0.08)" }}>
        <div style={{ width: `${progress * 100}%`, height: "100%", background: "linear-gradient(90deg, #FF4D1C 0%, #FF8C42 100%)", transition: "width 0.1s linear" }} />
      </div>
    </div>
  )
}

/** Full-screen views opened over the tabs (a stack, so Back returns to the previous one). */
type Overlay =
  | { kind: "job"; id: string }
  | { kind: "jobs" }
  | { kind: "challenge"; id: string }
  | { kind: "pack" }
  | { kind: "target" }
  | { kind: "saved" }

/** Phone frame on desktop (≥ md), full screen on mobile. One tree for both, so nothing is mounted twice. */
const FRAME =
  "relative flex flex-col w-full h-dvh overflow-hidden md:w-[390px] md:h-[844px] md:rounded-[40px] md:border-8 md:border-[#1A1A1A] md:shadow-[0_20px_60px_rgba(0,0,0,0.8)]"

/**
 * FYP App Root Component — the skill-first journey:
 *   search a skill → AI-made Feed (lessons, quizzes, videos) → keep learning,
 *   with the job track (target job, skill map, jobs) available from Profil.
 * 1. Hydration guard
 * 2. Signed-out visitors (cloud): the search screen, then sign-in to generate
 * 3. Tabs: Untukmu (search or Feed) · Progres · Profil (Tersimpan opens from Profil), plus full-screen views.
 *    Every visit opens on the search ("Lanjutkan" resumes a Feed; the demo opens on the Feed), and
 *    the phone's Back closes the top layer (hooks/use-back-layer.ts).
 * Signed-in users are stored in Supabase; without Supabase env vars the app
 * uses localStorage only; ?demo=1 keeps everything in memory and never calls the AI.
 */
export default function FYPApp() {
  const appState = useAppState()
  const demo = useDemoMode()
  const auth = useAuth()

  // Cloud mode = Supabase configured and not running the ?demo=1 tour.
  const cloud = !demo.isDemo && auth.status !== "disabled"
  const storeMode = demo.isDemo ? "off" : cloud ? "cloud" : "local"

  const activeTab: Tab = demo.isDemo ? demo.activeTab : appState.activeTab
  const hasOnboarded = demo.isDemo ? true : cloud ? Boolean(auth.profile?.careerTrack) : appState.hasOnboarded
  const selectedCareer = demo.isDemo ? demo.selectedCareer : cloud ? auth.profile?.careerTrack ?? null : appState.selectedCareer

  // Level + goal from onboarding (demo: ?level= / ?goal=, memory only).
  const learner = useLearnerPrefs({ mode: storeMode, user: auth.user })
  const learnerPrefs: PartialLearnerPrefs = demo.isDemo ? demo.learnerPrefs : learner.prefs
  const missing = missingPrefs(learnerPrefs)

  // Skill packs (search → AI Feed). Stored per account / browser; memory only in demo.
  const packScope = demo.isDemo ? null : cloud ? (auth.status === "signed-in" ? auth.user?.id ?? null : null) : "local"
  const skillPacks = useSkillPacks(packScope)
  // The last Feed opened: a pack, the career-track Feed, or none. People who
  // set up a target job and never chose otherwise have their track Feed.
  const feedChoice: string | null = skillPacks.active === undefined ? (hasOnboarded ? TRACK_FEED : null) : skillPacks.active
  const activePack = feedChoice !== null && feedChoice !== TRACK_FEED ? skillPacks.activePack : null
  const feedAvailable = feedChoice === TRACK_FEED || activePack !== null
  // Untukmu tab: the search home, or a Feed opened from it (Back returns to the
  // home). Each visit starts on the home; the ?demo=1 tour starts on the Feed.
  const [feedOpen, setFeedOpen] = useState<boolean | null>(null)
  const showFeed = feedAvailable && (feedOpen ?? demo.isDemo)

  // Target job (demo: memory only). Without one, a goal is derived from the
  // track (or from the open pack's track) so jobs and progress still work.
  const jobGoal = useJobGoal({ mode: storeMode, user: auth.user })
  const [demoGoal, setDemoGoal] = useState<JobGoal | null>(null)
  const savedGoal = demo.isDemo ? demoGoal : jobGoal.goal
  const goal: JobGoal = savedGoal ?? derivedJobGoal(selectedCareer ?? activePack?.track ?? null)
  const goalDerived = !savedGoal && !demo.isDemo

  // The job-target onboarding is optional now: opened from Profil.
  const [setupOpen, setSetupOpen] = useState(false)

  const access = useAccess(cloud && auth.status === "signed-in", auth.user?.id ?? null)
  const cohortId = access.access.cohorts[0]?.id ?? null

  // "Feed disusun untuk level: …" / "Target disimpan": bottom toast on the Feed for ~3 s.
  const [feedNotice, setFeedNotice] = useState<string | null>(null)
  const announce = (previous: LearnerLevel | null, next: LearnerLevel) => {
    const text = levelChangeNotice(previous, next)
    if (text) setFeedNotice(text)
  }
  useEffect(() => {
    if (!feedNotice || activeTab !== "feed") return
    const timer = setTimeout(() => setFeedNotice(null), 3200)
    return () => clearTimeout(timer)
  }, [feedNotice, activeTab])

  const [overlays, setOverlays] = useState<Overlay[]>([])
  const openOverlay = (o: Overlay) => setOverlays((stack) => [...stack, o])
  const closeOverlay = () => setOverlays((stack) => stack.slice(0, -1))

  const goToTab = (tab: Tab) => {
    setOverlays([])
    if (demo.isDemo) demo.goTo(tab)
    else appState.setActiveTab(tab)
  }
  /** Feed → its search home (header Back, the phone's Back, "Cari skill lain"). */
  const closeFeed = () => {
    setSearchError(null)
    setFeedOpen(false)
  }
  // Bottom nav: the demo tour drives tabs itself. Tapping Untukmu again
  // while a Feed is open goes back to the search home.
  const setActiveTab = demo.isDemo
    ? () => {}
    : (tab: Tab) => {
        if (tab === "feed" && activeTab === "feed" && overlays.length === 0) closeFeed()
        goToTab(tab)
      }

  /** Opens a pack or the track Feed (TRACK_FEED) on the Untukmu tab. */
  const openFeed = (choice: string) => {
    skillPacks.open(choice)
    setFeedOpen(true)
    goToTab("feed")
  }

  // Quest task / saved item → its card in the career-track Feed
  const [feedFocus, setFeedFocus] = useState<string | null>(null)
  const openInFeed = (key: string) => {
    setFeedFocus(key)
    openFeed(TRACK_FEED)
  }

  // ---- skill search ------------------------------------------------------------
  const [generating, setGenerating] = useState<string | null>(null)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [authPrompt, setAuthPrompt] = useState<{ query: string | null } | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  /** FYP's own content for the skill, when it fits a track. */
  const openCurated = (query: string, level: LearnerLevel | null, notice: string | null) => {
    const pack = curatedPack(query, level)
    if (!pack) return false
    const role = roleOfTrack(pack.track)
    skillPacks.add(pack)
    track("skill_feed_generated", { result: "curated", content_id: pack.id, ...(role ? { role } : {}) })
    if (notice) setFeedNotice(notice)
    setFeedOpen(true)
    goToTab("feed")
    return true
  }

  const runSearch = async (rawQuery: string, level: LearnerLevel | null) => {
    const query = sanitizeSkillQuery(rawQuery)
    if (!query || generating) return
    setSearchError(null)
    const role = roleOfTrack(detectTrack(query))
    const roleProps = role ? { role } : {}
    track("skill_searched", { ...roleProps, ...(level ? { level } : {}) })

    // Same skill again: open the pack already on this device (no AI quota used).
    const existing = findPackByQuery(skillPacks.packs, query, { allowCurated: demo.isDemo })
    if (existing) {
      track("skill_feed_generated", { result: "reused", content_id: existing.id, ...roleProps })
      openFeed(existing.id)
      return
    }
    if (demo.isDemo) {
      if (!openCurated(query, level, null)) setSearchError(SEARCH_MESSAGES.demo)
      return
    }
    if (cloud && auth.status !== "signed-in") {
      writePendingSearch(sessionStorage, { query, level })
      track("skill_feed_generated", { result: "login_required", ...roleProps })
      setAuthPrompt({ query })
      return
    }

    setGenerating(query)
    const controller = new AbortController()
    abortRef.current = controller
    const result = await requestSkillPack(query, level, { signal: controller.signal })
    abortRef.current = null
    setGenerating(null)

    if (result.ok) {
      skillPacks.add(result.pack)
      track("skill_feed_generated", { result: "ai", content_id: result.pack.id, ...roleProps })
      if (result.remaining !== null && result.remaining <= 2) setFeedNotice(`Sisa ${result.remaining} skill baru hari ini`)
      setFeedOpen(true)
      goToTab("feed")
      return
    }
    if (result.error === "aborted") return
    // Local mode has no accounts, so "login required" there means AI is off for this deploy.
    const code: GenerateErrorCode | "network" = !cloud && result.error === "login_required" ? "ai_not_configured" : result.error
    const fallback = CURATED_FALLBACK_ERRORS.has(code)
    if (fallback && openCurated(query, level, `${SEARCH_MESSAGES[code]} Ini materi kurasi FYP yang paling dekat.`)) return
    track("skill_feed_generated", { result: code, ...roleProps })
    if (code === "not_learnable" && result.message) setSearchError(`${SEARCH_MESSAGES.not_learnable} Alasan: ${result.message}`)
    else if (fallback) setSearchError(`${SEARCH_MESSAGES[code]} ${CURATED_HINT}`)
    else setSearchError(SEARCH_MESSAGES[code])
  }

  // A search typed before signing in runs once the account is ready.
  const runSearchRef = useRef(runSearch)
  useEffect(() => {
    runSearchRef.current = runSearch
  })
  const pendingCheckedFor = useRef<string | null>(null)
  useEffect(() => {
    const userId = auth.user?.id
    if (!cloud || auth.status !== "signed-in" || !userId || !skillPacks.hydrated || pendingCheckedFor.current === userId) return
    pendingCheckedFor.current = userId
    setAuthPrompt(null)
    const pending = takePendingSearch(sessionStorage)
    if (pending) void runSearchRef.current(pending.query, pending.level)
  }, [cloud, auth.status, auth.user?.id, skillPacks.hydrated])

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

  /** Saves track (if new) + target job + level + goal; moves on only after all succeed. */
  const completeOnboarding = async ({ career, prefs, goal: newGoal }: OnboardingAnswers): Promise<OnboardingResult> => {
    if (demo.isDemo) return { ok: true }
    const previous = learnerPrefs.level
    if (cloud && auth.profile?.careerTrack !== career) {
      const result = await updateCareerTrack(career)
      if (!result.ok) return { ok: false, error: result.error === SAVE_ERRORS.session ? result.error : SAVE_ERRORS.generic }
    }
    if (newGoal) {
      const saved = await jobGoal.save(newGoal)
      if (!saved.ok) return saved
      track("job_goal_created", { role: saved.goal.roleId, has_jd: saved.goal.jdSkills.length > 0, result: "created" })
    }
    const saved = await learner.save(prefs)
    if (!saved.ok) return saved
    if (cloud) auth.setCareerTrack(career)
    appState.completeOnboarding(career)
    track("onboarding_completed", { role: newGoal?.roleId ?? savedGoal?.roleId, level: prefs.level, goal: prefs.goal })
    announce(previous, saved.prefs.level)
    setSetupOpen(false)
    openFeed(TRACK_FEED)
    return { ok: true }
  }

  /** Progres / Feed / Profil → Target pekerjaan. */
  const saveTarget = async (next: JobGoal): Promise<TargetSaveResult> => {
    if (demo.isDemo) {
      setDemoGoal(next)
    } else {
      if (cloud && auth.profile?.careerTrack !== next.track) {
        const result = await updateCareerTrack(next.track)
        if (!result.ok) return { ok: false, error: result.error === SAVE_ERRORS.session ? result.error : SAVE_ERRORS.generic }
      }
      const saved = await jobGoal.save(next)
      if (!saved.ok) return saved
      if (cloud) auth.setCareerTrack(next.track)
      else appState.completeOnboarding(next.track)
      track("job_goal_created", { role: next.roleId, has_jd: next.jdSkills.length > 0, result: goalDerived ? "created" : "updated" })
    }
    setFeedNotice(`Feed disusun untuk target: ${next.title}`)
    openFeed(TRACK_FEED)
    return { ok: true }
  }

  const isHydrated = demo.isDemo
    ? true
    : appState.isHydrated && learner.hydrated && jobGoal.hydrated && skillPacks.hydrated && auth.status !== "loading"

  // ---- phone Back gesture / browser Back: close the top layer, never leave FYP by surprise
  const signedOutView = cloud && auth.status === "signed-out"
  const closeAuthPrompt = () => {
    takePendingSearch(sessionStorage)
    setAuthPrompt(null)
  }
  /** Leaves the job setup without saving ("Nanti saja", its Back button, the phone's Back). */
  const closeSetup = () => {
    if (hasOnboarded) learner.skipForNow()
    setSetupOpen(false)
  }
  useBackLayer(isHydrated && signedOutView && authPrompt !== null, closeAuthPrompt)
  useBackLayer(isHydrated && !signedOutView && setupOpen, closeSetup)
  useBackLayer(isHydrated && !signedOutView && !setupOpen && activeTab === "feed" && showFeed, closeFeed)
  useBackLayer(generating !== null, () => abortRef.current?.abort())

  // ---- analytics: start once the mode is known -------------------------------
  const [attribution, setAttribution] = useState<Attribution>({})
  const analyticsStarted = useRef(false)
  useEffect(() => {
    if (!isHydrated || analyticsStarted.current) return
    analyticsStarted.current = true
    const started = initAnalytics(demo.isDemo ? "demo" : cloud ? "cloud" : "local")
    setAttribution(started.attribution)
    if (started.isNewSession) track("landing_viewed", { own_ref: referralCode() })
    if (started.returning) track("user_returned")
  }, [isHydrated, demo.isDemo, cloud])
  const roleId = goal.roleId
  useEffect(() => {
    setAnalyticsContext({ role: roleId, cohort_id: cohortId ?? undefined })
  }, [roleId, cohortId])

  const signOut = cloud
    ? async () => {
        await auth.signOut()
        clearAllDrafts()
        appState.resetAppState()
        setOverlays([])
        setFeedOpen(null)
        pendingCheckedFor.current = null
      }
    : undefined

  // ==============================
  // 1. HYDRATION GUARD
  // ==============================
  if (!isHydrated) {
    return <FullScreenLoader />
  }

  // ==============================
  // 2. SIGNED-OUT VISITORS + OPTIONAL JOB SETUP
  // ==============================
  // Curated skills offered when AI can't help: the learner's track, else the latest skill feed's track.
  const recommendTrack = hasOnboarded || savedGoal ? goal.track : skillPacks.packs.find((p) => p.track)?.track ?? null

  const preDashboardScreen = signedOutView ? (
    authPrompt ? (
      <AuthScreen
        intro={authPrompt.query ? `Masuk atau daftar gratis untuk membuat feed "${authPrompt.query}".` : undefined}
        onBack={closeAuthPrompt}
      />
    ) : (
      <SkillSearchScreen
        signedOut
        onSignIn={() => setAuthPrompt({ query: null })}
        onSubmit={(q, l) => void runSearch(q, l)}
        error={searchError}
        recommendTrack={recommendTrack}
      />
    )
  ) : setupOpen ? (
    <OnboardingScreen
      onComplete={completeOnboarding}
      initialCareer={hasOnboarded ? selectedCareer : null}
      existingGoal={hasOnboarded ? savedGoal : null}
      known={hasOnboarded ? learnerPrefs : EMPTY_PREFS}
      onSkip={closeSetup}
    />
  ) : null

  if (preDashboardScreen) {
    return (
      <div className="min-h-dvh w-full md:flex md:items-center md:justify-center md:px-4" style={{ background: "#0A0A0A" }}>
        <div
          className="w-full min-h-dvh md:min-h-0 md:w-[390px] md:h-[844px] md:overflow-y-auto scrollbar-hide md:rounded-[40px] md:border-8 md:border-[#1A1A1A] md:shadow-[0_20px_60px_rgba(0,0,0,0.8)]"
          style={{ background: "#0A0A0A" }}
        >
          {preDashboardScreen}
        </div>
      </div>
    )
  }

  // ==============================
  // 3. MAIN APP
  // ==============================
  const progressOwner = cloud ? auth.user?.id ?? null : null
  const activityScope = demo.isDemo ? null : cloud ? auth.user?.id ?? null : "local"
  const top = overlays[overlays.length - 1]
  const feedKey = activePack ? `pack:${activePack.id}` : `${goal.roleId}:${goal.track}:${goal.title}:${goal.jdSkills.join(",")}`
  // Feeds to resume from the home, the last one opened first.
  const trackItem: ContinueItem[] = hasOnboarded || savedGoal ? [{ id: TRACK_FEED, title: `Feed jalur ${TRACK_LABELS[goal.track]}`, source: "track" }] : []
  const continueItems: ContinueItem[] = [...trackItem, ...skillPacks.packs.map((p): ContinueItem => ({ id: p.id, title: p.title, source: p.source }))].sort(
    (a, b) => Number(b.id === feedChoice) - Number(a.id === feedChoice)
  )

  let overlayScreen: React.ReactNode = null
  if (top?.kind === "job") overlayScreen = <JobDetailScreen jobId={top.id} onBack={closeOverlay} onOpenJobs={() => openOverlay({ kind: "jobs" })} />
  else if (top?.kind === "jobs") overlayScreen = <JobsScreen onBack={closeOverlay} onOpenJob={(id) => openOverlay({ kind: "job", id })} />
  else if (top?.kind === "challenge") overlayScreen = <ChallengeScreen challengeId={top.id} onBack={closeOverlay} />
  else if (top?.kind === "pack") overlayScreen = <JobReadyPackScreen onBack={closeOverlay} access={access.access} />
  else if (top?.kind === "saved")
    overlayScreen = (
      <SavedScreen
        onBack={closeOverlay}
        onOpenJob={(id) => openOverlay({ kind: "job", id })}
        onOpenInFeed={openInFeed}
        onOpenChallenge={(id) => openOverlay({ kind: "challenge", id })}
      />
    )
  else if (top?.kind === "target")
    overlayScreen = <TargetSettingsScreen goal={goal} derived={goalDerived} onSave={saveTarget} onBack={closeOverlay} isDemo={demo.isDemo} />

  return (
    <QuestProgressProvider key={progressOwner ?? "local"} userId={progressOwner}>
      <ActivityProvider key={activityScope ?? "demo"} scope={activityScope}>
        <TargetProvider goal={goal} derived={goalDerived} learnerGoal={learnerPrefs.goal}>
          <div className="min-h-dvh w-full md:flex md:items-center md:justify-center md:px-4 md:py-8" style={{ background: "#0A0A0A" }}>
            {demo.isDemo && <DemoOverlay activeTab={activeTab} timeRemaining={demo.timeRemaining} totalDuration={demo.totalDuration} />}
            <div className={FRAME} style={{ background: "#0A0A0A" }}>
              <main className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
                {activeTab === "feed" &&
                  (!showFeed ? (
                    <SkillSearchScreen
                      reserveTop={demo.isDemo}
                      loadingQuery={generating}
                      error={searchError}
                      onSubmit={(q, l) => void runSearch(q, l)}
                      onCancel={() => abortRef.current?.abort()}
                      continueItems={continueItems}
                      onOpenFeed={openFeed}
                      onRemoveFeed={skillPacks.remove}
                      curatedOnly={demo.isDemo}
                      initialLevel={learnerPrefs.level}
                      displayName={auth.profile?.displayName}
                      recommendTrack={recommendTrack}
                    />
                  ) : (
                    <FeedScreen
                      key={feedKey}
                      reserveTop={demo.isDemo}
                      focusKey={feedFocus}
                      onFocusHandled={() => setFeedFocus(null)}
                      learnerLevel={learnerPrefs.level}
                      levelNotice={feedNotice}
                      onOpenJob={(id) => openOverlay({ kind: "job", id })}
                      onOpenJobs={() => openOverlay({ kind: "jobs" })}
                      onOpenChallenge={(id) => openOverlay({ kind: "challenge", id })}
                      onEditTarget={() => openOverlay({ kind: "target" })}
                      cohortId={cohortId}
                      pack={activePack}
                      onBack={closeFeed}
                    />
                  ))}
                {activeTab === "progress" && (
                  <ProgressScreen
                    reserveTop={demo.isDemo}
                    onEditTarget={() => openOverlay({ kind: "target" })}
                    onOpenChallenge={(id) => openOverlay({ kind: "challenge", id })}
                    onOpenPack={() => openOverlay({ kind: "pack" })}
                    onOpenInFeed={openInFeed}
                    learnerLevel={learnerPrefs.level}
                    access={access.access}
                    signedIn={cloud && auth.status === "signed-in"}
                    campusCode={attribution.campus_code}
                    onAccessChanged={() => void access.refresh()}
                  />
                )}
                {activeTab === "profile" && (
                  <ProfileScreen
                    careerTrack={goal.track}
                    learnerPrefs={learnerPrefs}
                    onLearnerPrefsChange={changeLearnerPrefs}
                    isDemo={demo.isDemo}
                    onCompleteLearnerPrefs={!demo.isDemo && (missing.length > 0 || !hasOnboarded) ? () => setSetupOpen(true) : undefined}
                    displayName={auth.profile?.displayName}
                    onSignOut={signOut}
                    onDisplayNameChange={auth.setDisplayName}
                    targetTitle={goal.title}
                    onEditTarget={() => openOverlay({ kind: "target" })}
                    onOpenJobs={() => openOverlay({ kind: "jobs" })}
                    onOpenSaved={() => openOverlay({ kind: "saved" })}
                  />
                )}
              </main>
              <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
              {overlays.map((o, i) => (
                <BackLayer key={`${i}:${o.kind}`} onBack={closeOverlay} />
              ))}
              {overlayScreen && (
                <div className="absolute inset-0 z-40 flex flex-col" style={{ background: "#0A0A0A" }} role="dialog" aria-modal="true">
                  {overlayScreen}
                </div>
              )}
            </div>
          </div>
        </TargetProvider>
      </ActivityProvider>
    </QuestProgressProvider>
  )
}
