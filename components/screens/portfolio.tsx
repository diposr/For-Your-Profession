"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import { ArrowLeft, ExternalLink, Pencil, Loader2, Eye, EyeOff, Briefcase } from "lucide-react"
import LogoLoader from "@/components/logo-loader"
import { getCareerContent } from "@/lib/content"
import {
  listMySubmissions,
  setSubmissionVisibility,
  type Submission,
} from "@/app/actions/submissions"
import {
  getMyPortfolioProfile,
  updatePortfolioIdentity,
  type IdentityInput,
  type PortfolioProfile,
} from "@/app/actions/profile"
import CapstoneSheet from "@/components/capstone-sheet"
import PortfolioShare from "@/components/portfolio-share"

const font = "'Cabinet Grotesk', sans-serif"

const CAREER_LABELS: Record<string, string> = {
  "data-analyst": "Data Analyst",
  "ui-ux-designer": "UI/UX Designer",
  "digital-marketing": "Digital Marketing",
  "product-manager": "Product Manager",
}

const fieldStyle: React.CSSProperties = {
  fontFamily: font,
  background: "#0F0F0F",
  border: "1px solid #2A2A2A",
  borderRadius: "10px",
  color: "#FAFAFA",
  fontSize: "14px",
  padding: "10px 12px",
  width: "100%",
  outline: "none",
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
}

/** Hostname for display; the href is the full validated https URL. */
function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

interface PortfolioScreenProps {
  onBack: () => void
  /** Lets the parent reflect a renamed user without a reload. */
  onDisplayNameChange?: (name: string) => void
}

