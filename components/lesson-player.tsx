"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { Play, RotateCcw, ChevronDown, Check } from "lucide-react"
import type { Lesson, LessonSlide, LessonTable } from "@/lib/lessons"
import { slideMs } from "@/lib/lessons"

const font = "'Cabinet Grotesk', sans-serif"
const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"

interface LessonPlayerProps {
  lesson: Lesson
  title: string
  skillTag: string
  /** Plays only while its Feed card is on screen; resets when scrolled away. */
  active: boolean
  /** Scroll to the next feed card after finishing. */
  onNext?: () => void
  /** Called once each time the last slide is passed (the summary screen shows). */
  onFinish?: () => void
  /** Called once each time the card starts playing. */
  onStart?: () => void
  /** Leave room at the top for the ?demo=1 overlay pill. */
  reserveTop?: boolean
  /** Buttons at the right of the header (bookmark, share). */
  actions?: ReactNode
}

/**
 * FYP micro-lesson, played inside its Feed card like a short video: it starts
 * on its own when the card scrolls into view, a tap pauses or resumes, and
 * scrolling away resets it. Arrow keys step slides on desktop. Quizzes live on
 * their own Feed cards; a summary screen follows the last slide.
 */
export default function LessonPlayer({ lesson, title, skillTag, active, onNext, onFinish, onStart, reserveTop = false, actions }: LessonPlayerProps) {
  const slides = lesson.slides
  const [index, setIndex] = useState(0) // slides.length = finished screen
  const [progress, setProgress] = useState(0) // 0..1 within the current slide
  const [paused, setPaused] = useState(false)

  const finished = index >= slides.length
  const slide = finished ? null : slides[index]

  const go = useCallback(
    (next: number) => {
      setIndex(Math.max(0, Math.min(slides.length, next)))
      setProgress(0)
    },
    [slides.length]
  )

  // Start fresh each time the card comes back on screen.
  useEffect(() => {
    if (!active) {
      setIndex(0)
      setProgress(0)
      setPaused(false)
    }
  }, [active])

  // Report start / finish to the Feed (progress + analytics), once per viewing.
  const onFinishRef = useRef(onFinish)
  const onStartRef = useRef(onStart)
  useEffect(() => {
    onFinishRef.current = onFinish
    onStartRef.current = onStart
  })
  useEffect(() => {
    if (active) onStartRef.current?.()
  }, [active])
  useEffect(() => {
    if (active && finished) onFinishRef.current?.()
  }, [active, finished])

  // Auto-advance timer (only on the visible card, not while paused or finished)
  useEffect(() => {
    if (!active || finished || paused || !slide) return
    const duration = slideMs(slide)
    let start: number | null = null
    let raf = 0
    const from = progress
    const tick = (t: number) => {
      if (start === null) start = t
      const p = from + (t - start) / duration
      if (p >= 1) {
        go(index + 1)
        return
      }
      setProgress(p)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `progress` is only the resume point
  }, [active, index, paused, finished, go, slide])

  // Keyboard, for the visible card only: ← → step slides, space pauses
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(index + 1)
      else if (e.key === "ArrowLeft") go(index - 1)
      else if (e.key === " " && !finished) {
        e.preventDefault()
        setPaused((p) => !p)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [active, index, finished, go])

  return (
    <div
      role="group"
      aria-roledescription="materi"
      aria-label={`Materi: ${title}`}
      className="relative h-full flex flex-col select-none"
      style={{ background: "radial-gradient(120% 80% at 10% 0%, #2A1208 0%, #0A0A0A 55%)", touchAction: "manipulation" }}
    >
      {/* Progress segments */}
      <div className={`flex gap-1 px-3 ${reserveTop ? "pt-16" : "pt-3"}`} aria-hidden>
        {slides.map((_, i) => (
          <div key={i} className="flex-1 h-[3px] rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.22)" }}>
            <div
              className="h-full rounded-full"
              style={{
                background: "#FFFFFF",
                width: i < index || finished ? "100%" : i === index ? `${progress * 100}%` : "0%",
              }}
            />
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="flex items-center gap-2 px-3 pt-3 pb-1">
        <span
          className="shrink-0 px-2.5 py-1 rounded-full"
          style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, background: "#FF4D1C", color: "#FFFFFF" }}
        >
          {skillTag}
        </span>
        <p className="flex-1 truncate" style={{ fontFamily: font, fontSize: "13px", fontWeight: 600, color: "#DDDDDD" }}>
          {title}
        </p>
        {actions}
      </div>

      {/* Slide: tap to pause / resume */}
      <div
        className="relative flex-1 min-h-0 overflow-y-auto px-6 pb-6"
        onClick={finished ? undefined : () => setPaused((p) => !p)}
        onContextMenu={(e) => e.preventDefault()}
        style={{ cursor: finished ? undefined : "pointer" }}
      >
        <div key={index} className="min-h-full flex flex-col justify-center py-4 fyp-slide-in" aria-live={active ? "polite" : "off"}>
          {finished ? <FinishedScreen onReplay={() => go(0)} onNext={onNext} /> : slide && <SlideView slide={slide} />}
        </div>
        {paused && !finished && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden>
            <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "rgba(0,0,0,0.55)" }}>
              <Play className="w-8 h-8 ml-1" color="#FFFFFF" fill="#FFFFFF" />
            </div>
          </div>
        )}
      </div>

      {!finished && (
        <p className="text-center pb-3" role="status" style={{ fontFamily: font, fontSize: "12px", color: "#999999" }}>
          {paused ? "Dijeda · ketuk untuk lanjut" : "Ketuk untuk jeda · geser ke atas untuk lanjut"}
        </p>
      )}

      <style>{`
        @keyframes fypSlideIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        .fyp-slide-in > * { animation: fypSlideIn .45s ease-out both; }
        .fyp-slide-in > *:nth-child(2) { animation-delay: .08s; }
        .fyp-slide-in > *:nth-child(3) { animation-delay: .16s; }
        @media (prefers-reduced-motion: reduce) { .fyp-slide-in > * { animation: none; } }
      `}</style>
    </div>
  )
}

