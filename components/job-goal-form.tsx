"use client"

import { useId, useState, type Ref } from "react"
import { Check, ChevronDown, Info } from "lucide-react"
import { JD_MAX_CHARS } from "@/lib/competencies"
import type { CareerTrackId } from "@/lib/content"
import {
  EMPLOYMENT_OPTIONS,
  LOCATION_OPTIONS,
  WORK_MODE_OPTIONS,
  resolveDraft,
  type EmploymentType,
  type JobDraft,
  type WorkMode,
} from "@/lib/job-goal"
import { JOB_TITLE_MAX, SUGGESTED_TITLES } from "@/lib/roles"

const font = "'Cabinet Grotesk', sans-serif"

export const TRACK_CHOICES: { id: CareerTrackId; name: string }[] = [
  { id: "data-analyst", name: "Data Analyst" },
  { id: "ui-ux-designer", name: "UI/UX Designer" },
  { id: "digital-marketing", name: "Digital Marketing" },
  { id: "product-manager", name: "Product Manager" },
]

const label = { fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#999999" } as const

function chip(active: boolean) {
  return {
    fontFamily: font,
    fontSize: "14px",
    fontWeight: 600,
    minHeight: "40px",
    padding: "0 14px",
    background: active ? "rgba(255,77,28,0.14)" : "#1C1C1C",
    color: active ? "#FFFFFF" : "#CCCCCC",
    border: `1px solid ${active ? "#FF4D1C" : "#333333"}`,
  } as const
}

const toggleIn = <T extends string>(list: readonly T[], value: T, order: readonly { id: T }[]) =>
  order.map((o) => o.id).filter((id) => (id === value ? !list.includes(value) : list.includes(id)))

/**
 * Target-job input: free text with suggestions, an optional pasted job
 * description, and optional job preferences. Shared by onboarding and
 * Progres → Ubah target.
 */
export default function JobGoalForm({
  draft,
  onChange,
  headingRef,
  heading = "Pekerjaan apa yang kamu incar?",
  previousJdSkills = 0,
  onClearPreviousJd,
  preferencesOpen = false,
}: {
  draft: JobDraft
  onChange: (next: JobDraft) => void
  headingRef?: Ref<HTMLHeadingElement>
  heading?: string
  /** Skills kept from an earlier pasted job description (edit mode). */
  previousJdSkills?: number
  onClearPreviousJd?: () => void
  preferencesOpen?: boolean
}) {
  const ids = useId()
  const inputId = `${ids}-title`
  const hintId = `${ids}-hint`
  const jdId = `${ids}-jd`
  const [showJd, setShowJd] = useState(draft.jd.length > 0)
  const [showPrefs, setShowPrefs] = useState(preferencesOpen)
  const resolution = resolveDraft(draft)
  const set = (patch: Partial<JobDraft>) => onChange({ ...draft, ...patch })

  return (
    <div>
      <h2 ref={headingRef} tabIndex={-1} className="outline-none" style={{ fontFamily: font, fontWeight: 800, fontSize: "22px", lineHeight: 1.25, color: "#FAFAFA", letterSpacing: "-0.02em" }}>
        {heading}
      </h2>
      <p className="mt-2 mb-4" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#AAAAAA" }}>
        FYP menyusun materi, latihan, dan lowongan berdasarkan pekerjaan ini.
      </p>

      <label htmlFor={inputId} className="block mb-2" style={label}>
        POSISI YANG DIINCAR
      </label>
      <input
        id={inputId}
        type="text"
        value={draft.title}
        maxLength={JOB_TITLE_MAX}
        onChange={(e) => set({ title: e.target.value, manualTrack: null })}
        placeholder="mis. Junior Data Analyst"
        autoComplete="off"
        aria-describedby={hintId}
        className="w-full h-12 px-4 rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
        style={{ background: "#1C1C1C", border: "1px solid #333333", color: "#FAFAFA", fontFamily: font, fontSize: "16px" }}
      />

      <div className="flex flex-wrap gap-2 mt-3" aria-label="Saran posisi">
        {SUGGESTED_TITLES.map((s) => {
          const active = draft.title.trim().toLowerCase() === s.title.toLowerCase()
          return (
            <button
              key={s.title}
              type="button"
              onClick={() => set({ title: s.title, manualTrack: null })}
              aria-pressed={active}
              className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD60A]"
              style={chip(active)}
            >
              {s.title}
            </button>
          )
        })}
      </div>

      <div id={hintId} aria-live="polite" className="mt-3 min-h-[20px]">
        {resolution.matched && resolution.role && (
          <p className="flex items-start gap-1.5" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.45, color: "#7BE0A0" }}>
            <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden />
            <span>
              Jalur belajar: {TRACK_CHOICES.find((t) => t.id === resolution.track)?.name}
              {resolution.role.note ? `. ${resolution.role.note}` : ""}
            </span>
          </p>
        )}
        {!resolution.matched && draft.manualTrack && (
          <p style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.45, color: "#BBBBBB" }}>
            Materi memakai jalur {TRACK_CHOICES.find((t) => t.id === draft.manualTrack)?.name}, yang kamu pilih sebagai paling dekat.
          </p>
        )}
      </div>

      {(resolution.needsTrackChoice || (!resolution.matched && draft.manualTrack)) && (
        <div className="mt-1">
          <p className="mb-2" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.45, color: "#FAFAFA" }}>
            FYP belum punya jalur khusus untuk posisi ini. Pilih yang paling dekat:
          </p>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Jalur paling dekat">
            {TRACK_CHOICES.map((t) => (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={draft.manualTrack === t.id}
                onClick={() => set({ manualTrack: t.id })}
                className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD60A]"
                style={{ ...chip(draft.manualTrack === t.id), minHeight: "44px" }}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Optional: paste a job description */}
      <button
        type="button"
        onClick={() => setShowJd((v) => !v)}
        aria-expanded={showJd}
        aria-controls={jdId}
        className="mt-5 w-full flex items-center justify-between py-2 rounded-lg focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
        style={{ fontFamily: font, fontSize: "15px", fontWeight: 700, color: "#FF8C42" }}
      >
        Tempel deskripsi lowongan (opsional)
        <ChevronDown className="w-4 h-4 transition-transform" style={{ transform: showJd ? "rotate(180deg)" : "none" }} aria-hidden />
      </button>
      {showJd && (
        <div id={jdId}>
          <label htmlFor={`${jdId}-text`} className="sr-only">
            Deskripsi lowongan
          </label>
          <textarea
            id={`${jdId}-text`}
            value={draft.jd}
            maxLength={JD_MAX_CHARS}
            onChange={(e) => set({ jd: e.target.value })}
            rows={6}
            placeholder="Tempel bagian kualifikasi atau tanggung jawab dari lowongan yang kamu incar."
            className="w-full mt-1 p-3 rounded-xl outline-none resize-y focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
            style={{ background: "#1C1C1C", border: "1px solid #333333", color: "#FAFAFA", fontFamily: font, fontSize: "14px", lineHeight: 1.5 }}
          />
          <p className="mt-1.5 flex items-start gap-1.5" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#999999" }}>
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden />
            Dianalisis di perangkatmu dengan pencocokan kata kunci. Teksnya tidak disimpan dan tidak dikirim ke mana pun.
          </p>
          {previousJdSkills > 0 && !draft.jd.trim() && (
            <p className="mt-2" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.5, color: "#BBBBBB" }}>
              {previousJdSkills} skill dari lowongan sebelumnya masih dipakai.{" "}
              {onClearPreviousJd && (
                <button type="button" onClick={onClearPreviousJd} className="underline" style={{ color: "#FF8C42" }}>
                  Hapus
                </button>
              )}
            </p>
          )}
        </div>
      )}

      {/* Optional: job preferences */}
      <button
        type="button"
        onClick={() => setShowPrefs((v) => !v)}
        aria-expanded={showPrefs}
        className="mt-3 w-full flex items-center justify-between py-2 rounded-lg focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
        style={{ fontFamily: font, fontSize: "15px", fontWeight: 700, color: "#FF8C42" }}
      >
        Preferensi lowongan (opsional)
        <ChevronDown className="w-4 h-4 transition-transform" style={{ transform: showPrefs ? "rotate(180deg)" : "none" }} aria-hidden />
      </button>
      {showPrefs && (
        <div className="mt-2 flex flex-col gap-4">
          <fieldset>
            <legend className="mb-2" style={label}>
              LOKASI
            </legend>
            <div className="flex flex-wrap gap-2">
              {LOCATION_OPTIONS.map((o) => (
                <button key={o.id} type="button" aria-pressed={draft.location === o.id} onClick={() => set({ location: o.id })} className="rounded-full" style={chip(draft.location === o.id)}>
                  {o.label}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2" style={label}>
              CARA KERJA
            </legend>
            <div className="flex flex-wrap gap-2">
              {WORK_MODE_OPTIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={draft.workModes.includes(o.id)}
                  onClick={() => set({ workModes: toggleIn<WorkMode>(draft.workModes, o.id, WORK_MODE_OPTIONS) })}
                  className="rounded-full"
                  style={chip(draft.workModes.includes(o.id))}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2" style={label}>
              TIPE PEKERJAAN
            </legend>
            <div className="flex flex-wrap gap-2">
              {EMPLOYMENT_OPTIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={draft.employmentTypes.includes(o.id)}
                  onClick={() => set({ employmentTypes: toggleIn<EmploymentType>(draft.employmentTypes, o.id, EMPLOYMENT_OPTIONS) })}
                  className="rounded-full"
                  style={chip(draft.employmentTypes.includes(o.id))}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </fieldset>
          <p style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#999999" }}>Tidak memilih apa pun berarti semua lowongan ditampilkan.</p>
        </div>
      )}
    </div>
  )
}