export default function PortfolioScreen({ onBack, onDisplayNameChange }: PortfolioScreenProps) {
  const [profile, setProfile] = useState<PortfolioProfile | null>(null)
  const [entries, setEntries] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [editingIdentity, setEditingIdentity] = useState(false)
  const [editingEntry, setEditingEntry] = useState<Submission | null>(null)
  const [toggling, setToggling] = useState<string | null>(null)
  const [entryError, setEntryError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const [p, list] = await Promise.all([getMyPortfolioProfile(), listMySubmissions()])
      setProfile(p)
      setEntries(list)
    } catch {
      setLoadError("Gagal memuat portofolio. Cek koneksi lalu coba lagi.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const toggleVisibility = async (entry: Submission) => {
    const next = !entry.isPublic
    setEntryError(null)
    setToggling(entry.id)
    setEntries((list) => list.map((e) => (e.id === entry.id ? { ...e, isPublic: next } : e)))
    try {
      const result = await setSubmissionVisibility({ id: entry.id, isPublic: next })
      if (!result.ok) throw new Error(result.error)
    } catch (e) {
      setEntries((list) => list.map((x) => (x.id === entry.id ? { ...x, isPublic: !next } : x)))
      setEntryError(e instanceof Error ? e.message : "Gagal mengubah visibilitas.")
    } finally {
      setToggling(null)
    }
  }

  const publicCount = entries.filter((e) => e.isPublic).length

  return (
    <div className="h-full flex flex-col p-5 overflow-y-auto *:shrink-0" style={{ background: "#0A0A0A" }}>
      {/* Header */}
      <div className="flex items-center gap-3 mb-5 pt-2">
        <button onClick={onBack} aria-label="Kembali ke profil" className="p-1 -ml-1">
          <ArrowLeft className="w-5 h-5" color="#FAFAFA" />
        </button>
        <h1 style={{ fontFamily: font, fontWeight: 800, fontSize: "24px", color: "#FAFAFA", letterSpacing: "-0.02em" }}>
          Skill Portfolio
        </h1>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <LogoLoader size={48} label="Memuat portfolio" />
        </div>
      ) : loadError ? (
        <div className="flex flex-col items-center gap-3 mt-10">
          <p role="alert" style={{ fontFamily: font, color: "#FF6B6B", fontSize: "13px", textAlign: "center" }}>
            {loadError}
          </p>
          <button
            onClick={load}
            className="px-4 py-2 rounded-lg"
            style={{ fontFamily: font, fontWeight: 600, fontSize: "13px", color: "#FFFFFF", background: "#FF4D1C" }}
          >
            Coba lagi
          </button>
        </div>
      ) : (
        <>
          {/* Identity */}
          {profile &&
            (editingIdentity ? (
              <IdentityForm
                profile={profile}
                onCancel={() => setEditingIdentity(false)}
                onSaved={(saved) => {
                  setProfile({ ...profile, ...saved })
                  setEditingIdentity(false)
                  onDisplayNameChange?.(saved.displayName)
                }}
              />
            ) : (
              <section className="p-4 mb-5 rounded-xl" style={{ background: "#1C1C1C", border: "1px solid #2A2A2A" }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 style={{ fontFamily: font, fontWeight: 700, fontSize: "18px", color: "#FAFAFA" }}>
                      {profile.displayName || "Tanpa nama"}
                    </h2>
                    <p style={{ fontFamily: font, fontSize: "13px", color: profile.headline ? "#FF8C42" : "#999999", marginTop: "2px" }}>
                      {profile.headline || "Tambahkan headline, mis. “Aspiring Data Analyst · SQL & Tableau”"}
                    </p>
                  </div>
                  <button
                    onClick={() => setEditingIdentity(true)}
                    aria-label="Edit profil portofolio"
                    className="p-1.5 rounded-md shrink-0"
                    style={{ border: "1px solid #2A2A2A" }}
                  >
                    <Pencil className="w-4 h-4" color="#BBBBBB" />
                  </button>
                </div>
                {profile.bio ? (
                  <p className="mt-3 whitespace-pre-line" style={{ fontFamily: font, fontSize: "13px", color: "#BBBBBB", lineHeight: 1.5 }}>
                    {profile.bio}
                  </p>
                ) : (
                  <p className="mt-3" style={{ fontFamily: font, fontSize: "12px", color: "#999999" }}>
                    Belum ada bio. Ceritakan singkat siapa kamu dan apa yang sedang kamu pelajari.
                  </p>
                )}
                {profile.careerTrack && (
                  <span
                    className="inline-block mt-3 px-2.5 py-1 rounded-full text-xs"
                    style={{ fontFamily: font, fontWeight: 600, color: "#FF4D1C", border: "1px solid #FF4D1C" }}
                  >
                    {CAREER_LABELS[profile.careerTrack] ?? profile.careerTrack}
                  </span>
                )}
              </section>
            ))}

          {/* Publish & share */}
          {profile && (
            <PortfolioShare
              slug={profile.slug}
              isPublic={profile.isPublic}
              displayName={profile.displayName}
              publicEntryCount={publicCount}
              onChange={(next) => setProfile({ ...profile, ...next })}
            />
          )}

          {/* Entries */}
          <h2
            className="uppercase mb-3"
            style={{ fontFamily: font, color: "#888888", fontSize: "12px", letterSpacing: "0.1em", fontWeight: 600 }}
          >
            Karya ({entries.length}) · {publicCount} publik
          </h2>

          {entryError && (
            <p role="alert" className="mb-3" style={{ fontFamily: font, color: "#FF6B6B", fontSize: "12px" }}>
              {entryError}
            </p>
          )}

          {entries.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 px-4 rounded-xl text-center" style={{ background: "#1C1C1C" }}>
              <Briefcase className="w-8 h-8" color="#777777" />
              <p style={{ fontFamily: font, fontWeight: 600, fontSize: "14px", color: "#FAFAFA" }}>Belum ada karya</p>
              <p style={{ fontFamily: font, fontSize: "12px", color: "#888888", lineHeight: 1.5 }}>
                Selesaikan Capstone Project di tab Quest (Hari 7). Karya yang kamu kirim akan muncul di sini.
              </p>
            </div>
          ) : (
            <div className="space-y-3 pb-4">
              {entries.map((entry) => (
                <EntryCard
                  key={entry.id}
                  entry={entry}
                  busy={toggling === entry.id}
                  onToggle={() => toggleVisibility(entry)}
                  onEdit={() => setEditingEntry(entry)}
                />
              ))}
            </div>
          )}
        </>
      )}

      <CapstoneSheet
        open={editingEntry !== null}
        careerTrack={editingEntry?.careerTrack ?? ""}
        existing={editingEntry}
        onClose={() => setEditingEntry(null)}
        onSaved={(saved) => {
          setEntries((list) => list.map((e) => (e.id === saved.id ? saved : e)))
          setEditingEntry(null)
        }}
      />
    </div>
  )
}

