"use client"

import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import ScreenHeader from "@/components/screen-header"
import JobGoalForm from "@/components/job-goal-form"
import { DEMO_PAUSE_EVENT } from "@/hooks/use-demo-mode"
import { getJobAnalyzer } from "@/lib/ai/job-analyzer"
import { draftFromGoal, goalFromDraft, resolveDraft, sameJobGoal, type JobDraft, type JobGoal } from "@/lib/job-goal"

const font = "'Cabinet Grotesk', sans-serif"

export type TargetSaveResult = { ok: true } | { ok: false; error: string }

/** Progres / Feed → change the target job, job description and job preferences. */
export default function TargetSettingsScreen({
  goal,
  derived,
  onSave,
  onBack,
  isDemo = false,
}: {
  goal: JobGoal
  /** The current goal was derived from the track (never set by the learner). */
  derived: boolean
  onSave: (next: JobGoal) => Promise<TargetSaveResult>
  onBack: () => void
  isDemo?: boolean
}) {
  const [draft, setDraft] = useState<JobDraft>(() => draftFromGoal(goal))
  const [keepJd, setKeepJd] = useState(goal.jdSkills.length > 0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const resolution = resolveDraft(draft)

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: true }))
    return () => {
      window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: false }))
    }
  }, [])

  const preview = goalFromDraft(draft, draft.jd.trim() ? [] : keepJd ? null : [], goal)
  const changed = derived || Boolean(draft.jd.trim()) || !sameJobGoal(preview, goal)

  const save = async () => {
    if (!resolution.track || saving) return
    setSaving(true)
    setError(null)
    try {
      const skills = draft.jd.trim() ? (await getJobAnalyzer().analyze(resolution.track, draft.jd)).competencies.map((c) => c.id) : keepJd ? null : []
      const next = goalFromDraft(draft, skills, goal)
      if (!next) {
        setError("Lengkapi posisi yang kamu incar.")
        return
      }
      const result = await onSave(next)
      if (!result.ok) setError(result.error)
    } catch {
      setError("Gagal menyimpan. Coba lagi.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="h-full flex flex-col" style={{ background: "#0A0A0A" }}>
      <ScreenHeader title="Target pekerjaan" onBack={onBack} />
      <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-6">
        {isDemo && (
          <p className="mb-3" style={{ fontFamily: font, fontSize: "13px", color: "#FF8C42" }}>
            Mode demo: perubahan hanya berlaku di sesi ini dan tidak disimpan.
          </p>
        )}
        <JobGoalForm
          draft={draft}
          onChange={setDraft}
          heading="Ubah target pekerjaan"
          previousJdSkills={keepJd ? goal.jdSkills.length : 0}
          onClearPreviousJd={() => setKeepJd(false)}
          preferencesOpen
        />
        {error && (
          <p role="alert" className="mt-4" style={{ fontFamily: font, color: "#FF6B6B", fontSize: "14px" }}>
            {error}
          </p>
        )}
        <button
          onClick={save}
          disabled={!resolution.track || saving || !changed}
          aria-busy={saving}
          className="w-full h-12 mt-6 flex items-center justify-center gap-2 rounded-xl disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD60A]"
          style={{ background: "#FF4D1C", fontFamily: font, fontWeight: 700, fontSize: "16px", color: "#FFFFFF" }}
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden />}
          Simpan target
        </button>
        <p className="mt-2 text-center" style={{ fontFamily: font, fontSize: "12px", color: "#888888" }}>
          Feed, peta skill, dan lowongan disusun ulang dari target baru.
        </p>
      </div>
    </div>
  )
}
