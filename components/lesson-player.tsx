"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { X, Pause, Play, RotateCcw, ChevronRight, Check } from "lucide-react"
import type { Lesson, LessonSlide, LessonTable } from "@/lib/lessons"
import { slideMs } from "@/lib/lessons"

const font = "'Cabinet Grotesk', sans-serif"
const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"

interface LessonPlayerProps {
  lesson: Lesson
  title: string
  skillTag: string
  onClose: () => void
  /** Go to the next feed card after finishing. */
  onNext?: () => void
  /** Leave room at the top for the ?demo=1 overlay pill. */
  reserveTop?: boolean
}

/**
 * Story-style player for FYP micro-lessons.
 * Tap right = next, tap left = back, press-and-hold = pause, Esc = close.
 * Quiz slides wait for an answer; a summary screen follows the last slide.
 */
export default function LessonPlayer({ lesson, title, skillTag, onClose, onNext, reserveTop = false }: LessonPlayerProps) {
  const slides = lesson.slides
  const [index, setIndex] = useState(0) // slides.length = finished screen
  const [progress, setProgress] = useState(0) // 0..1 within the current slide
  const [paused, setPaused] = useState(false)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const held = useRef(false)
  const dialogRef = useRef<HTMLDivElement>(null)

  const finished = index >= slides.length
  const slide = finished ? null : slides[index]
  const waitingForAnswer = slide?.kind === "quiz" && answers[index] === undefined

  const go = useCallback(
    (next: number) => {
      setIndex(Math.max(0, Math.min(slides.length, next)))
      setProgress(0)
    },
    [slides.length]
  )

  // Auto-advance timer (paused while holding, on quizzes, and on the end screen)
  useEffect(() => {
    if (finished || paused || waitingForAnswer || !slide) return
    const duration = slide.kind === "quiz" ? 3500 : slideMs(slide)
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
  }, [index, paused, waitingForAnswer, finished, go, slide])

  // Keyboard + focus
  useEffect(() => {
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      else if (e.key === "ArrowRight") go(index + 1)
      else if (e.key === "ArrowLeft") go(index - 1)
      else if (e.key === " ") {
        e.preventDefault()
        setPaused((p) => !p)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [index, go, onClose])

  // Tap zones: hold to pause, short tap to navigate
  const onPointerDown = () => {
    held.current = false
    holdTimer.current = setTimeout(() => {
      held.current = true
      setPaused(true)
    }, 220)
  }
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (holdTimer.current) clearTimeout(holdTimer.current)
    if (held.current) {
      setPaused(false)
      return
    }
    if (waitingForAnswer) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    go(x < rect.width * 0.3 ? index - 1 : index + 1)
  }
  const onPointerCancel = () => {
    if (holdTimer.current) clearTimeout(holdTimer.current)
    if (held.current) setPaused(false)
  }

  const correct = slides.reduce((n, s, i) => (s.kind === "quiz" && answers[i] === s.answer ? n + 1 : n), 0)
  const quizCount = slides.filter((s) => s.kind === "quiz").length

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Micro-lesson: ${title}`}
      tabIndex={-1}
      className="absolute inset-0 z-40 flex flex-col outline-none select-none"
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
          className="px-2.5 py-1 rounded-full"
          style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, background: "#FF4D1C", color: "#FFFFFF" }}
        >
          {skillTag}
        </span>
        <p className="flex-1 truncate" style={{ fontFamily: font, fontSize: "13px", fontWeight: 600, color: "#DDDDDD" }}>
          {title}
        </p>
        {!finished && (
          <button
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Lanjutkan" : "Jeda"}
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ color: "#FFFFFF" }}
          >
            {paused ? <Play className="w-5 h-5" fill="currentColor" /> : <Pause className="w-5 h-5" fill="currentColor" />}
          </button>
        )}
        <button onClick={onClose} aria-label="Tutup lesson" className="w-10 h-10 rounded-full flex items-center justify-center" style={{ color: "#FFFFFF" }}>
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Slide */}
      <div
        className="relative flex-1 min-h-0 overflow-y-auto px-6 pb-6"
        onPointerDown={finished ? undefined : onPointerDown}
        onPointerUp={finished ? undefined : onPointerUp}
        onPointerCancel={finished ? undefined : onPointerCancel}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div key={index} className="min-h-full flex flex-col justify-center py-4 fyp-slide-in" aria-live="polite">
          {finished ? (
            <FinishedScreen
              correct={correct}
              quizCount={quizCount}
              onReplay={() => {
                setAnswers({})
                go(0)
              }}
              onNext={onNext}
              onClose={onClose}
            />
          ) : (
            slide && (
              <SlideView
                slide={slide}
                answer={answers[index]}
                onAnswer={(choice) => setAnswers((a) => ({ ...a, [index]: choice }))}
              />
            )
          )}
        </div>
      </div>

      {!finished && (
        <p className="text-center pb-3" style={{ fontFamily: font, fontSize: "12px", color: "#999999" }}>
          {paused ? "Dijeda · lepas untuk lanjut" : waitingForAnswer ? "Pilih jawaban untuk lanjut" : "Ketuk kanan untuk lanjut · tahan untuk jeda"}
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

function SlideView({ slide, answer, onAnswer }: { slide: LessonSlide; answer?: number; onAnswer: (i: number) => void }) {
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

    case "quiz": {
      const answered = answer !== undefined
      return (
        <>
          <p style={{ fontFamily: font, fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", color: "#FFD60A" }}>KUIS CEPAT</p>
          <h2 className="mt-2" style={{ fontFamily: font, fontWeight: 800, fontSize: "22px", lineHeight: 1.3, color: "#FFFFFF" }}>
            {slide.question}
          </h2>
          <div className="mt-5 flex flex-col gap-2.5">
            {slide.options.map((option, i) => {
              const isAnswer = i === slide.answer
              const isChosen = i === answer
              const state = !answered ? "idle" : isAnswer ? "right" : isChosen ? "wrong" : "muted"
              return (
                <button
                  key={i}
                  // Stop the tap from also counting as "next slide".
                  onPointerDown={(e) => e.stopPropagation()}
                  onPointerUp={(e) => e.stopPropagation()}
                  onClick={() => !answered && onAnswer(i)}
                  disabled={answered}
                  className="w-full text-left px-4 rounded-xl flex items-center gap-3 transition-colors"
                  style={{
                    minHeight: "52px",
                    fontFamily: /[()"=.]/.test(option) ? mono : font,
                    fontSize: "15px",
                    fontWeight: 600,
                    color: state === "muted" ? "#999999" : "#FFFFFF",
                    background: state === "right" ? "rgba(34,197,94,0.18)" : state === "wrong" ? "rgba(239,68,68,0.18)" : "#181818",
                    border: `1px solid ${state === "right" ? "#22C55E" : state === "wrong" ? "#EF4444" : "#333333"}`,
                  }}
                >
                  <span className="flex-1">{option}</span>
                  {state === "right" && <Check className="w-5 h-5 shrink-0" color="#22C55E" />}
                  {state === "wrong" && <X className="w-5 h-5 shrink-0" color="#EF4444" />}
                </button>
              )
            })}
          </div>
          {answered && (
            <p className="mt-4" role="status" style={{ fontFamily: font, fontSize: "15px", lineHeight: 1.5, color: "#E5E5E5" }}>
              <strong style={{ color: answer === slide.answer ? "#22C55E" : "#FF8C42" }}>
                {answer === slide.answer ? "Benar! " : "Belum tepat. "}
              </strong>
              {slide.explain}
            </p>
          )}
        </>
      )
    }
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

function FinishedScreen({
  correct,
  quizCount,
  onReplay,
  onNext,
  onClose,
}: {
  correct: number
  quizCount: number
  onReplay: () => void
  onNext?: () => void
  onClose: () => void
}) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "#FF4D1C" }}>
        <Check className="w-8 h-8" color="#FFFFFF" strokeWidth={3} />
      </div>
      <h2 className="mt-5" style={{ fontFamily: font, fontWeight: 800, fontSize: "28px", color: "#FFFFFF" }}>
        Lesson selesai
      </h2>
      {quizCount > 0 && (
        <p className="mt-2" style={{ fontFamily: font, fontSize: "16px", color: "#DDDDDD" }}>
          Kuis: {correct}/{quizCount} benar
        </p>
      )}
      <div className="mt-8 w-full flex flex-col gap-3">
        {onNext && (
          <button
            onClick={onNext}
            className="w-full rounded-xl flex items-center justify-center gap-2"
            style={{ minHeight: "52px", fontFamily: font, fontSize: "16px", fontWeight: 700, background: "#FF4D1C", color: "#FFFFFF" }}
          >
            Konten berikutnya <ChevronRight className="w-5 h-5" />
          </button>
        )}
        <button
          onClick={onReplay}
          className="w-full rounded-xl flex items-center justify-center gap-2"
          style={{ minHeight: "52px", fontFamily: font, fontSize: "16px", fontWeight: 600, background: "#1C1C1C", color: "#FFFFFF", border: "1px solid #333333" }}
        >
          <RotateCcw className="w-4 h-4" /> Ulangi
        </button>
        <button onClick={onClose} className="w-full" style={{ minHeight: "44px", fontFamily: font, fontSize: "15px", fontWeight: 600, color: "#BBBBBB" }}>
          Kembali ke Feed
        </button>
      </div>
    </div>
  )
}
