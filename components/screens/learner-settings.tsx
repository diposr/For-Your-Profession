"use client"

import { useState } from "react"
import { ArrowLeft, Loader2 } from "lucide-react"
import LearnerOptions from "@/components/learner-options"
import { GOAL_OPTIONS, LEVEL_OPTIONS, type LearnerGoal, type LearnerLevel, type LearnerPrefs } from "@/lib/learner"
import type { SaveResult } from "@/hooks/use-learner-prefs"

const font = "'Cabinet Grotesk', sans-serif"

/** Change the level and goal picked in onboarding (Profile → Level & Tujuan). */
export default function LearnerSettingsScreen({
  prefs,
  onSave,
  onBack,
}: {
  prefs: LearnerPrefs | null
  /** Missing in demo mode, where the choice comes from the URL. */
  onSave?: (prefs: LearnerPrefs) => Promise<SaveResult>
  onBack: () => void
}) {
  const [level, setLevel] = useState<LearnerLevel | null>(prefs?.level ?? null)
  const [goal, setGoal] = useState<LearnerGoal | null>(prefs?.goal ?? null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const changed = level !== prefs?.level || goal !== prefs?.goal

  const save = async () => {
    if (!onSave || !level || !goal || saving) return
    setSaving(true)
    setError(null)
    const result = await onSave({ level, goal })
    setSaving(false)
    if (result.ok) onBack()
    else setError(result.error)
  }

  return (
    <div className="h-full flex flex-col p-5 overflow-y-auto *:shrink-0" style={{ background: "#0A0A0A" }}>
      <div className="flex items-center gap-3 mb-2 pt-2">
        <button onClick={onBack} aria-label="Kembali ke profil" className="w-10 h-10 -ml-2 flex items-center justify-center">
          <ArrowLeft className="w-5 h-5" color="#FAFAFA" />
        </button>
        <h1 style={{ fontFamily: font, fontWeight: 800, fontSize: "24px", color: "#FAFAFA", letterSpacing: "-0.02em" }}>
          Level & Tujuan
        </h1>
      </div>
      <p className="mb-6" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#BBBBBB" }}>
        Feed-mu disusun mulai dari level ini. Ganti kapan aja kalau udah naik level.
      </p>

      <h2 className="mb-3" style={{ fontFamily: font, fontWeight: 700, fontSize: "12px", letterSpacing: "0.08em", color: "#999999" }}>
        LEVEL
      </h2>
      <LearnerOptions label="Level belajar" options={LEVEL_OPTIONS} value={level} onChange={setLevel} />

      <h2 className="mt-6 mb-3" style={{ fontFamily: font, fontWeight: 700, fontSize: "12px", letterSpacing: "0.08em", color: "#999999" }}>
        TUJUAN
      </h2>
      <LearnerOptions label="Tujuan" options={GOAL_OPTIONS} value={goal} onChange={setGoal} />

      {error && (
        <p role="alert" className="mt-4 text-center" style={{ fontFamily: font, color: "#FF6B6B", fontSize: "13px" }}>
          {error}
        </p>
      )}
      {onSave ? (
        <button
          onClick={save}
          disabled={!changed || !level || !goal || saving}
          className="w-full h-12 mt-6 flex items-center justify-center gap-2 disabled:opacity-50"
          style={{ background: "#FF4D1C", borderRadius: "12px", fontFamily: font, fontWeight: 700, color: "#FFFFFF", fontSize: "16px" }}
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Simpan
        </button>
      ) : (
        <p className="mt-6 text-center" style={{ fontFamily: font, fontSize: "13px", color: "#999999" }}>
          Mode demo: pilihan diatur lewat link demo dan tidak disimpan.
        </p>
      )}
    </div>
  )
}
