"use client"

import { useEffect, useId, useRef, useState } from "react"
import { BarChart3, Palette, Megaphone, Users, Loader2, ArrowLeft, Check } from "lucide-react"
import BrandLogo from "@/components/brand-logo"
import LearnerOptions from "@/components/learner-options"
import {
  EMPTY_PREFS,
  GOAL_OPTIONS,
  LEVEL_OPTIONS,
  type LearnerGoal,
  type LearnerLevel,
  type LearnerPrefs,
  type PartialLearnerPrefs,
} from "@/lib/learner"
import { onboardingSteps, stepAnswered, type OnboardingStep } from "@/lib/onboarding"

const font = "'Cabinet Grotesk', sans-serif"

export type OnboardingResult = { ok: true } | { ok: false; error: string }

interface OnboardingScreenProps {
  /** Saves everything at once; the app moves on only after it resolves ok. */
  onComplete: (career: string, prefs: LearnerPrefs) => Promise<OnboardingResult>
  /** Track already chosen (existing account): the career step is skipped. */
  initialCareer?: string | null
  /** Answers already stored; only the missing questions are asked. */
  known?: PartialLearnerPrefs
  /** "Nanti saja" for existing accounts; nothing is saved. */
  onSkip?: () => void
}

export const CAREERS = [
  { id: "data-analyst", name: "Data Analyst", subtitle: "Analisis data & insight", icon: BarChart3, accentColor: "#FF4D1C" },
  { id: "ui-ux-designer", name: "UI/UX Designer", subtitle: "Desain produk digital", icon: Palette, accentColor: "#FF8C42" },
  { id: "digital-marketing", name: "Digital Marketing", subtitle: "Strategi pemasaran online", icon: Megaphone, accentColor: "#FFD60A" },
  { id: "product-manager", name: "Product Manager", subtitle: "Manajemen produk", icon: Users, accentColor: "#FF4D1C" },
]

