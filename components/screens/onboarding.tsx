"use client"

import { useState } from "react"
import { BarChart3, Palette, Megaphone, Users, Loader2, ArrowLeft } from "lucide-react"
import BrandLogo from "@/components/brand-logo"
import LearnerOptions from "@/components/learner-options"
import { GOAL_OPTIONS, LEVEL_OPTIONS, type LearnerGoal, type LearnerLevel, type LearnerPrefs } from "@/lib/learner"

const font = "'Cabinet Grotesk', sans-serif"

interface OnboardingScreenProps {
  /** May return a promise; reject or return { ok: false } to show an error. */
  onComplete: (career: string, prefs: LearnerPrefs) => void | Promise<void | { ok: boolean; error?: string }>
  /** Track already chosen (returning user): start at the level question. */
  initialCareer?: string | null
}

const careers = [
  {
    id: "data-analyst",
    name: "Data Analyst",
    subtitle: "Analisis data & insight",
    icon: BarChart3,
    accentColor: "#FF4D1C",
  },
  {
    id: "ui-ux-designer",
    name: "UI/UX Designer",
    subtitle: "Desain produk digital",
    icon: Palette,
    accentColor: "#FF8C42",
  },
  {
    id: "digital-marketing",
    name: "Digital Marketing",
    subtitle: "Strategi pemasaran online",
    icon: Megaphone,
    accentColor: "#FFD60A",
  },
  {
    id: "product-manager",
    name: "Product Manager",
    subtitle: "Manajemen produk",
    icon: Users,
    accentColor: "#FF4D1C",
  },
]

type Step = "career" | "level" | "goal"

/**
 * Onboarding in up to three quick taps: career track, current level, goal.
 * The level decides where the Feed starts; the goal pre-sets the Job Portal.
 */
