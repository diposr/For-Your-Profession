"use client"

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react"
import {
  ArrowRight,
  Bot,
  ChartColumn,
  ChevronRight,
  Compass,
  Database,
  Info,
  LayoutTemplate,
  Lightbulb,
  ListChecks,
  Loader2,
  Map as MapIcon,
  Megaphone,
  Mic,
  Palette,
  PenLine,
  Presentation,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Table2,
  Target,
  User,
  Users,
  Workflow,
  X,
} from "lucide-react"
import { LEVEL_OPTIONS, type LearnerLevel } from "@/lib/learner"
import { detectTrack, sanitizeSkillQuery, SKILL_QUERY_MAX, TRACK_LABELS } from "@/lib/skill-pack"
import {
  firstName,
  greetingFor,
  recommendedSkills,
  TREND_SOURCES,
  TRENDING_SKILLS,
  type DiscoverySkill,
  type SkillIcon,
} from "@/lib/skill-discovery"
import type { CareerTrackId } from "@/lib/content"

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
  /** For the greeting. */
  displayName?: string | null
  /** Track the recommendations follow; null shows one starter per track. */
  recommendTrack?: CareerTrackId | null
  /** Clock for the greeting (tests). */
  now?: Date
}

const STAGES = ["Menyusun materi singkat", "Membuat kuis", "Mencari video pendek", "Merapikan feed kamu"]

const ICONS: Record<SkillIcon, typeof Sparkles> = {
  sparkles: Sparkles,
  bot: Bot,
  chart: ChartColumn,
  shield: ShieldCheck,
  mic: Mic,
  workflow: Workflow,
  megaphone: Megaphone,
  lightbulb: Lightbulb,
  table: Table2,
  database: Database,
  palette: Palette,
  pen: PenLine,
  search: Search,
  map: MapIcon,
  users: Users,
  layout: LayoutTemplate,
  target: Target,
  list: ListChecks,
  presentation: Presentation,
}

