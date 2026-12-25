"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Play, Bookmark, Share2, SkipForward, ChevronUp, BookOpen, Sparkles } from "lucide-react"
import { getCareerContent, getLevel, FeedItem } from "@/lib/content"
import { useQuestProgress } from "@/hooks/use-quest-progress"
import { getLesson, lessonSeconds } from "@/lib/lessons"
import LessonPlayer from "@/components/lesson-player"
import { DEMO_PAUSE_EVENT } from "@/hooks/use-demo-mode"

interface FeedScreenProps {
  careerTrack: string
  isFullscreen?: boolean
  /** Leave room at the top for the ?demo=1 overlay pill. */
  reserveTop?: boolean
}

const careerLabels: Record<string, string> = {
  "data-analyst": "Data Analyst",
  "ui-ux-designer": "UI/UX Designer",
  "digital-marketing": "Digital Marketing",
  "product-manager": "Product Manager",
}

export default function FeedScreen({ careerTrack, reserveTop = false }: FeedScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [filter, setFilter] = useState<"all" | "lesson">("all")
  const [playingId, setPlayingId] = useState<string | null>(null)

  // Hold the ?demo=1 auto-tour while a lesson is open.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: playingId !== null }))
    return () => {
      window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: false }))
    }
  }, [playingId])
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set())
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const flash = useCallback((message: string) => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current)
    setNotice(message)
    noticeTimer.current = setTimeout(() => setNotice(null), 2500)
  }, [])

  useEffect(() => () => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current)
  }, [])

  const handleShare = useCallback(async (item: FeedItem) => {
    const url = window.location.origin
    const text = `${item.title} — belajar di FYP (For Your Profession)`
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, text, url })
        return
      }
      await navigator.clipboard.writeText(`${text}
${url}`)
      flash("Link disalin")
    } catch (error) {
      // User closed the share sheet: not an error worth showing.
      if ((error as Error)?.name !== "AbortError") flash("Gagal membagikan, coba lagi")
    }
  }, [flash])

  const content = getCareerContent(careerTrack)
  const { totalXP, isHydrated } = useQuestProgress()
  const { level } = getLevel(totalXP)
  const lessonCount = content.feed.filter((item) => getLesson(item.id)).length
  const filteredItems = filter === "lesson"
    ? content.feed.filter((item) => getLesson(item.id))
    : content.feed

  const careerLabel = careerLabels[careerTrack] || "Career Track"

  // Sync currentIndex with scroll position (throttled with requestAnimationFrame)
  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current) return

    const container = scrollContainerRef.current
    const scrollPosition = container.scrollTop
    const itemHeight = container.clientHeight
    const newIndex = Math.round(scrollPosition / itemHeight)

    if (newIndex !== currentIndex && newIndex >= 0 && newIndex < filteredItems.length) {
      setCurrentIndex(newIndex)
    }
  }, [currentIndex, filteredItems.length])

  // Throttled scroll handler
  useEffect(() => {
    let ticking = false
    const container = scrollContainerRef.current

    if (!container) return

    const scrollHandler = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll()
          ticking = false
        })
        ticking = true
      }
    }

    container.addEventListener("scroll", scrollHandler, { passive: true })
    return () => container.removeEventListener("scroll", scrollHandler)
  }, [handleScroll])

  // Navigate to specific card (called by filter change or Skip Forward button)
  const scrollToIndex = useCallback((index: number) => {
    if (!scrollContainerRef.current) return

    const itemHeight = scrollContainerRef.current.clientHeight
    scrollContainerRef.current.scrollTo({
      top: index * itemHeight,
      behavior: "smooth"
    })
  }, [])

  // Handle filter change
  const handleFilterChange = useCallback((newFilter: "all" | "lesson") => {
    setFilter(newFilter)
    setCurrentIndex(0)
    scrollToIndex(0)
  }, [scrollToIndex])

  // Handle bookmark
  const handleBookmark = useCallback((itemId: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev)
      if (next.has(itemId)) {
        next.delete(itemId)
      } else {
        next.add(itemId)
      }
      return next
    })
  }, [])

  // Skip to next card
  const handleSkip = useCallback(() => {
    const nextIndex = (currentIndex + 1) % filteredItems.length
    scrollToIndex(nextIndex)
  }, [currentIndex, filteredItems.length, scrollToIndex])

  if (filteredItems.length === 0) {
    return (
      <div
        className="mx-auto overflow-hidden flex items-center justify-center"
        style={{ height: '100%', background: '#0A0A0A' }}
      >
        <p style={{ color: '#888888' }}>No content available</p>
      </div>
    )
  }

  const progress = Math.round((currentIndex / filteredItems.length) * 100)

  // Individual Card Component
  const Card = ({ item, index }: { item: FeedItem; index: number }) => {
    const isBookmarked = bookmarkedIds.has(item.id)
    const lesson = getLesson(item.id)
    const lessonSec = lesson ? Math.round(lessonSeconds(lesson) / 5) * 5 : 0

    return (
      <div
        className="flex-shrink-0 snap-start relative flex flex-col overflow-hidden"
        style={{
          width: '100%',
          height: '100%',
          background: '#0A0A0A'
        }}
      >
        {/* Content Background */}
        <div
          className="absolute inset-0 z-0"
          style={{
            background: item.type === "video"
              ? `linear-gradient(135deg, #1A1A1A 0%, #0A0A0A 100%)`
              : item.type === "skill"
              ? `linear-gradient(135deg, #FF4D1C15 0%, #0A0A0A 60%)`
              : `linear-gradient(135deg, #FFD60A10 0%, #0A0A0A 60%)`
          }}
        />

        {/* Type Icon Watermark */}
        {!lesson && item.type !== "video" && (
          <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none" style={{ opacity: 0.04 }}>
            {item.type === "skill" && <Sparkles className="w-48 h-48" />}
            {item.type === "article" && <BookOpen className="w-48 h-48" />}
          </div>
        )}

        {/* Top Section */}
        <div className={`relative z-10 shrink-0 flex flex-col gap-3 px-4 pb-2 ${reserveTop ? "pt-16" : "pt-4"}`}>
          {/* Top Bar */}
          <div className="flex items-center justify-between">
            <span
              className="px-3 py-1.5 rounded-full text-xs"
              style={{
                fontFamily: "'Cabinet Grotesk', sans-serif",
                fontWeight: 500,
                letterSpacing: '0.02em',
                background: 'transparent',
                border: '1px solid #FF4D1C',
                color: '#FF4D1C'
              }}
            >
              {careerLabel}
            </span>
            <div className="flex items-center gap-2">
              <span
                className="px-3 py-1.5 rounded-full text-xs"
                style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  fontWeight: 500,
                  letterSpacing: '0.02em',
                  background: 'transparent',
                  border: '1px solid #FFD60A',
                  color: '#FFD60A'
                }}
              >
                {isHydrated ? `Level ${level}` : "Level –"}
              </span>
            </div>
          </div>

          {/* Filter Row (only on first card) */}
          {index === 0 && (
            <div className="flex items-center gap-2 mt-1">
              <button
                onClick={() => handleFilterChange("all")}
                className="rounded-full flex items-center justify-center transition-colors"
                style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  fontWeight: 500,
                  fontSize: '13px',
                  padding: '0 16px',
                  minHeight: '40px',
                  background: filter === "all" ? '#FF4D1C' : 'transparent',
                  border: `1px solid ${filter === "all" ? '#FF4D1C' : '#444444'}`,
                  color: filter === "all" ? '#FFFFFF' : '#888888'
                }}
              >
                Semua ({content.feed.length})
              </button>
              {lessonCount > 0 && (
              <button
                onClick={() => handleFilterChange("lesson")}
                className="rounded-full flex items-center justify-center transition-colors"
                style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  fontWeight: 500,
                  fontSize: '13px',
                  padding: '0 16px',
                  minHeight: '40px',
                  background: filter === "lesson" ? '#FF4D1C' : 'transparent',
                  border: `1px solid ${filter === "lesson" ? '#FF4D1C' : '#444444'}`,
                  color: filter === "lesson" ? '#FFFFFF' : '#888888'
                }}
              >
                Micro-lesson ({lessonCount})
              </button>
              )}
            </div>
          )}
        </div>

        {/* Center Content */}
        <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center px-8 py-2 overflow-hidden">
          {/* Type Badge (dropped on very short screens) */}
          <div className="mb-4 [@media(max-height:620px)]:hidden">
            <span
              className="px-3 py-1 rounded-full text-xs uppercase tracking-wider"
              style={{
                fontFamily: "'Cabinet Grotesk', sans-serif",
                fontWeight: 600,
                background: item.type === "skill" ? '#FF4D1C20' : '#FFD60A20',
                color: item.type === "skill" ? '#FF4D1C' : '#FFD60A',
                border: `1px solid ${item.type === "skill" ? '#FF4D1C' : '#FFD60A'}40`
              }}
            >
              {lesson
                ? `▶ Micro-lesson · ±${lessonSec} dtk`
                : item.type === "skill" ? "✦ SKILL OF THE DAY" : item.type === "video" ? "▶ VIDEO" : "📄 ARTICLE"}
            </span>
          </div>

          {/* Skill Tag */}
          <div
            className="px-4 py-1.5 rounded-full mb-4"
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontSize: '12px',
              fontWeight: 600,
              background: '#1C1C1C',
              color: '#FFFFFF',
              border: '1px solid #2A2A2A'
            }}
          >
            {item.skillTag}
          </div>

          {/* Play: opens the micro-lesson; cards without one aren't ready yet */}
          {(lesson || item.type === "video") && (
            <button
              className="mb-4"
              aria-label={lesson ? `Mulai micro-lesson: ${item.title}` : `Putar video: ${item.title}`}
              onClick={() => (lesson ? setPlayingId(item.id) : flash("Konten ini segera hadir"))}
              style={{
                cursor: 'pointer'
              }}
            >
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center transition-all"
                style={{
                  background: '#FF4D1C'
                }}
              >
                <Play className="h-8 w-8 text-white ml-1" fill="currentColor" />
              </div>
            </button>
          )}

          {/* Skill icon for skill type */}
          {!lesson && item.type === "skill" && (
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
              style={{ background: '#FF4D1C20', border: '2px solid #FF4D1C' }}
            >
              <Sparkles className="w-10 h-10" color="#FF4D1C" />
            </div>
          )}

          {/* Article icon for article type */}
          {!lesson && item.type === "article" && (
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
              style={{ background: '#FFD60A20', border: '2px solid #FFD60A' }}
            >
              <BookOpen className="w-10 h-10" color="#FFD60A" />
            </div>
          )}
        </div>

        {/* Bottom Overlay */}
        <div className="relative z-10 shrink-0" style={{ padding: '8px 20px 16px' }}>
          {/* Content Title */}
          <h3
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: '17px',
              color: '#FFFFFF',
              marginBottom: '4px',
              lineHeight: '1.3'
            }}
          >
            {item.title}
          </h3>

          {/* Description */}
          <p
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontSize: '12px',
              color: '#A0A0A0',
              marginBottom: '8px',
              lineHeight: '1.4'
            }}
          >
            {item.description}
          </p>

          {/* Creator Name */}
          <div className="flex items-center gap-1.5">
            <p
              style={{
                fontFamily: "'Cabinet Grotesk', sans-serif",
                fontSize: '12px',
                color: '#888888'
              }}
            >
              {lesson ? `${lesson.slides.length} slide · ±${lessonSec} dtk` : "Segera hadir"} · {item.creator}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="mt-3 w-full">
            <div
              className="w-full rounded-full overflow-hidden"
              style={{ height: '4px', background: 'rgba(255,255,255,0.2)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${progress}%`, background: '#FF4D1C' }}
              />
            </div>
            <div className="flex justify-between items-center mt-1">
              <span
                style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  fontSize: '12px',
                  color: '#888888'
                }}
              >
                {index + 1} / {filteredItems.length}
              </span>
              <span
                style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  fontSize: '12px',
                  color: '#FFD60A',
                  fontWeight: 600
                }}
              >
                +{item.xpReward} XP
              </span>
            </div>
          </div>

          {/* Action Buttons Row */}
          <div className="flex items-center justify-center gap-6 mt-3">
            <button
              onClick={() => handleBookmark(item.id)}
              aria-label={isBookmarked ? "Hapus dari simpanan" : "Simpan"}
              aria-pressed={isBookmarked}
              className="w-11 h-11 rounded-full flex items-center justify-center transition-all"
              style={{
                background: isBookmarked ? '#FF4D1C' : '#1C1C1C',
                color: isBookmarked ? '#FFFFFF' : '#888888'
              }}
            >
              <Bookmark className="h-5 w-5" fill={isBookmarked ? "currentColor" : "none"} />
            </button>
            <button
              onClick={() => handleShare(item)}
              aria-label="Bagikan"
              className="w-11 h-11 rounded-full flex items-center justify-center transition-colors"
              style={{ background: '#1C1C1C', color: '#888888' }}
            >
              <Share2 className="h-5 w-5" />
            </button>
            <button
              onClick={handleSkip}
              aria-label="Konten berikutnya"
              className="w-11 h-11 rounded-full flex items-center justify-center transition-colors"
              style={{ background: '#1C1C1C', color: '#888888' }}
            >
              <SkipForward className="h-5 w-5" />
            </button>
          </div>

          {/* Swipe Hint (only show on first card) */}
          {index === 0 && (
            <div className="flex flex-col items-center mt-3 [@media(max-height:680px)]:hidden">
              <ChevronUp
                className="w-5 h-5"
                color="#888888"
                style={{ animation: 'customPulse 1.5s ease-in-out infinite' }}
              />
              <p
                className="text-center mt-1"
                style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  fontSize: '12px',
                  color: '#999999'
                }}
              >
                Geser untuk lanjut
              </p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{
        background: '#0A0A0A'
      }}
    >

      {playingId && getLesson(playingId) && (() => {
        const item = filteredItems.find((i) => i.id === playingId) ?? content.feed.find((i) => i.id === playingId)!
        const idx = filteredItems.findIndex((i) => i.id === playingId)
        return (
          <LessonPlayer
            key={playingId}
            lesson={getLesson(playingId)!}
            title={item.title}
            skillTag={item.skillTag}
            onClose={() => setPlayingId(null)}
            reserveTop={reserveTop}
            onNext={
              idx >= 0 && idx < filteredItems.length - 1
                ? () => {
                    setPlayingId(null)
                    scrollToIndex(idx + 1)
                  }
                : undefined
            }
          />
        )
      })()}

      {notice && (
        <div
          role="status"
          className="absolute left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-full"
          style={{
            top: '50%',
            fontFamily: "'Cabinet Grotesk', sans-serif",
            fontSize: '14px',
            fontWeight: 600,
            background: '#FAFAFA',
            color: '#0A0A0A',
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
            whiteSpace: 'nowrap',
          }}
        >
          {notice}
        </div>
      )}

      {/* Scroll Snap Container */}
      <div
        ref={scrollContainerRef}
        className="h-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
        style={{
          scrollBehavior: 'smooth'
        }}
      >
        {filteredItems.map((item, index) => (
          <Card key={item.id} item={item} index={index} />
        ))}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes customPulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.7; }
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  )
}