export default function OnboardingScreen({ onComplete, initialCareer }: OnboardingScreenProps) {
  const steps: Step[] = initialCareer ? ["level", "goal"] : ["career", "level", "goal"]
  const [step, setStep] = useState<Step>(steps[0])
  const [selectedCareer, setSelectedCareer] = useState<string | null>(initialCareer ?? null)
  const [level, setLevel] = useState<LearnerLevel | null>(null)
  const [goal, setGoal] = useState<LearnerGoal | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const index = steps.indexOf(step)
  const isLast = index === steps.length - 1
  const canContinue = step === "career" ? Boolean(selectedCareer) : step === "level" ? Boolean(level) : Boolean(goal)
  const trackName = careers.find((c) => c.id === selectedCareer)?.name ?? "jalur ini"

  const handleStart = async () => {
    if (!selectedCareer || !level || !goal || saving) return
    setSaving(true)
    setError(null)
    try {
      const result = await onComplete(selectedCareer, { level, goal })
      if (result && !result.ok) setError(result.error ?? "Gagal menyimpan. Coba lagi.")
    } catch {
      setError("Gagal menyimpan. Cek koneksi kamu.")
    } finally {
      setSaving(false)
    }
  }

  const next = () => {
    if (!canContinue) return
    if (isLast) handleStart()
    else setStep(steps[index + 1])
  }

  return (
    <div
      className="min-h-screen flex flex-col px-5 py-12 safe-area-inset-top safe-area-inset-bottom"
      style={{ background: '#0A0A0A' }}
    >
      {step === "career" ? (
        /* Header */
        <div className="text-center mb-10">
          <h1 className="flex justify-center">
            <BrandLogo height={64} />
          </h1>
          <p className="mt-2" style={{ fontFamily: font, color: '#888888' }}>
            The Most Useful FYP
          </p>
        </div>
      ) : (
        /* Back + progress */
        <div className="flex items-center gap-3 mb-8 -mt-4">
          {index > 0 ? (
            <button
              onClick={() => setStep(steps[index - 1])}
              aria-label="Kembali"
              className="w-10 h-10 -ml-2 flex items-center justify-center flex-shrink-0"
            >
              <ArrowLeft className="w-5 h-5" color="#FAFAFA" />
            </button>
          ) : (
            <span className="w-8" />
          )}
          <div className="flex-1 flex gap-1.5" aria-hidden>
            {steps.map((s, i) => (
              <span key={s} className="flex-1 h-1 rounded-full" style={{ background: i <= index ? '#FF4D1C' : '#2A2A2A' }} />
            ))}
          </div>
          <span style={{ fontFamily: font, fontSize: '12px', fontWeight: 600, color: '#888888' }}>
            {index + 1}/{steps.length}
          </span>
        </div>
      )}

      <div className="flex-1">
        {step === "career" && (
          <>
            <h2
              className="mb-4"
              style={{ fontFamily: font, fontWeight: 700, fontSize: '18px', color: '#FAFAFA', letterSpacing: '-0.02em' }}
            >
              Pilih jalur karirmu
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {careers.map((career) => {
                const Icon = career.icon
                const isSelected = selectedCareer === career.id

                return (
                  <button
                    key={career.id}
                    onClick={() => setSelectedCareer(career.id)}
                    aria-pressed={isSelected}
                    className="p-4 rounded-xl text-left transition-all"
                    style={{
                      background: '#1C1C1C',
                      borderStyle: 'solid',
                      borderColor: '#2A2A2A',
                      borderTopWidth: '0.5px',
                      borderRightWidth: '0.5px',
                      borderBottomWidth: '0.5px',
                      borderLeftWidth: isSelected ? '3px' : '0.5px',
                      borderLeftColor: isSelected ? career.accentColor : '#2A2A2A',
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
                      style={{ background: `${career.accentColor}15` }}
                    >
                      <Icon className="h-5 w-5" style={{ color: career.accentColor }} />
                    </div>
                    <p className="text-sm" style={{ fontFamily: font, fontWeight: 700, color: '#FAFAFA' }}>
                      {career.name}
                    </p>
                    <p className="text-xs mt-0.5" style={{ fontFamily: font, color: '#888888' }}>
                      {career.subtitle}
                    </p>
                  </button>
                )
              })}
            </div>
          </>
        )}

        {step === "level" && (
          <>
            {initialCareer && (
              <p className="mb-3" style={{ fontFamily: font, fontSize: '13px', fontWeight: 600, color: '#FF8C42' }}>
                Baru: Feed-mu sekarang menyesuaikan levelmu
              </p>
            )}
            <h2 style={{ fontFamily: font, fontWeight: 800, fontSize: '22px', lineHeight: 1.25, color: '#FAFAFA', letterSpacing: '-0.02em' }}>
              Seberapa jauh kamu udah belajar {trackName}?
            </h2>
            <p className="mt-2 mb-6" style={{ fontFamily: font, fontSize: '14px', lineHeight: 1.5, color: '#AAAAAA' }}>
              Feed-mu bakal mulai dari materi yang pas, nggak kegampangan dan nggak kesusahan.
            </p>
            <LearnerOptions label="Level belajar" options={LEVEL_OPTIONS} value={level} onChange={setLevel} />
          </>
        )}

        {step === "goal" && (
          <>
            <h2 style={{ fontFamily: font, fontWeight: 800, fontSize: '22px', lineHeight: 1.25, color: '#FAFAFA', letterSpacing: '-0.02em' }}>
              Apa tujuan utamamu?
            </h2>
            <p className="mt-2 mb-6" style={{ fontFamily: font, fontSize: '14px', lineHeight: 1.5, color: '#AAAAAA' }}>
              Biar lowongan di Job Portal sesuai sama langkahmu berikutnya.
            </p>
            <LearnerOptions label="Tujuan" options={GOAL_OPTIONS} value={goal} onChange={setGoal} />
          </>
        )}
      </div>

      {/* CTA Button */}
      {error && (
        <p role="alert" className="mt-4 mb-3 text-center" style={{ fontFamily: font, color: '#FF6B6B', fontSize: '13px' }}>
          {error}
        </p>
      )}
      <button
        onClick={next}
        disabled={!canContinue || saving}
        className="w-full h-12 mt-6 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        style={{
          background: '#FF4D1C',
          borderRadius: '12px',
          fontFamily: font,
          fontWeight: 700,
          color: '#FFFFFF',
          fontSize: '16px'
        }}
      >
        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
        {isLast ? "Mulai Belajar" : "Lanjut"}
      </button>
    </div>
  )
}