/**
 * The first screen: greeting, "what skill do you want to learn?", a search
 * bar with a level filter, trending skills and recommendations. Submitting
 * asks the server's AI for a pack (lessons, quizzes, videos) that opens as a Feed.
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
  displayName = null,
  recommendTrack = null,
  now,
}: SkillSearchProps) {
  const [query, setQuery] = useState("")
  const [level, setLevel] = useState<LearnerLevel | null>(initialLevel)
  const [filterOpen, setFilterOpen] = useState(false)
  const [sourcesOpen, setSourcesOpen] = useState(false)
  const [hint, setHint] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const filterId = useId()
  const sourcesId = useId()

  if (loadingQuery !== null) {
    return <GeneratingView query={loadingQuery} reserveTop={reserveTop} onCancel={onCancel} curatedOnly={curatedOnly} />
  }

  const name = firstName(displayName)
  const greeting = greetingFor(now ?? new Date())
  const trending = curatedOnly ? TRENDING_SKILLS.filter((s) => detectTrack(s.query)) : TRENDING_SKILLS
  const recommendations = recommendedSkills(recommendTrack)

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
  const pick = (skill: DiscoverySkill) => {
    setQuery(skill.query)
    submit(skill.query)
  }
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    submit(query)
  }

  return (
    <div className={`min-h-full flex flex-col ${reserveTop ? "pt-14" : "pt-5"} pb-8`} style={{ background: "#0A0A0A" }}>
      {/* Greeting */}
      <header className="px-5 flex items-center gap-3">
        <span
          className="w-12 h-12 shrink-0 rounded-full flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #FF4D1C, #FF8C42)", fontFamily: font, fontWeight: 800, fontSize: "20px", color: "#FFFFFF" }}
          aria-hidden
        >
          {name ? name.charAt(0).toUpperCase() : <User className="w-6 h-6" />}
        </span>
        <div className="flex-1 min-w-0">
          <p className="truncate" style={{ fontFamily: font, fontSize: "14px", color: "#999999" }}>
            {name ? `${greeting}, ${name}` : greeting}
          </p>
          <h1 style={{ fontFamily: font, fontWeight: 800, fontSize: "23px", lineHeight: 1.15, color: "#FAFAFA" }}>Mau belajar skill apa hari ini?</h1>
        </div>
        {onClose ? (
          <button
            onClick={onClose}
            aria-label="Kembali ke feed"
            className="w-10 h-10 shrink-0 flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
            style={{ background: "#1C1C1C", border: "1px solid #2E2E2E", color: "#FAFAFA" }}
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          signedOut &&
          onSignIn && (
            <button
              onClick={onSignIn}
              className="h-10 px-3 shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
              style={{ fontFamily: font, fontSize: "14px", fontWeight: 700, color: "#FF4D1C", border: "1px solid #FF4D1C66" }}
            >
              Masuk
            </button>
          )
        )}
      </header>

      {/* Search + level filter */}
      <form onSubmit={handleSubmit} className="px-5 mt-5" role="search">
        <div className="flex items-stretch gap-3">
          <label htmlFor={inputId} className="sr-only">
            Skill yang mau dipelajari
          </label>
          <div className="flex-1 min-w-0 flex items-center gap-2 h-14 pl-4 pr-2 rounded-2xl" style={{ background: "#161616", border: "1px solid #2A2A2A" }}>
            <Search className="w-5 h-5 shrink-0" color="#888888" aria-hidden />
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
              placeholder="Cari skill, mis. Excel"
              className="flex-1 min-w-0 bg-transparent outline-none"
              style={{ fontFamily: font, fontSize: "16px", fontWeight: 600, color: "#FAFAFA" }}
            />
            {query.trim() && (
              <button
                type="submit"
                aria-label="Buat feed"
                className="w-10 h-10 shrink-0 flex items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
                style={{ background: "#FF4D1C", color: "#FFFFFF" }}
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setFilterOpen((open) => !open)}
            aria-expanded={filterOpen}
            aria-controls={filterId}
            aria-label={level ? `Filter level: ${LEVEL_OPTIONS.find((o) => o.id === level)?.label}` : "Filter level"}
            className="relative w-14 h-14 shrink-0 flex items-center justify-center rounded-2xl focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
            style={{ background: "linear-gradient(135deg, #FF4D1C, #FF8C42)", color: "#FFFFFF", boxShadow: "0 8px 20px rgba(255,77,28,0.3)" }}
          >
            <SlidersHorizontal className="w-5 h-5" aria-hidden />
            {level && <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full" style={{ background: "#FFD60A", border: "2px solid #FF6A2E" }} />}
          </button>
        </div>

        {filterOpen && (
          <fieldset id={filterId} className="mt-3 p-4 rounded-2xl" style={{ background: "#141414", border: "1px solid #242424" }}>
            <legend className="sr-only">Level kamu</legend>
            <p style={{ fontFamily: font, fontSize: "13px", fontWeight: 700, color: "#FAFAFA" }}>Level kamu di skill ini</p>
            <p style={{ fontFamily: font, fontSize: "12px", color: "#888888" }}>Materi disesuaikan dengan level yang kamu pilih.</p>
            <div className="mt-3 flex flex-wrap gap-2">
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
        )}

        {(hint || error) && (
          <p role="alert" className="mt-3" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.45, color: "#FF6B6B" }}>
            {hint ?? error}
          </p>
        )}
        {notice && !hint && !error && (
          <p role="status" className="mt-3" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.45, color: "#FFD60A" }}>
            {notice}
          </p>
        )}
        {signedOut && !hint && !error && (
          <p className="mt-3" style={{ fontFamily: font, fontSize: "13px", color: "#888888" }}>
            Feed dibuat setelah kamu masuk. Gratis.
          </p>
        )}
      </form>

      {/* Trending */}
      <section className="mx-5 mt-6 p-4 rounded-3xl" style={{ background: "#141414", border: "1px solid #222222" }} aria-labelledby={`${sourcesId}-title`}>
        <div className="flex items-center justify-between">
          <h2 id={`${sourcesId}-title`} style={{ fontFamily: font, fontWeight: 800, fontSize: "20px", color: "#FAFAFA" }}>
            Lagi tren
          </h2>
          <button
            type="button"
            onClick={() => setSourcesOpen((open) => !open)}
            aria-expanded={sourcesOpen}
            aria-controls={sourcesId}
            className="flex items-center gap-1 h-9 px-2 -mr-2 rounded-lg focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
            style={{ fontFamily: font, fontSize: "13px", fontWeight: 600, color: "#999999" }}
          >
            <Info className="w-4 h-4" aria-hidden /> Sumber
          </button>
        </div>
        <ul className="mt-3 -mx-4 px-4 flex gap-3 overflow-x-auto scrollbar-hide snap-x" aria-label="Skill yang lagi tren">
          {trending.map((skill) => (
            <li key={skill.query} className="snap-start shrink-0">
              <button
                type="button"
                onClick={() => pick(skill)}
                className="w-[76px] flex flex-col items-center gap-2 rounded-2xl focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
              >
                <Thumb skill={skill} size={72} rounded={20} iconSize={30} />
                <span className="text-center" style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, lineHeight: 1.2, color: "#E5E5E5" }}>
                  {skill.label}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {sourcesOpen && (
          <div id={sourcesId} className="mt-4 pt-3" style={{ borderTop: "1px solid #242424" }}>
            <p style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#999999" }}>
              Dipilih dari skill yang naik di laporan berikut (dicek 26 Des 2026). Edisi Indonesia untuk daftar skill LinkedIn 2026 belum ada, jadi dipakai edisi AS.
            </p>
            <ul className="mt-2 flex flex-col gap-1">
              {TREND_SOURCES.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2"
                    style={{ fontFamily: font, fontSize: "12px", color: "#FF8C42" }}
                  >
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
            <ul className="mt-3 flex flex-col gap-1.5">
              {trending.map((skill) => (
                <li key={skill.query} style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.45, color: "#BBBBBB" }}>
                  <strong style={{ color: "#FAFAFA" }}>{skill.label}</strong>: {skill.why}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Recommended */}
      <section className="mt-7" aria-label={recommendations.title}>
        <div className="px-5">
          <h2 style={{ fontFamily: font, fontWeight: 800, fontSize: "20px", color: "#FAFAFA" }}>{recommendations.title}</h2>
          <p style={{ fontFamily: font, fontSize: "13px", color: "#888888" }}>{recommendations.subtitle}</p>
        </div>
        <ul className="mt-3 px-5 flex gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory">
          {recommendations.items.map((skill) => (
            <li key={skill.query} className="snap-center shrink-0">
              <button
                type="button"
                onClick={() => pick(skill)}
                className="w-[236px] p-3 rounded-3xl text-left focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
                style={{ background: "#141414", border: "1px solid #222222" }}
              >
                <Illustration skill={skill} />
                <span className="block mt-3 px-1 truncate" style={{ fontFamily: font, fontWeight: 800, fontSize: "17px", color: "#FAFAFA" }}>
                  {skill.label}
                </span>
                <span className="block px-1 pb-1" style={{ fontFamily: font, fontSize: "13px", color: "#888888" }}>
                  Jalur {TRACK_LABELS[skill.track]} · materi, kuis, video
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Continue */}
      {(trackFeed || recent.length > 0) && (
        <section className="px-5 mt-7" aria-label="Lanjutkan belajar">
          <h2 style={{ fontFamily: font, fontWeight: 800, fontSize: "20px", color: "#FAFAFA" }}>Lanjutkan</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {trackFeed && (
              <li>
                <RowButton onClick={trackFeed.onOpen}>
                  <Compass className="w-5 h-5 shrink-0" color="#FFD60A" aria-hidden />
                  <span className="flex-1 min-w-0">
                    <span className="block truncate" style={{ fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA" }}>
                      Feed jalur {trackFeed.label}
                    </span>
                    <span className="block" style={{ fontFamily: font, fontSize: "12px", color: "#888888" }}>
                      Materi kurasi FYP, lowongan, dan tantangan kerja
                    </span>
                  </span>
                </RowButton>
              </li>
            )}
            {recent.map((pack) => (
              <li key={pack.id} className="flex items-center gap-2">
                <RowButton onClick={() => onOpenRecent?.(pack.id)}>
                  <SourceBadge source={pack.source} />
                  <span className="flex-1 min-w-0 truncate" style={{ fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA" }}>
                    {pack.title}
                  </span>
                </RowButton>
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

      <p className="px-5 mt-auto pt-8" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#666666" }}>
        {curatedOnly
          ? "Mode demo: feed disusun dari materi kurasi FYP, tanpa AI."
          : "Materi disusun AI (Claude) dan bisa saja keliru, jadi cek ulang hal yang penting. Ada batas skill baru per hari untuk tiap akun."}
      </p>
    </div>
  )
}

function RowButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="flex-1 w-full min-w-0 flex items-center gap-3 p-3 rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
      style={{ background: "#141414", border: "1px solid #222222" }}
    >
      {children}
      <ChevronRight className="w-5 h-5 shrink-0" color="#666666" aria-hidden />
    </button>
  )
}

/** Square gradient thumbnail with the skill's icon (no stock photos: nothing to license). */
function Thumb({ skill, size, rounded, iconSize }: { skill: DiscoverySkill; size: number; rounded: number; iconSize: number }) {
  const Icon = ICONS[skill.icon]
  return (
    <span
      className="relative flex items-center justify-center overflow-hidden"
      style={{ width: size, height: size, borderRadius: rounded, background: `linear-gradient(140deg, ${skill.colors[0]}, ${skill.colors[1]})` }}
      aria-hidden
    >
      <span className="absolute -right-3 -bottom-3 rounded-full" style={{ width: size * 0.7, height: size * 0.7, background: "rgba(255,255,255,0.14)" }} />
      <Icon className="relative" style={{ width: iconSize, height: iconSize }} color="#FFFFFF" strokeWidth={2} />
    </span>
  )
}

/** Card artwork for a recommendation. */
function Illustration({ skill }: { skill: DiscoverySkill }) {
  const Icon = ICONS[skill.icon]
  return (
    <span
      className="relative block h-[140px] rounded-2xl overflow-hidden"
      style={{ background: `linear-gradient(150deg, ${skill.colors[0]}, ${skill.colors[1]})` }}
      aria-hidden
    >
      <span className="absolute -right-8 -top-10 w-36 h-36 rounded-full" style={{ background: "rgba(255,255,255,0.12)" }} />
      <span className="absolute -left-6 -bottom-12 w-32 h-32 rounded-full" style={{ background: "rgba(0,0,0,0.12)" }} />
      <Icon className="absolute left-5 bottom-5" style={{ width: 56, height: 56 }} color="#FFFFFF" strokeWidth={1.75} />
    </span>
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
