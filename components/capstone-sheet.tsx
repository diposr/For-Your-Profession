"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { Loader2, X, CheckCircle2 } from "lucide-react"
import { getCapstone, getCareerContent } from "@/lib/content"
import { submitCapstone, type Submission, type SubmissionInput } from "@/app/actions/submissions"
import { clearDraft, loadDraft, saveDraft } from "@/lib/drafts"

const font = "'Cabinet Grotesk', sans-serif"

const fieldStyle: React.CSSProperties = {
  fontFamily: font,
  background: "#1C1C1C",
  border: "1px solid #2A2A2A",
  borderRadius: "10px",
  color: "#FAFAFA",
  fontSize: "14px",
  padding: "10px 12px",
  width: "100%",
  outline: "none",
}

type FieldKey = keyof SubmissionInput
type Fields = Omit<SubmissionInput, "careerTrack">

interface CapstoneSheetProps {
  open: boolean
  careerTrack: string
  existing: Submission | null
  onClose: () => void
  onSaved: (submission: Submission) => void
}

function Label({ text, hint }: { text: string; hint?: string }) {
  return (
    <span className="flex items-baseline justify-between gap-2">
      <span style={{ fontFamily: font, fontSize: "12px", fontWeight: 600, color: "#BBBBBB" }}>{text}</span>
      {hint && <span style={{ fontFamily: font, fontSize: "12px", color: "#999999" }}>{hint}</span>}
    </span>
  )
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <span style={{ fontFamily: font, fontSize: "12px", color: "#FF6B6B" }}>{message}</span>
}

