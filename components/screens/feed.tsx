"use client"

import { useState, useRef, useEffect, useCallback, useMemo, type ReactNode } from "react"
import { Bookmark, Share2, SkipForward, Brain } from "lucide-react"
import { getCareerContent, getLevel, FeedItem } from "@/lib/content"
import { useQuestProgress } from "@/hooks/use-quest-progress"
import { getLesson, getQuiz, QUIZ_XP, type QuizSlide } from "@/lib/lessons"
import LessonPlayer from "@/components/lesson-player"
import QuizOptions from "@/components/quiz-options"
import FeedVideo from "@/components/feed-video"
import { getVideos, type FeedVideo as FeedVideoData, type ParsedVideo } from "@/lib/videos"
import { DEMO_PAUSE_EVENT } from "@/hooks/use-demo-mode"
import { orderByLevel, type LearnerLevel } from "@/lib/learner"

const font = "'Cabinet Grotesk', sans-serif"

interface FeedScreenProps {
  careerTrack: string
  isFullscreen?: boolean
  /** Leave room at the top for the ?demo=1 overlay pill. */
  reserveTop?: boolean
  /** Card to jump to on open (from a Quest task), e.g. "da-1" or "quiz-da-1". */
  focusKey?: string | null
  onFocusHandled?: () => void
  /** From onboarding: the Feed starts at this level. */
  learnerLevel?: LearnerLevel | null
  /** Shown briefly when the Feed opens, e.g. "Feed disusun untuk level: Masih nol". */
  startNotice?: string | null
}

const careerLabels: Record<string, string> = {
  "data-analyst": "Data Analyst",
  "ui-ux-designer": "UI/UX Designer",
  "digital-marketing": "Digital Marketing",
  "product-manager": "Product Manager",
}

type Video = FeedVideoData & ParsedVideo

/** A Feed card: a creator video, an FYP lesson, or a quiz answered inline. */
type Entry =
  | { kind: "video"; key: string; title: string; video: Video }
  | { kind: "materi"; key: string; title: string; item: FeedItem }
  | { kind: "quiz"; key: string; title: string; item: FeedItem; quiz: QuizSlide }

/**
 * One mixed feed, no filters. Each lesson's quiz comes one card after the next
 * lesson (a little recall instead of short-term echo), and creator videos are
 * slotted in after every third card:  M1 V1 M2 Q1 M3 V2 Q2 M4 Q3 …
 */
function buildEntries(feed: FeedItem[], videos: Video[]): Entry[] {
  const lessons = feed.filter((item) => getLesson(item.id))
  const quizEntry = (item: FeedItem): Entry[] => {
    const quiz = getQuiz(item.id)
    return quiz ? [{ kind: "quiz", key: `quiz-${item.id}`, title: item.title, item, quiz }] : []
  }
  const base: Entry[] = []
  lessons.forEach((item, i) => {
    base.push({ kind: "materi", key: item.id, title: item.title, item })
    if (i > 0) base.push(...quizEntry(lessons[i - 1]))
  })
  if (lessons.length > 0) base.push(...quizEntry(lessons[lessons.length - 1]))

  const entries: Entry[] = []
  let next = 0
  const pushVideo = () => {
    const video = videos[next++]
    entries.push({ kind: "video", key: `video-${video.id}`, title: video.title, video })
  }
  // Spread the videos evenly between the lessons and quizzes, starting right
  // after the first lesson, so the Feed stays mixed from top to bottom.
  base.forEach((entry, i) => {
    entries.push(entry)
    const due = Math.min(videos.length, Math.ceil(((i + 1) * videos.length) / base.length))
    while (next < due) pushVideo()
  })
  while (next < videos.length) pushVideo()
  return entries
}

