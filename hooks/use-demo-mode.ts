"use client"

import { useEffect, useRef, useState } from "react"
import { parseGoal, parseLevel, type LearnerPrefs } from "@/lib/learner"
import type { Tab } from "@/lib/tabs"

interface DemoState {
  isDemo: boolean
  activeTab: Tab
  /** Seconds remaining until the next tab switch (for the progress bar) */
  timeRemaining: number
  /** Duration of the current tab in seconds */
  totalDuration: number
  /** Pre-selected career track used in demo mode */
  selectedCareer: string
  /** Jump to a tab (restarts its timer), e.g. Quest → "Buka di Feed". */
  goTo: (tab: Tab) => void
  /** Learner level + goal used in demo mode (?level= / ?goal=). */
  learnerPrefs: LearnerPrefs
  /** Change them for this visit only (Profile → Level & Tujuan); never stored. */
  setLearnerPrefs: (prefs: LearnerPrefs) => void
}

/** Demo default: a first-time learner looking for their first job. */
export const DEMO_PREFS: LearnerPrefs = { level: "nol", goal: "mulai-karier" }

/**
 * ?level= and ?goal= for demo links. Unknown values fall back to the default
 * per field. Goal aliases: kerja-pertama → mulai-karier, naik-level (and the
 * old "upskill") → kembang-karier.
 */
export function demoPrefsFromParams(params: URLSearchParams): LearnerPrefs {
  return {
    level: parseLevel(params.get("level")) ?? DEMO_PREFS.level,
    goal: parseGoal(params.get("goal")) ?? DEMO_PREFS.goal,
  }
}

// Tab durations in seconds: Feed 10s, Progres 7s, Tersimpan 5s, Profile 5s, then back to Feed.
const TAB_DURATIONS: Record<Tab, number> = {
  feed: 10,
  progress: 7,
  saved: 5,
  profile: 5,
}

// Order in which demo mode cycles through tabs
const DEMO_SEQUENCE: Tab[] = ["feed", "progress", "saved", "profile"]

/**
 * Custom hook that powers ?demo=1 auto-demo mode for hackathon judges.
 *
 * - Reads `?demo=1` from the URL on mount
 * - Pre-selects "Data Analyst" as the career track (override with ?track=)
 * - Auto-cycles Feed → Progres → Tersimpan → Profile → Feed with a 100ms-tick timer
 * - Returns a `timeRemaining` / `totalDuration` pair to drive a progress bar
 *
 * Critically, demo mode does NOT touch the real `useAppState` hook or
 * localStorage, so the normal user experience is completely unaffected
 * when `?demo=1` is absent from the URL.
 */
/** Dispatch `new CustomEvent(DEMO_PAUSE_EVENT, { detail: true|false })` to pause/resume the tour. */
const DEMO_TRACKS = ["data-analyst", "ui-ux-designer", "digital-marketing", "product-manager"]

export const DEMO_PAUSE_EVENT = "fyp:demo-pause"

export function useDemoMode(): DemoState {
  const [isDemo, setIsDemo] = useState(false)
  const [career, setCareer] = useState("data-analyst")
  const [learnerPrefs, setLearnerPrefs] = useState<LearnerPrefs>(DEMO_PREFS)
  const [activeTab, setActiveTab] = useState<Tab>("feed")
  const [timeRemaining, setTimeRemaining] = useState(TAB_DURATIONS.feed)

  // Refs to keep the interval stable across re-renders without restarting it
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  // Paused while the viewer is inside something (e.g. a micro-lesson), so the
  // tour never yanks them to another tab mid-lesson. See DEMO_PAUSE_EVENT.
  const pausedRef = useRef(false)

  useEffect(() => {
    const onPause = (e: Event) => {
      pausedRef.current = Boolean((e as CustomEvent<boolean>).detail)
    }
    window.addEventListener(DEMO_PAUSE_EVENT, onPause)
    return () => window.removeEventListener(DEMO_PAUSE_EVENT, onPause)
  }, [])

  // Detect ?demo=1 on mount. window is guarded because the component is
  // "use client" but Next.js still SSRs the initial paint.
  useEffect(() => {
    if (typeof window === "undefined") return
    const params = new URLSearchParams(window.location.search)
    if (params.get("demo") === "1") {
      setIsDemo(true)
      // Optional ?track=ui-ux-designer etc. to tour another career track.
      const track = params.get("track")
      if (track && DEMO_TRACKS.includes(track)) setCareer(track)
      // Optional ?level=nol|dikit|lumayan and ?goal=mulai-karier|pindah-karier|kembang-karier
      setLearnerPrefs(demoPrefsFromParams(params))
    }
  }, [])

  // Drive the auto-advance timer whenever demo mode is on
  useEffect(() => {
    if (!isDemo) return

    // Initialize for the current tab
    setTimeRemaining(TAB_DURATIONS[activeTab])

    intervalRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (pausedRef.current) return prev
        if (prev > 0.1) {
          // Tick down by 0.1s for a smooth progress bar
          return +(prev - 0.1).toFixed(1)
        }
        // Time's up — advance to next tab in the sequence
        setActiveTab((current) => {
          const idx = DEMO_SEQUENCE.indexOf(current)
          const next = DEMO_SEQUENCE[(idx + 1) % DEMO_SEQUENCE.length]
          return next
        })
        // Reset will happen on the next render via the effect above
        return 0
      })
    }, 100) // 100ms tick → smooth progress bar

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [isDemo, activeTab])

  if (!isDemo) {
    // In non-demo mode, return a sentinel object — page.tsx will use
    // the real useAppState values instead.
    return {
      isDemo: false,
      activeTab: "feed",
      timeRemaining: 0,
      totalDuration: 0,
      selectedCareer: "",
      goTo: () => {},
      learnerPrefs: DEMO_PREFS,
      setLearnerPrefs: () => {},
    }
  }

  return {
    isDemo: true,
    activeTab,
    timeRemaining,
    totalDuration: TAB_DURATIONS[activeTab],
    selectedCareer: career,
    goTo: setActiveTab,
    learnerPrefs,
    setLearnerPrefs,
  }
}
