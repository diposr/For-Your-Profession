"use client"

import { useId, useRef, useState } from "react"
import { ArrowLeft, Loader2 } from "lucide-react"
import LearnerOptions from "@/components/learner-options"
import {
  GOAL_OPTIONS,
  LEVEL_OPTIONS,
  goalLabel,
  levelLabel,
  type LearnerGoal,
  type LearnerLevel,
  type LearnerPrefs,
  type PartialLearnerPrefs,
} from "@/lib/learner"
import type { SaveResult } from "@/hooks/use-learner-prefs"

const font = "'Cabinet Grotesk', sans-serif"

/**
 * Profile → Level & Tujuan. Level and goal change independently; Simpan is
 * enabled only when something changed. The career track is not touched.
 */
export default function LearnerSettingsScreen({
  prefs,
  onSave,
  onBack,
  isDemo = false,
}: {
  prefs: PartialLearnerPrefs
  /** Resolves ok only after the change is stored (demo: applied in memory). */
  onSave: (prefs: LearnerPrefs) => Promise<SaveResult>
  onBack: () => void
  isDemo?: boolean
}) {
  const [level, setLevel] = useState<LearnerLevel | null>(prefs.level)
  const [goal, setGoal] = useState<LearnerGoal | null>(prefs.goal)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const savingRef = useRef(false)
  const levelHeading = useId()
  const goalHeading = useId()
  const changed = level !== prefs.level || goal !== prefs.goal

  const save = async () => {
    if (!level || !goal || !changed || savingRef.current) return
    savingRef.current = true
    setSaving(true)
    setError(null)
    try {
      const result = await onSave({ level, goal })
      if (result.ok) onBack()
      else setError(result.error)
    } catch {
      setError("Gagal menyimpan. Cek koneksi kamu.")
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  const current = [prefs.level && levelLabel(prefs.level), prefs.goal && goalLabel(prefs.goal)].filter(Boolean).join(" · ")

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
      <p className="mb-1" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#BBBBBB" }}>
        Feed, Quest, dan Job Portal menyesuaikan pilihan ini. Jalur kariermu tidak berubah.
      </p>
      <p className="mb-6" style={{ fontFamily: font, fontSize: "13px", color: "#AAAAAA" }}>
        Sekarang: <span style={{ color: "#FAFAFA", fontWeight: 700 }}>{current || "belum diatur"}</span>
      </p>

      <h2 id={levelHeading} className="mb-3" style={{ fontFamily: font, fontWeight: 700, fontSize: "12px", letterSpacing: "0.08em", color: "#999999" }}>
        LEVEL
      </h2>
      <LearnerOptions name="settings-level" labelledBy={levelHeading} options={LEVEL_OPTIONS} value={level} onChange={setLevel} />

      <h2 id={goalHeading} className="mt-6 mb-3" style={{ fontFamily: font, fontWeight: 700, fontSize: "12px", letterSpacing: "0.08em", color: "#999999" }}>
        TUJUAN
      </h2>
      <LearnerOptions name="settings-goal" labelledBy={goalHeading} options={GOAL_OPTIONS} value={goal} onChange={setGoal} />

      {error && (
        <p role="alert" className="mt-4 text-center" style={{ fontFamily: font, color: "#FF6B6B", fontSize: "14px" }}>
          {error}
        </p>
      )}
      <button
        onClick={save}
        disabled={!changed || !level || !goal || saving}
        aria-busy={saving}
        className="w-full h-12 mt-6 flex items-center justify-center gap-2 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD60A]"
        style={{ background: "#FF4D1C", borderRadius: "12px", fontFamily: font, fontWeight: 700, color: "#FFFFFF", fontSize: "16px" }}
      >
        {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden />}
        Simpan
        {saving && <span className="sr-only">, menyimpan</span>}
      </button>
      {isDemo && (
        <p className="mt-3 text-center" style={{ fontFamily: font, fontSize: "13px", color: "#AAAAAA" }}>
          Mode demo: perubahan hanya berlaku di sesi ini dan tidak disimpan.
        </p>
      )}
    </div>
  )
}