export default function CapstoneSheet({ open, careerTrack, existing, onClose, onSaved }: CapstoneSheetProps) {
  const capstone = getCapstone(careerTrack)
  const trackSkills = getCareerContent(careerTrack).topSkills

  const initial = (): Fields => ({
    title: existing?.title ?? capstone?.title ?? "",
    problem: existing?.problem ?? "",
    approach: existing?.approach ?? "",
    outcome: existing?.outcome ?? "",
    evidenceUrl: existing?.evidenceUrl ?? "",
    skills: existing?.skills ?? [],
  })

  const [fields, setFields] = useState<Fields>(initial)
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [hasDraft, setHasDraft] = useState(false)
  // Only user edits are saved as drafts, never the values loaded on open.
  const dirty = useRef(false)

  // Reset the form each time the sheet opens; restore an unsent draft for new work.
  useEffect(() => {
    if (open) {
      dirty.current = false
      const draft = existing ? null : loadDraft<Fields>(careerTrack)
      setFields({ ...initial(), ...(draft ?? {}) })
      setHasDraft(Boolean(draft))
      setErrors({})
      setFormError(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, existing?.id])

  useEffect(() => {
    if (open && !existing && dirty.current) {
      saveDraft(careerTrack, fields)
      setHasDraft(true)
    }
  }, [open, existing, careerTrack, fields])

  // Close on Escape.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !saving && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, saving, onClose])

  if (!open || !capstone) return null

  const update = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    dirty.current = true
    setFields((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const toggleSkill = (skill: string) => {
    // Functional update: quick successive taps must not overwrite each other.
    dirty.current = true
    setFields((f) => {
      const current = f.skills ?? []
      return {
        ...f,
        skills: current.includes(skill) ? current.filter((s) => s !== skill) : [...current, skill],
      }
    })
    setErrors((e) => ({ ...e, skills: undefined }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFormError(null)
    try {
      const result = await submitCapstone({ ...fields, careerTrack })
      if (result.ok) {
        clearDraft(careerTrack)
        setHasDraft(false)
        onSaved(result.submission)
      } else {
        setErrors(result.fieldErrors ?? {})
        setFormError(result.error)
      }
    } catch {
      setFormError("Tidak bisa terhubung ke server. Cek koneksi kamu.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.7)" }}
      onClick={() => !saving && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="capstone-title"
        className="w-full flex flex-col"
        style={{
          maxWidth: "390px",
          maxHeight: "92vh",
          background: "#0F0F0F",
          border: "1px solid #2A2A2A",
          borderRadius: "20px 20px 0 0",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 p-5 pb-3" style={{ borderBottom: "1px solid #1C1C1C" }}>
          <div>
            <p style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#FF4D1C" }}>
              {existing ? "EDIT KARYA CAPSTONE" : "KIRIM KARYA CAPSTONE"}
            </p>
            <h2 id="capstone-title" style={{ fontFamily: font, fontSize: "18px", fontWeight: 700, color: "#FAFAFA", marginTop: "2px" }}>
              {capstone.title}
            </h2>
          </div>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Tutup" className="p-1 shrink-0">
            <X className="w-5 h-5" color="#888888" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 p-5 overflow-y-auto">
          <p style={{ fontFamily: font, fontSize: "12px", color: "#888888", lineHeight: 1.5 }}>
            Ceritakan apa yang kamu kerjakan. Entri ini akan menjadi bagian Skill Portfolio kamu dan{" "}
            <span style={{ color: "#FAFAFA" }}>tetap privat</span> sampai kamu memilih untuk mempublikasikannya.
          </p>
          {!existing && hasDraft && (
            <p style={{ fontFamily: font, fontSize: "12px", color: "#FFD60A" }}>
              Draf tersimpan otomatis di perangkat ini.
            </p>
          )}

          <label className="flex flex-col gap-1.5">
            <Label text="Judul proyek" hint={`${(fields.title ?? "").length}/120`} />
            <input
              value={fields.title}
              onChange={(e) => update("title", e.target.value)}
              maxLength={120}
              style={fieldStyle}
            />
            <FieldError message={errors.title} />
          </label>

          <label className="flex flex-col gap-1.5">
            <Label text="Masalah yang diselesaikan" hint={`${(fields.problem ?? "").length}/1000`} />
            <textarea
              value={fields.problem}
              onChange={(e) => update("problem", e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="Pertanyaan bisnis / kebutuhan pengguna apa yang kamu jawab?"
              style={{ ...fieldStyle, resize: "vertical" }}
            />
            <FieldError message={errors.problem} />
          </label>

          <label className="flex flex-col gap-1.5">
            <Label text="Pendekatan" hint={`${(fields.approach ?? "").length}/2000`} />
            <textarea
              value={fields.approach}
              onChange={(e) => update("approach", e.target.value)}
              maxLength={2000}
              rows={3}
              placeholder="Langkah, tools, dan keputusan penting yang kamu ambil"
              style={{ ...fieldStyle, resize: "vertical" }}
            />
            <FieldError message={errors.approach} />
          </label>

          <label className="flex flex-col gap-1.5">
            <Label text="Hasil & insight" hint={`${(fields.outcome ?? "").length}/1000`} />
            <textarea
              value={fields.outcome}
              onChange={(e) => update("outcome", e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="Apa yang kamu temukan atau hasilkan?"
              style={{ ...fieldStyle, resize: "vertical" }}
            />
            <FieldError message={errors.outcome} />
          </label>

          <label className="flex flex-col gap-1.5">
            <Label text="Link bukti karya" />
            <input
              type="url"
              inputMode="url"
              value={fields.evidenceUrl}
              onChange={(e) => update("evidenceUrl", e.target.value)}
              maxLength={500}
              placeholder="https://"
              style={fieldStyle}
            />
            <span style={{ fontFamily: font, fontSize: "12px", color: "#999999" }}>{capstone.evidenceHint}</span>
            <FieldError message={errors.evidenceUrl} />
          </label>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5">
              <Label text="Skill yang dipakai" />
            </legend>
            <div className="flex flex-wrap gap-2">
              {trackSkills.map((skill) => {
                const on = fields.skills?.includes(skill)
                return (
                  <button
                    key={skill}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleSkill(skill)}
                    className="px-3 py-1.5 rounded-full text-xs flex items-center gap-1"
                    style={{
                      fontFamily: font,
                      fontWeight: 600,
                      background: on ? "#FF4D1C" : "#1C1C1C",
                      color: on ? "#FFFFFF" : "#BBBBBB",
                      border: on ? "1px solid #FF4D1C" : "1px solid #2A2A2A",
                    }}
                  >
                    {on && <CheckCircle2 className="w-3 h-3" />}
                    {skill}
                  </button>
                )
              })}
            </div>
            <FieldError message={errors.skills} />
          </fieldset>

          {formError && (
            <p role="alert" style={{ fontFamily: font, color: "#FF6B6B", fontSize: "13px" }}>
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full h-12 flex items-center justify-center gap-2 disabled:opacity-60 shrink-0"
            style={{ background: "#FF4D1C", borderRadius: "12px", fontFamily: font, fontWeight: 700, color: "#FFFFFF", fontSize: "15px" }}
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {existing ? "Simpan Perubahan" : "Kirim Karya"}
          </button>
        </form>
      </div>
    </div>
  )
}
