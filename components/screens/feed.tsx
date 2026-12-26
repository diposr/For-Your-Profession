"use client"

import { useState, useRef, useEffect, useCallback, useMemo, type ReactNode } from "react"
import { ArrowLeft, Bookmark, Share2, SkipForward, Brain, Target, ChevronRight, Search, Sparkles } from "lucide-react"
import { getCareerContent, getLevel, type FeedItem } from "@/lib/content"
import { useQuestProgress } from "@/hooks/use-quest-progress"
import { useActivity } from "@/hooks/use-activity"
import { useTarget } from "@/hooks/use-target"
import { getLesson, getQuiz, QUIZ_XP, type Lesson, type QuizSlide } from "@/lib/lessons"
import {
  isGeneratedKey,
  packFeedSlots,
  packLessonViews,
  packVideoViews,
  TRACK_LABELS,
  type PackLessonView,
  type SkillPack,
} from "@/lib/skill-pack"
import { SourceBadge } from "@/components/screens/skill-search"
import LessonPlayer from "@/components/lesson-player"
import QuizOptions from "@/components/quiz-options"
import FeedVideo from "@/components/feed-video"
import { ChallengeCard, CategoryChip, JobFeedCard, JobSearchCard, TipCard } from "@/components/feed-cards"
import { getVideos, type FeedVideo as FeedVideoData, type ParsedVideo } from "@/lib/videos"
import { DEMO_PAUSE_EVENT } from "@/hooks/use-demo-mode"
import type { LearnerLevel } from "@/lib/learner"
import { interleaveFeed, rankLearning, type PlannedSlot } from "@/lib/feed-builder"
import { getTip, tipsForTrack, type CareerTip } from "@/lib/career-tips"
import { challengesForTrack, getChallenge, type WorkChallenge } from "@/lib/challenge"
import { CATEGORY_LABELS } from "@/lib/catalog"
import type { RankedJob } from "@/lib/jobs"
import { track } from "@/lib/analytics-client"

const font = "'Cabinet Grotesk', sans-serif"

interface FeedScreenProps {
  /** Leave room at the top for the ?demo=1 overlay pill. */
  reserveTop?: boolean
  /** Card to jump to on open (from a Quest task or a saved item), e.g. "da-1" or "quiz-da-1". */
  focusKey?: string | null
  onFocusHandled?: () => void
  /** From onboarding: the Feed starts at this level. */
  learnerLevel?: LearnerLevel | null
  /**
   * "Feed disusun untuk level: …" after the level changed. Shown while set;
   * the parent clears it after a few seconds on the Feed.
   */
  levelNotice?: string | null
  onOpenJob: (jobId: string) => void
  onOpenJobs: () => void
  onOpenChallenge: (challengeId: string) => void
  onEditTarget: () => void
  /** Campus cohort the learner belongs to (for the cohort_activated milestone). */
  cohortId?: string | null
  /** A skill pack from the search screen; without one the Feed follows the career track. */
  pack?: SkillPack | null
  /** Back to the search home (header Back, "Cari skill lain"). */
  onBack: () => void
}

type Video = FeedVideoData & ParsedVideo

/** A Feed card: learning (video, lesson, quiz) or an extra (job, job search, tip, challenge). */
type Entry =
  | { kind: "video"; key: string; title: string; video: Video }
  | { kind: "materi"; key: string; title: string; lessonId: string; skillTag: string; lesson: Lesson }
  | { kind: "quiz"; key: string; title: string; lessonId: string; quiz: QuizSlide }
  | { kind: "job"; key: string; title: string; ranked: RankedJob }
  | { kind: "job-search"; key: string; title: string }
  | { kind: "tip"; key: string; title: string; tip: CareerTip }
  | { kind: "challenge"; key: string; title: string; challenge: WorkChallenge }
  /** Skill packs: the first card (what this Feed covers) and the last one (search again). */
  | { kind: "intro"; key: string; title: string; pack: SkillPack; lessons: number; quizzes: number; videos: number }
  | { kind: "search-more"; key: string; title: string }