function EntryCard({
  entry,
  busy,
  onToggle,
  onEdit,
}: {
  entry: Submission
  busy: boolean
  onToggle: () => void
  onEdit: () => void
}) {
  const questTitle = getCareerContent(entry.careerTrack).weeklyQuest.title
  const sections: [string, string][] = [
    ["Masalah", entry.problem],
    ["Pendekatan", entry.approach],
    ["Hasil", entry.outcome],
  ]

  return (
    <article className="p-4 rounded-xl" style={{ background: "#1C1C1C", border: "1px solid #2A2A2A" }}>
      <div className="flex items-start justify-between gap-2">
        <h3 style={{ fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA", lineHeight: 1.3 }}>
          {entry.title}
        </h3>
        <button
          onClick={onEdit}
          aria-label={`Edit ${entry.title}`}
          className="p-1.5 rounded-md shrink-0"
          style={{ border: "1px solid #2A2A2A" }}
        >
          <Pencil className="w-3.5 h-3.5" color="#BBBBBB" />
        </button>
      </div>
      <p style={{ fontFamily: font, fontSize: "12px", color: "#888888", marginTop: "4px" }}>
        Capstone · {questTitle}
      </p>
      <p style={{ fontFamily: font, fontSize: "12px", color: "#999999", marginTop: "2px" }}>
        Dikirim sendiri {formatDate(entry.submittedAt)}
        {entry.updatedAt.slice(0, 10) !== entry.submittedAt.slice(0, 10) && ` · diperbarui ${formatDate(entry.updatedAt)}`}
      </p>

      <div className="flex flex-wrap gap-1.5 mt-3">
        {entry.skills.map((s) => (
          <span
            key={s}
            className="px-2 py-0.5 rounded-full text-xs"
            style={{ fontFamily: font, fontWeight: 600, color: "#FAFAFA", background: "#2A2A2A" }}
          >
            {s}
          </span>
        ))}
      </div>

      <dl className="mt-3 space-y-2">
        {sections.map(([label, text]) =>
          text ? (
            <div key={label}>
              <dt style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.06em", color: "#888888" }}>
                {label.toUpperCase()}
              </dt>
              <dd
                className="whitespace-pre-line line-clamp-3"
                style={{ fontFamily: font, fontSize: "12px", color: "#BBBBBB", lineHeight: 1.45 }}
              >
                {text}
              </dd>
            </div>
          ) : null
        )}
      </dl>

      <a
        href={entry.evidenceUrl}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="mt-3 inline-flex items-center gap-1.5"
        style={{ fontFamily: font, fontSize: "12px", fontWeight: 600, color: "#FF8C42" }}
      >
        <ExternalLink className="w-3.5 h-3.5" />
        Lihat bukti karya · {hostOf(entry.evidenceUrl)}
      </a>

      <button
        onClick={onToggle}
        disabled={busy}
        aria-pressed={entry.isPublic}
        className="mt-3 w-full flex items-center justify-between px-3 py-2 rounded-lg disabled:opacity-60"
        style={{
          background: entry.isPublic ? "#FF4D1C15" : "#0F0F0F",
          border: `1px solid ${entry.isPublic ? "#FF4D1C60" : "#2A2A2A"}`,
        }}
      >
        <span className="flex items-center gap-2" style={{ fontFamily: font, fontSize: "12px", fontWeight: 600, color: entry.isPublic ? "#FF4D1C" : "#888888" }}>
          {entry.isPublic ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          {entry.isPublic ? "Tampil di portofolio publik" : "Privat (hanya kamu)"}
        </span>
        <span
          className="relative inline-block w-9 h-5 rounded-full transition-colors"
          style={{ background: entry.isPublic ? "#FF4D1C" : "#2A2A2A" }}
        >
          <span
            className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all"
            style={{ left: entry.isPublic ? "18px" : "2px" }}
          />
        </span>
      </button>
    </article>
  )
}

function IdentityForm({
  profile,
  onCancel,
  onSaved,
}: {
  profile: PortfolioProfile
  onCancel: () => void
  onSaved: (saved: { displayName: string; headline: string; bio: string }) => void
}) {
  const [values, setValues] = useState<IdentityInput>({
    displayName: profile.displayName,
    headline: profile.headline,
    bio: profile.bio,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof IdentityInput, string>>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const set = (key: keyof IdentityInput, value: string) => {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFormError(null)
    try {
      const result = await updatePortfolioIdentity(values)
      if (result.ok) onSaved(result)
      else {
        setErrors(result.fieldErrors ?? {})
        setFormError(result.error)
      }
    } catch {
      setFormError("Tidak bisa terhubung ke server.")
    } finally {
      setSaving(false)
    }
  }

  const label = (text: string, count?: string) => (
    <span className="flex justify-between">
      <span style={{ fontFamily: font, fontSize: "12px", fontWeight: 600, color: "#BBBBBB" }}>{text}</span>
      {count && <span style={{ fontFamily: font, fontSize: "12px", color: "#999999" }}>{count}</span>}
    </span>
  )
  const err = (m?: string) => m && <span style={{ fontFamily: font, fontSize: "12px", color: "#FF6B6B" }}>{m}</span>

  return (
    <form
      onSubmit={submit}
      noValidate
      className="p-4 mb-5 rounded-xl flex flex-col gap-3"
      style={{ background: "#1C1C1C", border: "1px solid #FF4D1C60" }}
    >
      <label className="flex flex-col gap-1.5">
        {label("Nama", `${values.displayName?.length ?? 0}/60`)}
        <input value={values.displayName} onChange={(e) => set("displayName", e.target.value)} maxLength={60} style={fieldStyle} />
        {err(errors.displayName)}
      </label>
      <label className="flex flex-col gap-1.5">
        {label("Headline", `${values.headline?.length ?? 0}/140`)}
        <input
          value={values.headline}
          onChange={(e) => set("headline", e.target.value)}
          maxLength={140}
          placeholder="Aspiring Data Analyst · SQL & Tableau"
          style={fieldStyle}
        />
        {err(errors.headline)}
      </label>
      <label className="flex flex-col gap-1.5">
        {label("Bio", `${values.bio?.length ?? 0}/600`)}
        <textarea
          value={values.bio}
          onChange={(e) => set("bio", e.target.value)}
          maxLength={600}
          rows={4}
          placeholder="Siapa kamu, apa yang sedang kamu pelajari, dan peran apa yang kamu tuju."
          style={{ ...fieldStyle, resize: "vertical" }}
        />
        {err(errors.bio)}
      </label>
      {formError && (
        <p role="alert" style={{ fontFamily: font, fontSize: "12px", color: "#FF6B6B" }}>
          {formError}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="flex-1 h-10 rounded-lg"
          style={{ fontFamily: font, fontWeight: 600, fontSize: "13px", color: "#BBBBBB", border: "1px solid #2A2A2A" }}
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={saving}
          className="flex-1 h-10 rounded-lg flex items-center justify-center gap-2 disabled:opacity-60"
          style={{ fontFamily: font, fontWeight: 700, fontSize: "13px", color: "#FFFFFF", background: "#FF4D1C" }}
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Simpan
        </button>
      </div>
    </form>
  )
}
