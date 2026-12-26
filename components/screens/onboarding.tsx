"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import { Loader2, ArrowLeft } from "lucide-react"
import LearnerOptions from "@/components/learner-options"
import JobGoalForm, { TRACK_CHOICES } from "@/components/job-goal-form"
import SkillMap from "@/components/skill-map"
import { getJobAnalyzer } from "@/lib/ai/job-analyzer"
import { requiredCompetencies, type JobDescriptionAnalysis } from "@/lib/competencies"
import { EMPTY_DRAFT, goalFromDraft, resolveDraft, type JobDraft, type JobGoal } from "@/lib/job-goal"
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
import { READINESS_DISCLAIMER } from "@/lib/skill-progress"
import { defaultRoleForTrack } from "@/lib/roles"
import { useBackLayer } from "@/hooks/use-back-layer"

const font = "'Cabinet Grotesk', sans-serif"

export type OnboardingResult = { ok: true } | { ok: false; error: string }

export interface OnboardingAnswers {
  career: string
  prefs: LearnerPrefs
  /** null when the job step was not asked (the account already has a target job). */
  goal: JobGoal | null
}

interface OnboardingScreenProps {
  /** Saves everything at once; the app moves on only after it resolves ok. */
  onComplete: (answers: OnboardingAnswers) => Promise<OnboardingResult>
  /** Track already chosen (existing account). */
  initialCareer?: string | null
  /** Target job already saved: the job step is skipped. */
  existingGoal?: JobGoal | null
  /** Answers already stored; only the missing questions are asked. */
  known?: PartialLearnerPrefs
  /** "Nanti saja" for existing accounts; nothing is saved. */
  onSkip?: () => void
}

const titleStyle = { fontFamily: font, fontWeight: 800, fontSize: "22px", lineHeight: 1.25, color: "#FAFAFA", letterSpacing: "-0.02em" }
const subtitleStyle = { fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#AAAAAA" }

/**
 * Job-first onboarding: target job (with optional job description and
 * preferences) → level → goal → skill map. Answers stay in memory (Back keeps
 * them) and are saved together on "Mulai Belajar"; nothing is stored before.
 */
export default function OnboardingScreen({ onComplete, initialCareer, existingGoal = null, known = EMPTY_PREFS, onSkip }: OnboardingScreenProps) {
  // Fixed on mount, so the flow doesn't reshuffle when saved data arrives mid-way.
  const [steps] = useState<OnboardingStep[]>(() => onboardingSteps({ hasJobGoal: Boolean(existingGoal), known }))
  const [index, setIndex] = useState(0)
  const [draft, setDraft] = useState<JobDraft>(() =>
    initialCareer && !existingGoal ? { ...EMPTY_DRAFT, title: defaultRoleForTrack(initialCareer).title } : EMPTY_DRAFT
  )
  const [analysis, setAnalysis] = useState<JobDescriptionAnalysis | null>(null)
  const [level, setLevel] = useState<LearnerLevel | null>(known.level)
  const [goal, setGoal] = useState<LearnerGoal | null>(known.goal)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const savingRef = useRef(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)
  const headingId = useId()

  const step = steps[index]
  const isLast = index === steps.length - 1
  const resolution = resolveDraft(draft)
  const jobReady = Boolean(resolution.role && resolution.track)
  const canContinue = step ? stepAnswered(step, { job: jobReady, level, goal }) : false
  const track = existingGoal?.track ?? resolution.track ?? initialCareer ?? null
  const trackName = TRACK_CHOICES.find((t) => t.id === track)?.name ?? "jalur ini"
  const existingAccount = Boolean(initialCareer)
  const required = useMemo(
    () => (track ? requiredCompetencies(track, analysis?.competencies.map((c) => c.id) ?? []) : []),
    [track, analysis]
  )

  // The phone's Back goes one question back (the first question's Back leaves the setup, see page.tsx).
  useBackLayer(index > 0 && !saving, () => setIndex((i) => Math.max(0, i - 1)))

  // Move focus to the new question after Lanjut / Kembali (not on first load).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    headingRef.current?.focus()
  }, [index])

  const finish = async () => {
    if (!level || !goal || savingRef.current) return
    const jobGoal = existingGoal ? null : goalFromDraft(draft, analysis?.competencies.map((c) => c.id) ?? [])
    const career = existingGoal?.track ?? jobGoal?.track ?? initialCareer
    if (!career || (!existingGoal && !jobGoal)) return
    savingRef.current = true
    setSaving(true)
    setError(null)
    try {
      const result = await onComplete({ career, prefs: { level, goal }, goal: jobGoal })
      if (!result.ok) setError(result.error)
    } catch {
      setError("Gagal menyimpan. Cek koneksi kamu.")
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  const next = async () => {
    if (!canContinue || saving) return
    if (step === "job" && resolution.track) {
      // Rule-based analysis on the device (see lib/ai/job-analyzer.ts).
      setAnalysis(draft.jd.trim() ? await getJobAnalyzer().analyze(resolution.track, draft.jd) : null)
    }
    if (isLast) finish()
    else {
      setError(null)
      setIndex(index + 1)
    }
  }

  if (!step) return null

  return (
    <div className="min-h-dvh md:min-h-full flex flex-col px-5 pt-4 pb-8 safe-area-inset-top safe-area-inset-bottom" style={{ background: "#0A0A0A" }}>
      <h1 className="sr-only">Atur target belajar</h1>
      {/* Back + progress over the remaining questions. On the first question
          Back leaves the setup (nothing is saved), so there is always a way out. */}
      <div className="flex items-center gap-3 mb-6">
        {index > 0 || onSkip ? (
          <button
            onClick={() => (index > 0 ? setIndex(index - 1) : onSkip?.())}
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
            Baru: FYP sekarang menyusun belajarmu dari pekerjaan yang kamu incar
          </p>
        )}

        {step === "job" && <JobGoalForm draft={draft} onChange={setDraft} headingRef={headingRef} />}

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

        {step === "map" && (
          <>
            <h2 ref={headingRef} tabIndex={-1} className="outline-none" style={titleStyle}>
              Peta skill {draft.title.trim() || trackName}
            </h2>
            <p className="mt-2 mb-5" style={subtitleStyle}>
              {analysis && analysis.competencies.length > 0
                ? `${analysis.competencies.length} skill ditemukan di lowongan yang kamu tempel. Feed-mu memprioritaskan skill itu.`
                : analysis
                  ? "Tidak ada skill dari peta FYP yang ditemukan di teks lowongan. Feed memakai peta standar posisi ini."
                  : "Skill yang biasanya diminta untuk posisi ini. Feed-mu disusun dari sini."}
            </p>
            <SkillMap required={required} evidence={analysis?.competencies} unmapped={analysis?.unmapped} />
            <p className="mt-5" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#999999" }}>
              {READINESS_DISCLAIMER}
            </p>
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