function SlideView({ slide }: { slide: LessonSlide }) {
  const heading = (text: string) => (
    <h2 style={{ fontFamily: font, fontWeight: 800, fontSize: "26px", lineHeight: 1.2, letterSpacing: "-0.02em", color: "#FFFFFF" }}>{text}</h2>
  )

  switch (slide.kind) {
    case "hook":
      return (
        <>
          {slide.sub && (
            <p style={{ fontFamily: font, fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", color: "#FF8C42" }}>
              {slide.sub.toUpperCase()}
            </p>
          )}
          <h2 className="mt-3" style={{ fontFamily: font, fontWeight: 800, fontSize: "34px", lineHeight: 1.15, letterSpacing: "-0.02em", color: "#FFFFFF" }}>
            {slide.text}
          </h2>
        </>
      )

    case "point":
      return (
        <>
          {heading(slide.heading)}
          <p className="mt-4" style={{ fontFamily: font, fontSize: "18px", lineHeight: 1.55, color: "#E5E5E5" }}>
            {slide.body}
          </p>
          {slide.example && (
            <p
              className="mt-5 p-4 rounded-xl"
              style={{ fontFamily: font, fontSize: "16px", lineHeight: 1.5, color: "#FFFFFF", background: "rgba(255,77,28,0.14)", borderLeft: "3px solid #FF4D1C" }}
            >
              {slide.example}
            </p>
          )}
        </>
      )

    case "list": {
      const List = slide.ordered ? "ol" : "ul"
      return (
        <>
          {heading(slide.heading)}
          <List className="mt-5 flex flex-col gap-3">
            {slide.items.map((item, i) => (
              <li key={i} className="flex gap-3 items-start">
                <span
                  className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center"
                  style={{ fontFamily: font, fontSize: "13px", fontWeight: 800, background: "#FF4D1C", color: "#FFFFFF" }}
                  aria-hidden
                >
                  {slide.ordered ? i + 1 : "•"}
                </span>
                <span style={{ fontFamily: font, fontSize: "17px", lineHeight: 1.45, color: "#EDEDED" }}>{item}</span>
              </li>
            ))}
          </List>
        </>
      )
    }

    case "code":
      return (
        <>
          {heading(slide.heading)}
          <pre
            className="mt-5 p-4 rounded-xl overflow-x-auto"
            style={{ fontFamily: mono, fontSize: "14px", lineHeight: 1.6, color: "#FFD9C9", background: "#141414", border: "1px solid #2A2A2A" }}
          >
            <code>{slide.code}</code>
          </pre>
          {slide.caption && (
            <p className="mt-4" style={{ fontFamily: font, fontSize: "16px", lineHeight: 1.5, color: "#DDDDDD" }}>
              {slide.caption}
            </p>
          )}
        </>
      )

    case "tables":
      return (
        <>
          {heading(slide.heading)}
          <div className="mt-4 flex flex-col gap-3">
            {slide.tables.map((t, i) => (
              <TableView key={i} table={t} />
            ))}
          </div>
          {slide.caption && (
            <p className="mt-4" style={{ fontFamily: font, fontSize: "16px", lineHeight: 1.5, color: "#DDDDDD" }}>
              {slide.caption}
            </p>
          )}
        </>
      )

    case "quiz":
      return null // shown as its own Feed card instead
  }
}

function TableView({ table }: { table: LessonTable }) {
  return (
    <div>
      {table.name && (
        <p className="mb-1.5" style={{ fontFamily: mono, fontSize: "13px", fontWeight: 700, color: "#FF8C42" }}>
          {table.name}
        </p>
      )}
      <div className="rounded-xl overflow-hidden" style={{ border: "1px solid #2A2A2A" }}>
        <table className="w-full" style={{ fontFamily: mono, fontSize: "13px", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#1C1C1C" }}>
              {table.columns.map((c) => (
                <th key={c} className="text-left px-3 py-1" style={{ color: "#BBBBBB", fontWeight: 600 }}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, r) => {
              const dim = table.dim?.includes(r)
              const hi = table.highlight?.includes(r)
              return (
                <tr
                  key={r}
                  style={{
                    background: hi ? "rgba(255,77,28,0.16)" : "#111111",
                    borderTop: "1px solid #222222",
                    textDecoration: dim ? "line-through" : undefined,
                    color: dim ? "#777777" : "#F5F5F5",
                  }}
                >
                  {row.map((cell, c) => (
                    <td key={c} className="px-3 py-1">
                      {cell}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function FinishedScreen({ onReplay, onNext }: { onReplay: () => void; onNext?: () => void }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "#FF4D1C" }}>
        <Check className="w-8 h-8" color="#FFFFFF" strokeWidth={3} />
      </div>
      <h2 className="mt-5" style={{ fontFamily: font, fontWeight: 800, fontSize: "28px", color: "#FFFFFF" }}>
        Lesson selesai
      </h2>
      <p className="mt-2" style={{ fontFamily: font, fontSize: "15px", lineHeight: 1.5, color: "#DDDDDD" }}>
        Kuis materi ini muncul nanti di Feed. Jawab benar untuk dapat XP.
      </p>
      <div className="mt-8 w-full flex flex-col gap-3">
        {onNext && (
          <button
            onClick={onNext}
            className="w-full rounded-xl flex items-center justify-center gap-2"
            style={{ minHeight: "52px", fontFamily: font, fontSize: "16px", fontWeight: 700, background: "#FF4D1C", color: "#FFFFFF" }}
          >
            Konten berikutnya <ChevronDown className="w-5 h-5" />
          </button>
        )}
        <button
          onClick={onReplay}
          className="w-full rounded-xl flex items-center justify-center gap-2"
          style={{ minHeight: "52px", fontFamily: font, fontSize: "16px", fontWeight: 600, background: "#1C1C1C", color: "#FFFFFF", border: "1px solid #333333" }}
        >
          <RotateCcw className="w-4 h-4" /> Ulangi
        </button>
      </div>
    </div>
  )
}