/**
 * The job-first Feed. Learning cards are ordered for the level and the target
 * job (lib/feed-builder.ts), with job cards, tips and one challenge mixed in.
 */
function buildEntries({
  feed,
  videos,
  level,
  track: careerTrack,
  prioritySkills,
  completedLessons,
  jobs,
}: {
  feed: FeedItem[]
  videos: Video[]
  level: LearnerLevel | null | undefined
  track: string
  prioritySkills: ReadonlySet<string>
  completedLessons: ReadonlySet<string>
  jobs: readonly RankedJob[]
}): Entry[] {
  const lessons = feed.filter((item) => getLesson(item.id))
  const learning = rankLearning({ lessons, videos, level, hasQuiz: (item) => Boolean(getQuiz(item.id)), prioritySkills, completedLessons })
  const planned = interleaveFeed(learning, {
    jobIds: jobs.map((j) => j.job.id),
    tipIds: tipsForTrack(careerTrack).map((t) => t.id),
    challengeId: challengesForTrack(careerTrack)[0]?.id ?? null,
  })
  return toEntries(planned, (item) => ({ skillTag: item.skillTag, lesson: getLesson(item.id)!, quiz: getQuiz(item.id) }), jobs)
}

/**
 * A skill pack's Feed: an intro card, then lesson → quiz → video per lesson.
 * Jobs and tips join only when the skill belongs to the learner's target track.
 */
function buildPackEntries({ pack, track: careerTrack, jobs }: { pack: SkillPack; track: string; jobs: readonly RankedJob[] }): Entry[] {
  const lessons = packLessonViews(pack)
  const videos = packVideoViews(pack)
  const learning = packFeedSlots<PackLessonView, Video>(lessons, videos, (l) => l.quiz !== null)
  const planned =
    pack.track && pack.track === careerTrack
      ? interleaveFeed(learning, { jobIds: jobs.map((j) => j.job.id), tipIds: tipsForTrack(careerTrack).map((t) => t.id), challengeId: null })
      : learning
  const entries = toEntries(planned, (l) => l, jobs)
  if (!entries.length) return []
  const intro: Entry = {
    kind: "intro",
    key: `intro-${pack.id}`,
    title: pack.title,
    pack,
    lessons: lessons.length,
    quizzes: lessons.filter((l) => l.quiz).length,
    videos: videos.length,
  }
  return [intro, ...entries, { kind: "search-more", key: "search-more", title: "Cari skill lain" }]
}

function toEntries<L extends { id: string; title: string }>(
  planned: readonly PlannedSlot<L, Video>[],
  lessonOf: (lesson: L) => { skillTag: string; lesson: Lesson; quiz: QuizSlide | null },
  jobs: readonly RankedJob[]
): Entry[] {
  const byJob = new Map(jobs.map((j) => [j.job.id, j]))
  return planned.map((slot): Entry => {
    switch (slot.kind) {
      case "video":
        return { kind: "video", key: slot.key, title: slot.video.title, video: slot.video }
      case "lesson": {
        const { skillTag, lesson } = lessonOf(slot.lesson)
        return { kind: "materi", key: slot.key, title: slot.lesson.title, lessonId: slot.lesson.id, skillTag, lesson }
      }
      case "quiz":
        return { kind: "quiz", key: slot.key, title: slot.lesson.title, lessonId: slot.lesson.id, quiz: lessonOf(slot.lesson).quiz! }
      case "job": {
        const ranked = byJob.get(slot.jobId)!
        return { kind: "job", key: slot.key, title: ranked.job.title, ranked }
      }
      case "job-search":
        return { kind: "job-search", key: slot.key, title: "Cari lowongan" }
      case "tip": {
        const tip = getTip(slot.tipId)!
        return { kind: "tip", key: slot.key, title: tip.title, tip }
      }
      case "challenge": {
        const challenge = getChallenge(slot.challengeId)!
        return { kind: "challenge", key: slot.key, title: challenge.title, challenge }
      }
    }
  })
}