const titleStyle = { fontFamily: font, fontWeight: 800, fontSize: "22px", lineHeight: 1.25, color: "#FAFAFA", letterSpacing: "-0.02em" }
const subtitleStyle = { fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#AAAAAA" }

/**
 * Onboarding in up to three quick questions: career track, level, goal.
 * Answers stay in memory (Back keeps them) and are saved together on
 * "Mulai Belajar"; nothing is stored before that.
 */
export default function OnboardingScreen({ onComplete, initialCareer, known = EMPTY_PREFS, onSkip }: OnboardingScreenProps) {
  // Fixed on mount, so the flow doesn't reshuffle when saved data arrives mid-way.
  const [steps] = useState<OnboardingStep[]>(() => onboardingSteps(initialCareer, known))
  const [index, setIndex] = useState(0)
  const [career, setCareer] = useState<string | null>(initialCareer ?? null)
  const [level, setLevel] = useState<LearnerLevel | null>(known.level)
  const [goal, setGoal] = useState<LearnerGoal | null>(known.goal)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const savingRef = useRef(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)
  const headingId = useId()
  const careerName = useId().replace(/:/g, "")

  const step = steps[index]
  const isLast = index === steps.length - 1
  const canContinue = step ? stepAnswered(step, { career, level, goal }) : false
  const trackName = CAREERS.find((c) => c.id === career)?.name ?? "jalur ini"
  const existingAccount = Boolean(initialCareer)

  // Move focus to the new question after Lanjut / Kembali (not on first load).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    headingRef.current?.focus()
  }, [index])

  const finish = async () => {
    if (!career || !level || !goal || savingRef.current) return
    savingRef.current = true
    setSaving(true)
    setError(null)
    try {
      const result = await onComplete(career, { level, goal })
      if (!result.ok) setError(result.error)
    } catch {
      setError("Gagal menyimpan. Cek koneksi kamu.")
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  const next = () => {
    if (!canContinue || saving) return
    if (isLast) finish()
    else {
      setError(null)
      setIndex(index + 1)
    }
  }

  if (!step) return null

  return (
    <div className="min-h-screen flex flex-col px-5 pt-10 pb-8 safe-area-inset-top safe-area-inset-bottom" style={{ background: "#0A0A0A" }}>
      {/* Same logo on every step, so the flow feels like one screen */}
      <div className="text-center mb-5 -mt-2">
        <h1 className="flex justify-center">
          <BrandLogo height={56} />
        </h1>
      </div>

      {/* Back + progress over the remaining questions */}
      <div className="flex items-center gap-3 mb-5">
        {index > 0 ? (
          <button
            onClick={() => setIndex(index - 1)}
            disabled={saving}
            aria-label="Kembali"
            className="w-10 h-10 -ml-2 flex items-center justify-center flex-shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
          >
            <ArrowLeft className="w-5 h-5" color="#FAFAFA" />
          </button>
        ) : (
          <span className="w-8 flex-shrink-0" />
        )}
        <div className="flex-1 flex gap-1.5" aria-hidden>
          {steps.map((s, i) => (
            <span key={s} className="flex-1 h-1 rounded-full" style={{ background: i <= index ? "#FF4D1C" : "#2A2A2A" }} />
          ))}
        </div>
        <span style={{ fontFamily: font, fontSize: "12px", fontWeight: 600, color: "#999999" }}>
          <span aria-hidden>
            {index + 1}/{steps.length}
          </span>
          <span className="sr-only">
            Langkah {index + 1} dari {steps.length}
          </span>
        </span>
      </div>

      <div className="flex-1">
        {existingAccount && index === 0 && (
          <p className="mb-3" style={{ fontFamily: font, fontSize: "13px", fontWeight: 600, color: "#FF8C42" }}>
            Baru: pengalaman belajarmu sekarang bisa disesuaikan
          </p>
        )}

        {step === "career" && (
          <>
            <h2 id={headingId} ref={headingRef} tabIndex={-1} className="mb-4 outline-none" style={{ ...titleStyle, fontSize: "18px", fontWeight: 700 }}>
              Pilih jalur kariermu
            </h2>
            <div role="radiogroup" aria-labelledby={headingId} className="grid grid-cols-2 gap-3">
              {CAREERS.map((c) => {
                const Icon = c.icon
                const selected = career === c.id
                return (
                  <label key={c.id} className="relative block cursor-pointer">
                    <input
                      type="radio"
                      name={`career${careerName}`}
                      value={c.id}
                      checked={selected}
                      onChange={() => setCareer(c.id)}
                      className="peer sr-only"
                    />
                    <span
                      className="relative block h-full p-4 rounded-xl text-left transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#FFD60A]"
                      style={{
                        background: selected ? `${c.accentColor}14` : "#1C1C1C",
                        border: `1px solid ${selected ? c.accentColor : "#2A2A2A"}`,
                        boxShadow: selected ? `inset 0 0 0 1px ${c.accentColor}` : "none",
                      }}
                    >
                      <span
                        aria-hidden
                        className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ background: selected ? c.accentColor : "transparent", border: `1.5px solid ${selected ? c.accentColor : "#555555"}` }}
                      >
                        {selected && <Check className="w-3 h-3" color="#0A0A0A" strokeWidth={3} />}
                      </span>
                      <span className="w-10 h-10 rounded-lg flex items-center justify-center mb-3" style={{ background: `${c.accentColor}15` }}>
                        <Icon className="h-5 w-5" style={{ color: c.accentColor }} aria-hidden />
                      </span>
                      <span className="block text-sm" style={{ fontFamily: font, fontWeight: 700, color: "#FAFAFA" }}>
                        {c.name}
                      </span>
                      <span className="block text-xs mt-0.5" style={{ fontFamily: font, color: "#999999" }}>
                        {c.subtitle}
                      </span>
                    </span>
                  </label>
                )
              })}
            </div>
          </>
        )}

        {step === "level" && (
          <>
            <h2 id={headingId} ref={headingRef} tabIndex={-1} className="outline-none" style={titleStyle}>
              Seberapa jauh kamu sudah belajar {trackName}?
            </h2>
            <p className="mt-2 mb-6" style={subtitleStyle}>
              Feed kamu akan menyesuaikan pengalaman belajarmu, supaya materinya tidak terlalu mudah atau terlalu sulit.
            </p>
            <LearnerOptions name="level" labelledBy={headingId} options={LEVEL_OPTIONS} value={level} onChange={setLevel} />
          </>
        )}

        {step === "goal" && (
          <>
            <h2 id={headingId} ref={headingRef} tabIndex={-1} className="outline-none" style={titleStyle}>
              Apa tujuan utama kamu?
            </h2>
            <p className="mt-2 mb-6" style={subtitleStyle}>
              Biar pengalaman belajar dan rekomendasi peluang karier lebih sesuai dengan langkahmu berikutnya.
            </p>
            <LearnerOptions name="goal" labelledBy={headingId} options={GOAL_OPTIONS} value={goal} onChange={setGoal} />
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-center" style={{ fontFamily: font, color: "#FF6B6B", fontSize: "14px" }}>
          {error}
        </p>
      )}
      <button
        onClick={next}
        disabled={!canContinue || saving}
        aria-busy={saving}
        className="w-full h-12 mt-6 flex items-center justify-center gap-2 transition-all disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD60A]"
        style={{ background: "#FF4D1C", borderRadius: "12px", fontFamily: font, fontWeight: 700, color: "#FFFFFF", fontSize: "16px" }}
      >
        {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden />}
        {isLast ? "Mulai Belajar" : "Lanjut"}
        {saving && <span className="sr-only">, menyimpan</span>}
      </button>
      {onSkip && (
        <button
          onClick={onSkip}
          disabled={saving}
          className="w-full h-11 mt-2 rounded-xl disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
          style={{ fontFamily: font, fontWeight: 600, fontSize: "15px", color: "#BBBBBB" }}
        >
          Nanti saja
        </button>
      )}
    </div>
  )
}
