"use client"

import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import { ArrowLeft, ChevronRight, Compass, Loader2, Search, Sparkles, X } from "lucide-react"
import BrandLogo from "@/components/brand-logo"
import { LEVEL_OPTIONS, type LearnerLevel } from "@/lib/learner"
import { detectTrack, sanitizeSkillQuery, SKILL_QUERY_MAX, SKILL_SUGGESTIONS } from "@/lib/skill-pack"

const font = "'Cabinet Grotesk', sans-serif"

export interface RecentPack {
  id: string
  title: string
  source: "ai" | "curated"
}

export interface SkillSearchProps {
  /** Leave room at the top for the ?demo=1 overlay pill. */
  reserveTop?: boolean
  /** Set while a feed is being generated for this query. */
  loadingQuery?: string | null
  error?: string | null
  notice?: string | null
  onSubmit: (query: string, level: LearnerLevel | null) => void
  onCancel?: () => void
  /** Back to the Feed that was open before the search. */
  onClose?: () => void
  recent?: readonly RecentPack[]
  onOpenRecent?: (id: string) => void
  onRemoveRecent?: (id: string) => void
  /** The learner's career-track Feed, when they have one. */
  trackFeed?: { label: string; onOpen: () => void } | null
  /** Visitor without an account (cloud mode): generating needs sign-in. */
  signedOut?: boolean
  onSignIn?: () => void
  /** Demo mode: only skills with FYP's own content work, so only those are suggested. */
  curatedOnly?: boolean
  initialLevel?: LearnerLevel | null
}

const STAGES = ["Menyusun materi singkat", "Membuat kuis", "Mencari video pendek", "Merapikan feed kamu"]

/**
 * The first screen: "what skill do you want to learn?". Submitting asks the
 * server's AI for a pack (lessons, quizzes, videos) that opens as a Feed.
 */