export default function FeedScreen({
  reserveTop = false,
  focusKey,
  onFocusHandled,
  learnerLevel,
  levelNotice,
  onOpenJob,
  onOpenJobs,
  onOpenChallenge,
  onEditTarget,
  cohortId = null,
  pack = null,
  onBack,
}: FeedScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  /** Feed-wide sound preference for videos; null until the person chooses. */
  const [soundOn, setSoundOn] = useState<boolean | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const target = useTarget()
  const activity = useActivity()
  const careerTrack = target.goal.track

  // Ordering inputs are snapshotted when the Feed opens, so finishing a lesson
  // or saving a job never reshuffles the cards under the learner's thumb.
  const [completedSnapshot] = useState(() => new Set(activity.activity.completedLessons))
  const [jobsSnapshot] = useState(() => target.jobs)
  const prioritySkills = useMemo(() => new Set(target.goal.jdSkills), [target.goal.jdSkills])

  const content = getCareerContent(careerTrack)
  const entries = useMemo(
    () =>
      pack
        ? buildPackEntries({ pack, track: careerTrack, jobs: jobsSnapshot })
        : buildEntries({
            feed: content.feed,
            videos: getVideos(careerTrack),
            level: learnerLevel,
            track: careerTrack,
            prioritySkills,
            completedLessons: completedSnapshot,
            jobs: jobsSnapshot,
          }),
    [pack, content.feed, careerTrack, learnerLevel, prioritySkills, completedSnapshot, jobsSnapshot]
  )
  const { totalXP, isHydrated, quizAnswers, answerQuiz } = useQuestProgress()
  const { level } = getLevel(totalXP)
  const careerLabel = pack ? pack.title : TRACK_LABELS[careerTrack as keyof typeof TRACK_LABELS] ?? "Career Track"

  const flash = useCallback((message: string, ms = 2500) => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current)
    setNotice(message)
    noticeTimer.current = setTimeout(() => setNotice(null), ms)
  }, [])

  useEffect(() => () => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current)
  }, [])

  // ---- progress + analytics (each card counted once per Feed visit) --------
  const seen = useRef(new Set<string>())
  const once = (key: string) => {
    if (seen.current.has(key)) return false
    seen.current.add(key)
    return true
  }
  const { reachMilestone } = activity
  const roleId = target.goal.roleId
  useEffect(() => {
    if (entries.length && reachMilestone("feed_activated")) track("feed_activated", { role: roleId })
  }, [entries.length, reachMilestone, roleId])

  const current = entries[currentIndex]
  const currentJob = current?.kind === "job" ? current.ranked.job : null
  useEffect(() => {
    if (!currentJob || seen.current.has(`view:${currentJob.id}`)) return
    seen.current.add(`view:${currentJob.id}`)
    track("job_card_viewed", { job_id: currentJob.id, job_source: currentJob.source.kind, sponsored: currentJob.sponsored, content_category: "jobs" })
  }, [currentJob])

  const lessonStarted = (id: string) => {
    if (once(`start:${id}`)) track("lesson_started", { content_id: id, content_category: "learn" })
  }
  const lessonFinished = (id: string) => {
    if (!activity.completeLesson(id)) return
    track("lesson_completed", { content_id: id, content_category: "learn" })
    if (activity.reachMilestone("first_lesson_completed")) track("first_lesson_completed", { content_id: id })
    if (cohortId && activity.reachMilestone("cohort_activated")) track("cohort_activated", { cohort_id: cohortId })
  }
  const submitQuiz = (id: string, quiz: QuizSlide, choice: number) => {
    if (id in quizAnswers) return
    answerQuiz(id, choice)
    track("quiz_submitted", { content_id: id, content_category: "practice", result: quiz.answer === choice ? "correct" : "incorrect" })
  }
  const toggleJobSaved = (jobId: string) => {
    const nowSaved = activity.toggleSaved("job", jobId)
    if (nowSaved) track("job_saved", { job_id: jobId })
    flash(nowSaved ? "Lowongan disimpan di Profil > Tersimpan" : "Dihapus dari simpanan", 2000)
  }

  // Hold the ?demo=1 auto-tour while the viewer is scrolling or tapping the
  // Feed (so it doesn't yank them away mid-video), resuming after 15 s idle.
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const markEngaged = useCallback(() => {
    window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: true }))
    if (idleTimer.current) clearTimeout(idleTimer.current)
    idleTimer.current = setTimeout(() => {
      window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: false }))
    }, 15000)
  }, [])
  useEffect(() => () => {
    if (idleTimer.current) clearTimeout(idleTimer.current)
    window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: false }))
  }, [])

  const handleShare = useCallback(async (title: string) => {
    const url = window.location.origin
    const text = `${title} — belajar di FYP (For Your Profession)`
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url })
        return
      }
      await navigator.clipboard.writeText(`${text}\n${url}`)
      flash("Link disalin")
    } catch (error) {
      // User closed the share sheet: not an error worth showing.
      if ((error as Error)?.name !== "AbortError") flash("Gagal membagikan, coba lagi")
    }
  }, [flash])

  // Sync currentIndex with scroll position (throttled with requestAnimationFrame)
  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      window.requestAnimationFrame(() => {
        ticking = false
        const index = Math.round(container.scrollTop / container.clientHeight)
        if (index >= 0 && index < entries.length) setCurrentIndex(index)
      })
    }
    container.addEventListener("scroll", onScroll, { passive: true })
    return () => container.removeEventListener("scroll", onScroll)
  }, [entries.length])

  // Jump straight to the card a Quest task or saved item pointed at.
  useEffect(() => {
    if (!focusKey) return
    const index = entries.findIndex((e) => e.key === focusKey)
    const frame = requestAnimationFrame(() => {
      const container = scrollContainerRef.current
      if (container && index >= 0) {
        container.style.scrollBehavior = "auto"
        container.scrollTop = index * container.clientHeight
        container.style.scrollBehavior = "smooth"
        setCurrentIndex(index)
        markEngaged()
      } else if (index < 0) {
        flash("Konten ini tidak ada di Feed target saat ini")
      }
      onFocusHandled?.()
    })
    return () => cancelAnimationFrame(frame)
  }, [focusKey, entries, markEngaged, onFocusHandled, flash])

  const scrollToIndex = useCallback((index: number) => {
    const container = scrollContainerRef.current
    if (!container) return
    container.scrollTo({ top: index * container.clientHeight, behavior: "smooth" })
  }, [])

  const header = <FeedHeader pack={pack} targetTitle={target.goal.title} reserveTop={reserveTop} onBack={onBack} onEditTarget={onEditTarget} />


  if (entries.length === 0) {
    return (
      <div className="h-full flex flex-col" style={{ background: "#0A0A0A" }}>
        {header}
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-3">
          <p style={{ fontFamily: font, fontSize: "16px", fontWeight: 700, color: "#FAFAFA" }}>
            {pack ? "Feed ini kosong" : "Belum ada konten untuk target ini"}
          </p>
          <p style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#999999" }}>
            {pack ? "Coba cari skill lain." : "Coba ganti target pekerjaan ke posisi yang lebih dekat."}
          </p>
          <button
            onClick={pack ? onBack : onEditTarget}
            className="h-11 px-5 rounded-xl"
            style={{ background: "#FF4D1C", color: "#FFFFFF", fontFamily: font, fontWeight: 700 }}
          >
            {pack ? "Cari skill" : "Ubah target"}
          </button>
        </div>
      </div>
    )
  }

  const actionsFor = (entry: Entry, size: "sm" | "md" | "rail") => {
    // AI-made cards are not in FYP's catalog, so Tersimpan could not show them.
    const canSave = !isGeneratedKey(entry.key)
    const saved = canSave && activity.isSaved("content", entry.key)
    const toggle = () => {
      const nowSaved = activity.toggleSaved("content", entry.key)
      flash(nowSaved ? "Disimpan di Profil > Tersimpan" : "Dihapus dari simpanan", 2000)
    }
    if (size === "rail") {
      // Over video: bare icons with a soft shadow, so they don't cover the video
      return (
        <>
          {canSave && (
            <button
              onClick={toggle}
              aria-label={saved ? "Hapus dari simpanan" : "Simpan"}
              aria-pressed={saved}
              className="w-10 h-10 flex items-center justify-center"
              style={{ color: saved ? "#FF4D1C" : "#FFFFFF", filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.85))" }}
            >
              <Bookmark className="h-[22px] w-[22px]" fill={saved ? "currentColor" : "none"} />
            </button>
          )}
          <button
            onClick={() => handleShare(entry.title)}
            aria-label="Bagikan"
            className="w-10 h-10 flex items-center justify-center"
            style={{ color: "#FFFFFF", filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.85))" }}
          >
            <Share2 className="h-[22px] w-[22px]" />
          </button>
        </>
      )
    }
    const dim = size === "sm" ? "w-10 h-10" : "w-11 h-11"
    return (
      <>
        {canSave && (
          <button
            onClick={toggle}
            aria-label={saved ? "Hapus dari simpanan" : "Simpan"}
            aria-pressed={saved}
            className={`${dim} rounded-full flex items-center justify-center shrink-0`}
            style={{ background: saved ? "#FF4D1C" : "rgba(28,28,28,0.85)", color: saved ? "#FFFFFF" : "#BBBBBB" }}
          >
            <Bookmark className="h-5 w-5" fill={saved ? "currentColor" : "none"} />
          </button>
        )}
        <button
          onClick={() => handleShare(entry.title)}
          aria-label="Bagikan"
          className={`${dim} rounded-full flex items-center justify-center shrink-0`}
          style={{ background: "rgba(28,28,28,0.85)", color: "#BBBBBB" }}
        >
          <Share2 className="h-5 w-5" />
        </button>
      </>
    )
  }

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden" style={{ background: "#0A0A0A" }}>
      {header}
      {notice && (
        <div
          role="status"
          className="absolute left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-full"
          style={{
            top: "50%",
            fontFamily: font,
            fontSize: "14px",
            fontWeight: 600,
            background: "#FAFAFA",
            color: "#0A0A0A",
            boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
            whiteSpace: "nowrap",
          }}
        >
          {notice}
        </div>
      )}

      {/* Level toast: bottom, never blocks taps, never takes focus. The live
          region stays mounted so screen readers announce the new text. */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none absolute inset-x-0 z-30 flex justify-center px-4"
        style={{ bottom: "88px" }}
      >
        {levelNotice && (
          <span
            className="px-4 py-2 rounded-full text-center"
            style={{
              fontFamily: font,
              fontSize: "14px",
              fontWeight: 600,
              background: "#FAFAFA",
              color: "#0A0A0A",
              boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
            }}
          >
            {levelNotice}
          </span>
        )}
      </div>

      {/* Scroll Snap Container */}
      <div
        ref={scrollContainerRef}
        onScroll={markEngaged}
        onPointerDown={markEngaged}
        className="flex-1 min-h-0 overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
        style={{ scrollBehavior: "smooth" }}
      >
        {entries.map((entry, index) => {
          const active = index === currentIndex
          const onNext = index < entries.length - 1 ? () => scrollToIndex(index + 1) : undefined
          let body: ReactNode
          if (entry.kind === "video") {
            body = (
              <FeedVideo
                video={entry.video}
                active={active}
                soundOn={soundOn}
                onSoundChange={setSoundOn}
                actions={actionsFor(entry, "rail")}
              />
            )
          } else if (entry.kind === "materi") {
            body = (
              <LessonPlayer
                lesson={entry.lesson}
                title={entry.title}
                skillTag={entry.skillTag}
                active={active}
                onNext={onNext}
                onStart={() => lessonStarted(entry.lessonId)}
                onFinish={() => lessonFinished(entry.lessonId)}
                reserveTop={false}
                actions={actionsFor(entry, "sm")}
              />
            )
          } else if (entry.kind === "quiz") {
            body = (
              <QuizCard
                entry={entry}
                careerLabel={careerLabel}
                levelLabel={isHydrated ? `Level ${level}` : "Level –"}
                chosen={quizAnswers[entry.lessonId]}
                onAnswer={(choice) => submitQuiz(entry.lessonId, entry.quiz, choice)}
                actions={actionsFor(entry, "md")}
                onSkip={onNext}
                reserveTop={false}
              />
            )
          } else if (entry.kind === "intro") {
            body = <PackIntroCard entry={entry} onNext={onNext} />
          } else if (entry.kind === "search-more") {
            body = <SearchMoreCard onSearch={onBack} />
          } else if (entry.kind === "job") {
            body = (
              <JobFeedCard
                ranked={entry.ranked}
                track={careerTrack}
                studied={target.studied}
                saved={activity.isSaved("job", entry.ranked.job.id)}
                onToggleSave={() => toggleJobSaved(entry.ranked.job.id)}
                onOpen={() => onOpenJob(entry.ranked.job.id)}
                onSkip={onNext}
                reserveTop={false}
              />
            )
          } else if (entry.kind === "job-search") {
            body = <JobSearchCard roleTitle={target.goal.title} learnerGoal={target.learnerGoal} onOpenJobs={onOpenJobs} reserveTop={false} />
          } else if (entry.kind === "tip") {
            body = <TipCard tip={entry.tip} actions={actionsFor(entry, "md")} onSkip={onNext} reserveTop={false} />
          } else {
            body = (
              <ChallengeCard
                challenge={entry.challenge}
                record={activity.activity.challenges[entry.challenge.id]}
                onStart={() => onOpenChallenge(entry.challenge.id)}
                onSkip={onNext}
                reserveTop={false}
              />
            )
          }
          return (
            <div
              key={entry.key}
              className="snap-start snap-always relative w-full h-full overflow-hidden"
              style={{ background: "#0A0A0A" }}
              aria-roledescription="kartu feed"
              aria-label={`${CATEGORY_LABELS[categoryOf(entry)]}: ${entry.title}`}
            >
              {body}
            </div>
          )
        })}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      ` }} />
    </div>
  )
}

function categoryOf(entry: Entry) {
  switch (entry.kind) {
    case "video":
    case "materi":
    case "intro":
    case "search-more":
      return "learn" as const
    case "quiz":
    case "challenge":
      return "practice" as const
    case "job":
    case "job-search":
      return "jobs" as const
    case "tip":
      return "tips" as const
  }
}

/** "Cek pemahaman": a lesson's quiz, answered on the card. */
function QuizCard({
  entry,
  careerLabel,
  levelLabel,
  chosen,
  onAnswer,
  actions,
  onSkip,
  reserveTop,
}: {
  entry: Extract<Entry, { kind: "quiz" }>
  careerLabel: string
  levelLabel: string
  chosen?: number
  onAnswer: (choice: number) => void
  actions: ReactNode
  onSkip?: () => void
  reserveTop: boolean
}) {
  const { quiz } = entry
  const answered = chosen !== undefined
  const correct = answered && chosen === quiz.answer

  return (
    <div className="h-full flex flex-col" style={{ background: "linear-gradient(160deg, #FFD60A14 0%, #0A0A0A 55%)" }}>
      {/* Top bar */}
      <div className={`shrink-0 flex items-center justify-between px-4 pb-2 ${reserveTop ? "pt-16" : "pt-4"}`}>
        <span className="flex items-center gap-2">
          <CategoryChip label="Latihan" color="#FFD60A" />
          <span
            className="px-3 py-1 rounded-full text-xs"
            style={{ fontFamily: font, fontWeight: 500, letterSpacing: "0.02em", border: "1px solid #FF4D1C", color: "#FF4D1C" }}
          >
            {careerLabel}
          </span>
        </span>
        <span
          className="px-3 py-1 rounded-full text-xs"
          style={{ fontFamily: font, fontWeight: 500, letterSpacing: "0.02em", border: "1px solid #FFD60A", color: "#FFD60A" }}
        >
          {levelLabel}
        </span>
      </div>

      {/* Question */}
      <div className="flex-1 min-h-0 overflow-y-auto px-5 py-2 flex flex-col">
        <div className="my-auto flex flex-col">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="px-3 py-1 rounded-full text-xs uppercase tracking-wider flex items-center gap-1.5"
              style={{ fontFamily: font, fontWeight: 700, background: "#FFD60A20", color: "#FFD60A", border: "1px solid #FFD60A40" }}
            >
              <Brain className="w-3.5 h-3.5" aria-hidden /> Cek pemahaman
            </span>
            {/* Dropped once answered so the explanation fits on short screens */}
            {!answered && (
              <span style={{ fontFamily: font, fontSize: "12px", color: "#999999" }}>dari materi &ldquo;{entry.title}&rdquo;</span>
            )}
          </div>
          <h3 className="mt-2 mb-3" style={{ fontFamily: font, fontWeight: 800, fontSize: "20px", lineHeight: 1.3, color: "#FFFFFF" }}>
            {quiz.question}
          </h3>
          <QuizOptions quiz={quiz} answer={chosen} onAnswer={onAnswer} />
        </div>
      </div>

      {/* Bottom: XP + actions */}
      <div className="shrink-0 flex items-center gap-3 px-5 pt-2 pb-4">
        <span
          className="flex-1"
          style={{ fontFamily: font, fontSize: "13px", fontWeight: 700, color: answered ? (correct ? "#22C55E" : "#888888") : "#FFD60A" }}
        >
          {!answered ? `Jawab benar: +${QUIZ_XP} XP` : correct ? `✓ +${QUIZ_XP} XP didapat` : "Tidak dapat XP"}
        </span>
        {actions}
        {onSkip && (
          <button
            onClick={onSkip}
            aria-label="Konten berikutnya"
            className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
            style={{ background: "rgba(28,28,28,0.85)", color: "#BBBBBB" }}
          >
            <SkipForward className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  )
}

/** First card of a skill pack: what the Feed covers and where it came from. */
function PackIntroCard({ entry, onNext }: { entry: Extract<Entry, { kind: "intro" }>; onNext?: () => void }) {
  const { pack } = entry
  const counts = [`${entry.lessons} materi`, `${entry.quizzes} kuis`, entry.videos ? `${entry.videos} video` : null].filter(Boolean).join(" · ")
  return (
    <div className="h-full flex flex-col px-6 py-6" style={{ background: "linear-gradient(160deg, #FF4D1C1F 0%, #0A0A0A 60%)" }}>
      <div className="flex-1 min-h-0 flex flex-col justify-center">
        <span className="flex items-center gap-2">
          <SourceBadge source={pack.source} />
          {pack.track && (
            <span style={{ fontFamily: font, fontSize: "12px", fontWeight: 600, color: "#999999" }}>Jalur {TRACK_LABELS[pack.track]}</span>
          )}
        </span>
        <h2 className="mt-3" style={{ fontFamily: font, fontWeight: 800, fontSize: "28px", lineHeight: 1.15, color: "#FAFAFA" }}>
          {pack.title}
        </h2>
        {pack.summary && (
          <p className="mt-3" style={{ fontFamily: font, fontSize: "16px", lineHeight: 1.5, color: "#CCCCCC" }}>
            {pack.summary}
          </p>
        )}
        <p className="mt-4" style={{ fontFamily: font, fontSize: "14px", fontWeight: 700, color: "#FFD60A" }}>
          {counts}
        </p>
        <p className="mt-6" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.5, color: "#888888" }}>
          {pack.source === "ai"
            ? "Materi dan kuis disusun AI (Claude), video dari YouTube. AI bisa keliru, jadi cek ulang hal yang penting."
            : "Materi kurasi FYP dan video kreator yang tayang lewat pemutar resmi platformnya."}
        </p>
      </div>
      {onNext && (
        <button
          onClick={onNext}
          className="shrink-0 h-12 rounded-xl flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
          style={{ background: "#FF4D1C", color: "#FFFFFF", fontFamily: font, fontWeight: 700, fontSize: "16px" }}
        >
          <Sparkles className="w-5 h-5" aria-hidden /> Mulai belajar
        </button>
      )}
    </div>
  )
}

/** Last card of a skill pack. */
/**
 * Back sits top-left on every Feed, like every other full screen (NN/g: an
 * exit that is easy to find); the phone's Back gesture does the same
 * (page.tsx). A skill Feed shows its title and source, the career-track Feed
 * its target job (tap to change it).
 */
export function FeedHeader({
  pack,
  targetTitle,
  reserveTop = false,
  onBack,
  onEditTarget,
}: {
  pack?: Pick<SkillPack, "title" | "source"> | null
  targetTitle: string
  reserveTop?: boolean
  onBack: () => void
  onEditTarget: () => void
}) {
  return (
    <div className={`shrink-0 flex items-center gap-2 pl-2 pr-4 ${reserveTop ? "pt-12" : "pt-2"} pb-2`} style={{ background: "#0A0A0A", borderBottom: "0.5px solid #1F1F1F" }}>
      <button
        onClick={onBack}
        aria-label="Kembali"
        className="w-10 h-10 shrink-0 flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
      >
        <ArrowLeft className="w-5 h-5" color="#FAFAFA" aria-hidden />
      </button>
      {pack ? (
        <>
          <span className="min-w-0 truncate" style={{ fontFamily: font, fontWeight: 800, fontSize: "17px", color: "#FAFAFA" }}>
            {pack.title}
          </span>
          <span className="ml-auto">
            <SourceBadge source={pack.source} />
          </span>
        </>
      ) : (
        <button
          onClick={onEditTarget}
          className="min-w-0 flex items-center gap-1.5 h-9 px-3 rounded-full focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
          style={{ background: "#1C1C1C", border: "1px solid #2E2E2E" }}
          aria-label={`Target pekerjaan: ${targetTitle}. Ubah target`}
        >
          <Target className="w-4 h-4 shrink-0" color="#FF4D1C" aria-hidden />
          <span className="truncate" style={{ fontFamily: font, fontSize: "14px", fontWeight: 700, color: "#FAFAFA" }}>
            {targetTitle}
          </span>
          <ChevronRight className="w-4 h-4 shrink-0" color="#888888" aria-hidden />
        </button>
      )}
    </div>
  )
}

function SearchMoreCard({ onSearch }: { onSearch: () => void }) {
  return (
    <div className="h-full flex flex-col items-center justify-center px-8 text-center" style={{ background: "#0A0A0A" }}>
      <p style={{ fontFamily: font, fontSize: "13px", fontWeight: 700, letterSpacing: "0.08em", color: "#777777" }}>FEED SELESAI</p>
      <h2 className="mt-2" style={{ fontFamily: font, fontWeight: 800, fontSize: "24px", lineHeight: 1.2, color: "#FAFAFA" }}>
        Mau belajar skill apa lagi?
      </h2>
      <button
        onClick={onSearch}
        className="mt-6 h-12 px-6 rounded-xl flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
        style={{ background: "#FF4D1C", color: "#FFFFFF", fontFamily: font, fontWeight: 700, fontSize: "16px" }}
      >
        <Search className="w-5 h-5" aria-hidden /> Cari skill lain
      </button>
    </div>
  )
}