export default function FeedScreen({ careerTrack, reserveTop = false, focusKey, onFocusHandled, learnerLevel, startNotice }: FeedScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set())
  /** Feed-wide sound preference for videos; null until the person chooses. */
  const [soundOn, setSoundOn] = useState<boolean | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const content = getCareerContent(careerTrack)
  const entries = useMemo(
    () => buildEntries(orderByLevel(content.feed, learnerLevel), orderByLevel(getVideos(careerTrack), learnerLevel)),
    [content.feed, careerTrack, learnerLevel]
  )
  const { totalXP, isHydrated, quizAnswers, answerQuiz } = useQuestProgress()
  const { level } = getLevel(totalXP)
  const careerLabel = careerLabels[careerTrack] || "Career Track"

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

  const flash = useCallback((message: string, ms = 2500) => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current)
    setNotice(message)
    noticeTimer.current = setTimeout(() => setNotice(null), ms)
  }, [])

  // Tell the learner the Feed was put together for their level (the parent
  // clears startNotice once it has been seen).
  useEffect(() => {
    if (startNotice) flash(startNotice, 3500)
  }, [startNotice, flash])

  useEffect(() => () => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current)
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

  // Jump straight to the card a Quest task pointed at.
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
      }
      onFocusHandled?.()
    })
    return () => cancelAnimationFrame(frame)
  }, [focusKey, entries, markEngaged, onFocusHandled])

  const scrollToIndex = useCallback((index: number) => {
    const container = scrollContainerRef.current
    if (!container) return
    container.scrollTo({ top: index * container.clientHeight, behavior: "smooth" })
  }, [])

  const handleBookmark = useCallback((key: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }, [])

  if (entries.length === 0) {
    return (
      <div className="mx-auto overflow-hidden flex items-center justify-center" style={{ height: "100%", background: "#0A0A0A" }}>
        <p style={{ color: "#888888" }}>Belum ada konten</p>
      </div>
    )
  }

  const actionsFor = (entry: Entry, size: "sm" | "md" | "rail") => {
    const saved = bookmarkedIds.has(entry.key)
    if (size === "rail") {
      // Over video: bare icons with a soft shadow, so they don't cover the video
      return (
        <>
          <button
            onClick={() => handleBookmark(entry.key)}
            aria-label={saved ? "Hapus dari simpanan" : "Simpan"}
            aria-pressed={saved}
            className="w-10 h-10 flex items-center justify-center"
            style={{ color: saved ? "#FF4D1C" : "#FFFFFF", filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.85))" }}
          >
            <Bookmark className="h-[22px] w-[22px]" fill={saved ? "currentColor" : "none"} />
          </button>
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
        <button
          onClick={() => handleBookmark(entry.key)}
          aria-label={saved ? "Hapus dari simpanan" : "Simpan"}
          aria-pressed={saved}
          className={`${dim} rounded-full flex items-center justify-center shrink-0`}
          style={{ background: saved ? "#FF4D1C" : "rgba(28,28,28,0.85)", color: saved ? "#FFFFFF" : "#BBBBBB" }}
        >
          <Bookmark className="h-5 w-5" fill={saved ? "currentColor" : "none"} />
        </button>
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
    <div className="relative w-full h-full overflow-hidden" style={{ background: "#0A0A0A" }}>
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

      {/* Scroll Snap Container */}
      <div
        ref={scrollContainerRef}
        onScroll={markEngaged}
        onPointerDown={markEngaged}
        className="h-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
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
                lesson={getLesson(entry.item.id)!}
                title={entry.item.title}
                skillTag={entry.item.skillTag}
                active={active}
                onNext={onNext}
                reserveTop={reserveTop}
                actions={actionsFor(entry, "sm")}
              />
            )
          } else {
            body = (
              <QuizCard
                entry={entry}
                careerLabel={careerLabel}
                levelLabel={isHydrated ? `Level ${level}` : "Level –"}
                chosen={quizAnswers[entry.item.id]}
                onAnswer={(choice) => answerQuiz(entry.item.id, choice)}
                actions={actionsFor(entry, "md")}
                onSkip={onNext}
                reserveTop={reserveTop}
              />
            )
          }
          return (
            <div key={entry.key} className="snap-start snap-always relative w-full h-full overflow-hidden" style={{ background: "#0A0A0A" }}>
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
  const { quiz, item } = entry
  const answered = chosen !== undefined
  const correct = answered && chosen === quiz.answer

  return (
    <div className="h-full flex flex-col" style={{ background: "linear-gradient(160deg, #FFD60A14 0%, #0A0A0A 55%)" }}>
      {/* Top bar */}
      <div className={`shrink-0 flex items-center justify-between px-4 pb-2 ${reserveTop ? "pt-16" : "pt-4"}`}>
        <span
          className="px-3 py-1.5 rounded-full text-xs"
          style={{ fontFamily: font, fontWeight: 500, letterSpacing: "0.02em", border: "1px solid #FF4D1C", color: "#FF4D1C" }}
        >
          {careerLabel}
        </span>
        <span
          className="px-3 py-1.5 rounded-full text-xs"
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
              <span style={{ fontFamily: font, fontSize: "12px", color: "#999999" }}>dari materi &ldquo;{item.title}&rdquo;</span>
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