export default function SkillSearchScreen({
  reserveTop = false,
  loadingQuery = null,
  error = null,
  notice = null,
  onSubmit,
  onCancel,
  onClose,
  recent = [],
  onOpenRecent,
  onRemoveRecent,
  trackFeed = null,
  signedOut = false,
  onSignIn,
  curatedOnly = false,
  initialLevel = null,
}: SkillSearchProps) {
  const [query, setQuery] = useState("")
  const [level, setLevel] = useState<LearnerLevel | null>(initialLevel)
  const [hint, setHint] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const loading = loadingQuery !== null

  const suggestions = curatedOnly ? SKILL_SUGGESTIONS.filter((s) => detectTrack(s)) : SKILL_SUGGESTIONS

  const submit = (value: string) => {
    const clean = sanitizeSkillQuery(value)
    if (clean.length < 2) {
      setHint("Tulis nama skill-nya dulu, minimal 2 huruf.")
      inputRef.current?.focus()
      return
    }
    setHint(null)
    onSubmit(clean, level)
  }
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    submit(query)
  }

  if (loading) return <GeneratingView query={loadingQuery} reserveTop={reserveTop} onCancel={onCancel} curatedOnly={curatedOnly} />

  return (
    <div className={`min-h-full flex flex-col px-5 ${reserveTop ? "pt-14" : "pt-5"} pb-8`} style={{ background: "#0A0A0A" }}>
      <div className="flex items-center justify-between h-10">
        {onClose ? (
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 h-10 pr-3 -ml-1 rounded-lg focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
            style={{ fontFamily: font, fontSize: "14px", fontWeight: 600, color: "#BBBBBB" }}
          >
            <ArrowLeft className="w-5 h-5" aria-hidden /> Kembali ke feed
          </button>
        ) : (
          <BrandLogo height={28} />
        )}
        {signedOut && onSignIn && (
          <button
            onClick={onSignIn}
            className="h-10 px-3 rounded-lg focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
            style={{ fontFamily: font, fontSize: "14px", fontWeight: 700, color: "#FF4D1C" }}
          >
            Masuk
          </button>
        )}
      </div>

      <h1 className="mt-8" style={{ fontFamily: font, fontWeight: 800, fontSize: "30px", lineHeight: 1.15, color: "#FAFAFA" }}>
        Mau belajar skill apa hari ini?
      </h1>
      <p className="mt-2" style={{ fontFamily: font, fontSize: "15px", lineHeight: 1.5, color: "#999999" }}>
        Ketik satu skill. AI FYP menyusun materi singkat, kuis, dan video pilihan jadi feed buat kamu.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" role="search">
        <label htmlFor={inputId} className="sr-only">
          Skill yang mau dipelajari
        </label>
        <div className="flex items-center gap-2 h-14 px-4 rounded-2xl" style={{ background: "#161616", border: "1.5px solid #FF4D1C" }}>
          <Search className="w-5 h-5 shrink-0" color="#FF4D1C" aria-hidden />
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            maxLength={SKILL_QUERY_MAX}
            onChange={(e) => {
              setQuery(e.target.value)
              if (hint) setHint(null)
            }}
            placeholder="Contoh: Excel untuk pemula"
            className="flex-1 min-w-0 bg-transparent outline-none"
            style={{ fontFamily: font, fontSize: "17px", fontWeight: 600, color: "#FAFAFA" }}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                inputRef.current?.focus()
              }}
              aria-label="Hapus teks"
              className="w-9 h-9 -mr-2 flex items-center justify-center rounded-full"
              style={{ color: "#888888" }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <fieldset>
          <legend style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#777777" }}>
            LEVEL KAMU (OPSIONAL)
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {LEVEL_OPTIONS.map((option) => {
              const selected = level === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setLevel(selected ? null : option.id)}
                  className="h-9 px-3 rounded-full focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
                  style={{
                    fontFamily: font,
                    fontSize: "13px",
                    fontWeight: 600,
                    background: selected ? "#FF4D1C" : "#1C1C1C",
                    color: selected ? "#FFFFFF" : "#BBBBBB",
                    border: `1px solid ${selected ? "#FF4D1C" : "#2E2E2E"}`,
                  }}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </fieldset>

        <button
          type="submit"
          className="h-12 rounded-xl flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
          style={{ background: "#FF4D1C", color: "#FFFFFF", fontFamily: font, fontWeight: 700, fontSize: "16px" }}
        >
          <Sparkles className="w-5 h-5" aria-hidden />
          {signedOut ? "Buat feed (perlu akun gratis)" : "Buat feed belajar"}
        </button>

        {(hint || error) && (
          <p role="alert" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.45, color: "#FF6B6B" }}>
            {hint ?? error}
          </p>
        )}
        {notice && !hint && !error && (
          <p role="status" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.45, color: "#FFD60A" }}>
            {notice}
          </p>
        )}
      </form>

      <section className="mt-7" aria-label="Contoh skill">
        <h2 style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#777777" }}>COBA SALAH SATU</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setQuery(s)
                submit(s)
              }}
              className="h-9 px-3 rounded-full focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
              style={{ fontFamily: font, fontSize: "13px", fontWeight: 600, background: "#141414", color: "#E5E5E5", border: "1px solid #2A2A2A" }}
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      {(trackFeed || recent.length > 0) && (
        <section className="mt-7" aria-label="Lanjutkan belajar">
          <h2 style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#777777" }}>LANJUTKAN</h2>
          <ul className="mt-2 flex flex-col gap-2">
            {trackFeed && (
              <li>
                <button
                  onClick={trackFeed.onOpen}
                  className="w-full flex items-center gap-3 p-3 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
                  style={{ background: "#1C1C1C", border: "1px solid #2A2A2A" }}
                >
                  <Compass className="w-5 h-5 shrink-0" color="#FFD60A" aria-hidden />
                  <span className="flex-1 min-w-0">
                    <span className="block truncate" style={{ fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA" }}>
                      Feed jalur {trackFeed.label}
                    </span>
                    <span className="block" style={{ fontFamily: font, fontSize: "12px", color: "#888888" }}>
                      Materi kurasi FYP, lowongan, dan tantangan kerja
                    </span>
                  </span>
                  <ChevronRight className="w-5 h-5 shrink-0" color="#666666" aria-hidden />
                </button>
              </li>
            )}
            {recent.map((pack) => (
              <li key={pack.id} className="flex items-center gap-2">
                <button
                  onClick={() => onOpenRecent?.(pack.id)}
                  className="flex-1 min-w-0 flex items-center gap-3 p-3 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
                  style={{ background: "#1C1C1C", border: "1px solid #2A2A2A" }}
                >
                  <SourceBadge source={pack.source} />
                  <span className="flex-1 min-w-0 truncate" style={{ fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA" }}>
                    {pack.title}
                  </span>
                  <ChevronRight className="w-5 h-5 shrink-0" color="#666666" aria-hidden />
                </button>
                {onRemoveRecent && (
                  <button
                    onClick={() => onRemoveRecent(pack.id)}
                    aria-label={`Hapus feed ${pack.title}`}
                    className="w-11 h-11 shrink-0 flex items-center justify-center rounded-xl"
                    style={{ background: "#141414", color: "#888888" }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-auto pt-8" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#666666" }}>
        {curatedOnly
          ? "Mode demo: feed disusun dari materi kurasi FYP, tanpa AI."
          : "Materi disusun AI (Claude) dan bisa saja keliru, jadi cek ulang hal yang penting. Ada batas skill baru per hari untuk tiap akun."}
      </p>
    </div>
  )
}

export function SourceBadge({ source }: { source: "ai" | "curated" }) {
  return (
    <span
      className="shrink-0 px-2 py-0.5 rounded-full"
      style={{
        fontFamily: font,
        fontSize: "11px",
        fontWeight: 800,
        letterSpacing: "0.04em",
        background: source === "ai" ? "#FF4D1C22" : "#FFD60A1F",
        color: source === "ai" ? "#FF8C42" : "#FFD60A",
        border: `1px solid ${source === "ai" ? "#FF4D1C55" : "#FFD60A55"}`,
      }}
    >
      {source === "ai" ? "AI" : "KURASI"}
    </span>
  )
}

function GeneratingView({
  query,
  reserveTop,
  onCancel,
  curatedOnly,
}: {
  query: string
  reserveTop: boolean
  onCancel?: () => void
  curatedOnly: boolean
}) {
  const [stage, setStage] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 3500)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className={`min-h-full flex flex-col items-center justify-center text-center px-8 ${reserveTop ? "pt-14" : ""}`} style={{ background: "#0A0A0A" }}>
      <Loader2 className="w-10 h-10 animate-spin" color="#FF4D1C" aria-hidden />
      <p className="mt-6" style={{ fontFamily: font, fontSize: "13px", fontWeight: 700, letterSpacing: "0.08em", color: "#777777" }}>
        MENYIAPKAN FEED
      </p>
      <h1 className="mt-1" style={{ fontFamily: font, fontWeight: 800, fontSize: "24px", lineHeight: 1.2, color: "#FAFAFA" }}>
        {query}
      </h1>
      <p role="status" aria-live="polite" className="mt-4" style={{ fontFamily: font, fontSize: "15px", color: "#FFD60A" }}>
        {STAGES[stage]}…
      </p>
      {!curatedOnly && (
        <p className="mt-2" style={{ fontFamily: font, fontSize: "13px", color: "#888888" }}>
          Biasanya 10 sampai 30 detik.
        </p>
      )}
      {onCancel && (
        <button
          onClick={onCancel}
          className="mt-8 h-11 px-5 rounded-xl focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
          style={{ background: "#1C1C1C", color: "#BBBBBB", fontFamily: font, fontWeight: 700, border: "1px solid #2E2E2E" }}
        >
          Batal
        </button>
      )}
    </div>
  )
}
