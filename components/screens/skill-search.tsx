"use client"

import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import {
  ArrowRight,
  ChartColumn,
  ChevronDown,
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
  Play,
  Presentation,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Table2,
  Target,
  Users,
  Workflow,
  X,
} from "lucide-react"
import { LEVEL_OPTIONS, levelLabel, type LearnerLevel } from "@/lib/learner"
import { detectTrack, sanitizeSkillQuery, SKILL_QUERY_MAX } from "@/lib/skill-pack"
import { firstName, greetingFor, recommendedSkills, TREND_SOURCES, TRENDING_SKILLS, type DiscoverySkill, type SkillIcon } from "@/lib/skill-discovery"
import type { CareerTrackId } from "@/lib/content"

const font = "'Cabinet Grotesk', sans-serif"
/** Suggestions before anything is typed: six to eight at most (Algolia), so six. */
const MAX_SUGGESTIONS = 6
/** Feeds shown under "Lanjutkan" before "Lihat semua". */
const CONTINUE_PREVIEW = 3

export interface ContinueItem {
  /** Pack id, or TRACK_FEED for the career-track Feed. */
  id: string
  title: string
  source: "ai" | "curated" | "track"
}

export interface SkillSearchProps {
  /** Leave room at the top for the ?demo=1 overlay pill. */
  reserveTop?: boolean
  /** Set while a feed is being generated for this query. */
  loadingQuery?: string | null
  /** Why the last search could not open a feed. Curated skills are offered under it. */
  error?: string | null
  onSubmit: (query: string, level: LearnerLevel | null) => void
  onCancel?: () => void
  /** Feeds to resume, the last one opened first. */
  continueItems?: readonly ContinueItem[]
  onOpenFeed?: (id: string) => void
  /** Removes a skill feed from this device (never the career-track Feed). */
  onRemoveFeed?: (id: string) => void
  /** Visitor without an account (cloud mode): generating needs sign-in. */
  signedOut?: boolean
  onSignIn?: () => void
  /** Demo mode: only skills with FYP's own content work, so only those are offered. */
  curatedOnly?: boolean
  initialLevel?: LearnerLevel | null
  /** For the greeting. */
  displayName?: string | null
  /** Track of the curated skills offered when AI can't help; null gives one per track. */
  recommendTrack?: CareerTrackId | null
  /** Clock for the greeting (tests). */
  now?: Date
}

const STAGES = ["Menyusun materi singkat", "Membuat kuis", "Mencari video pendek", "Merapikan feed kamu"]

const SOURCE_LABELS: Record<ContinueItem["source"], string> = {
  ai: "Feed AI",
  curated: "Materi kurasi FYP",
  track: "Materi, lowongan, dan tantangan kerja",
}

const ICONS: Record<SkillIcon, typeof Sparkles> = {
  sparkles: Sparkles,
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

const sectionTitle = { fontFamily: font, fontWeight: 800, fontSize: "18px", color: "#FAFAFA" } as const
const quietButton = { fontFamily: font, fontSize: "14px", fontWeight: 600, color: "#999999" } as const

const uniqueByQuery = <T extends DiscoverySkill>(skills: readonly T[]) => skills.filter((s, i) => skills.findIndex((o) => o.query === s.query) === i)

/**
 * The search home, the first screen: one question and one search box, then
 * at most two short lists (feeds to resume, trending skills). Built after
 * search-first and learning apps: one dominant element and quiet suggestions
 * (Perplexity, Duolingo), six or so suggestions before typing, recent items
 * for people who return (Algolia), and optional settings folded away.
 * Submitting asks the server's AI for a pack that opens as a Feed.
 */
export default function SkillSearchScreen({
  reserveTop = false,
  loadingQuery = null,
  error = null,
  onSubmit,
  onCancel,
  continueItems = [],
  onOpenFeed,
  onRemoveFeed,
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
  const [levelOpen, setLevelOpen] = useState(false)
  const [sourcesOpen, setSourcesOpen] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [editing, setEditing] = useState(false)
  const [hint, setHint] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const ids = useId()

  if (loadingQuery !== null) {
    return <GeneratingView query={loadingQuery} reserveTop={reserveTop} onCancel={onCancel} curatedOnly={curatedOnly} />
  }

  const name = firstName(displayName)
  const greeting = greetingFor(now ?? new Date())
  const curated = recommendedSkills(recommendTrack)
  // Demo mode has FYP's own content only, so it offers that instead of trends.
  const suggestions: readonly DiscoverySkill[] = curatedOnly
    ? uniqueByQuery<DiscoverySkill>([...TRENDING_SKILLS.filter((s) => detectTrack(s.query) !== null), ...curated]).slice(0, MAX_SUGGESTIONS)
    : TRENDING_SKILLS.slice(0, MAX_SUGGESTIONS)
  const removable = Boolean(onRemoveFeed) && continueItems.some((item) => item.source !== "track")
  const listed = showAll ? continueItems : continueItems.slice(0, CONTINUE_PREVIEW)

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
    <div className={`min-h-full flex flex-col px-5 ${reserveTop ? "pt-14" : "pt-6"} pb-10`} style={{ background: "#0A0A0A" }}>
      <div className="flex items-center justify-between gap-3 min-h-10">
        <p className="truncate" style={{ fontFamily: font, fontSize: "15px", fontWeight: 600, color: "#999999" }}>
          {name ? `${greeting}, ${name}` : greeting}
        </p>
        {signedOut && onSignIn && (
          <button
            onClick={onSignIn}
            className="h-10 px-4 shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
            style={{ fontFamily: font, fontSize: "14px", fontWeight: 700, color: "#FF4D1C", border: "1px solid #FF4D1C66" }}
          >
            Masuk
          </button>
        )}
      </div>
      <h1 className="mt-1" style={{ fontFamily: font, fontWeight: 800, fontSize: "28px", lineHeight: 1.15, letterSpacing: "-0.02em", color: "#FAFAFA" }}>
        Mau belajar skill apa hari ini?
      </h1>

      {/* The search box is the one bright element on the screen. */}
      <form onSubmit={handleSubmit} className="mt-5" role="search">
        <label htmlFor={`${ids}-input`} className="sr-only">
          Skill yang mau dipelajari
        </label>
        <div className="flex items-center gap-2 h-14 pl-4 pr-2 rounded-2xl focus-within:ring-2 focus-within:ring-[#FF4D1C]" style={{ background: "#FAFAFA" }}>
          <Search className="w-5 h-5 shrink-0" color="#555555" aria-hidden />
          <input
            ref={inputRef}
            id={`${ids}-input`}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            maxLength={SKILL_QUERY_MAX}
            onChange={(e) => {
              setQuery(e.target.value)
              if (hint) setHint(null)
            }}
            placeholder="Ketik skill, mis. Excel atau SEO"
            className="flex-1 min-w-0 bg-transparent outline-none placeholder:text-[#6B6B6B]"
            style={{ fontFamily: font, fontSize: "16px", fontWeight: 600, color: "#0A0A0A" }}
          />
          {query.trim() && (
            <button
              type="submit"
              aria-label="Buat feed"
              className="w-10 h-10 shrink-0 flex items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D1C]"
              style={{ background: "#FF4D1C", color: "#FFFFFF" }}
            >
              <ArrowRight className="w-5 h-5" aria-hidden />
            </button>
          )}
        </div>

        {/* Level is optional, so it stays folded until asked for. */}
        <button
          type="button"
          onClick={() => setLevelOpen((open) => !open)}
          aria-expanded={levelOpen}
          aria-controls={`${ids}-level`}
          className="mt-2 -ml-1 flex items-center gap-1.5 h-10 px-1 rounded-lg focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
          style={{ ...quietButton, color: level ? "#FF8C42" : "#999999" }}
        >
          <SlidersHorizontal className="w-4 h-4" aria-hidden />
          {level ? `Level: ${levelLabel(level)}` : "Atur level (opsional)"}
          <ChevronDown className="w-4 h-4 transition-transform" style={{ transform: levelOpen ? "rotate(180deg)" : "none" }} aria-hidden />
        </button>
        {levelOpen && (
          <fieldset id={`${ids}-level`} className="mt-1 flex flex-wrap gap-2">
            <legend className="sr-only">Level kamu di skill ini</legend>
            {LEVEL_OPTIONS.map((option) => {
              const selected = level === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setLevel(selected ? null : option.id)}
                  className="h-10 px-3.5 rounded-full focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
                  style={{
                    fontFamily: font,
                    fontSize: "14px",
                    fontWeight: 600,
                    background: selected ? "#FF4D1C" : "#161616",
                    color: selected ? "#FFFFFF" : "#CCCCCC",
                    border: `1px solid ${selected ? "#FF4D1C" : "#2A2A2A"}`,
                  }}
                >
                  {option.label}
                </button>
              )
            })}
          </fieldset>
        )}

        {hint && (
          <p role="alert" className="mt-2" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.45, color: "#FF8A8A" }}>
            {hint}
          </p>
        )}
        {signedOut && !hint && (
          <p className="mt-1" style={{ fontFamily: font, fontSize: "13px", color: "#888888" }}>
            Gratis. Masuk dulu supaya feed-nya bisa dibuat.
          </p>
        )}
        {curatedOnly && (
          <p className="mt-1" style={{ fontFamily: font, fontSize: "13px", color: "#888888" }}>
            Mode demo: pakai materi kurasi FYP, tanpa AI.
          </p>
        )}
      </form>

      {/* When AI can't help: say why, and offer skills whose content is already here. */}
      {error && (
        <div className="mt-4 p-4 rounded-2xl" style={{ background: "#1A1111", border: "1px solid #FF6B6B40" }}>
          <p role="alert" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.45, color: "#FF9A9A" }}>
            {error}
          </p>
          {!curatedOnly && <ChipList skills={curated} onPick={pick} label="Skill yang materinya sudah tersedia" className="mt-3" />}
        </div>
      )}

      {continueItems.length > 0 && (
        <section className="mt-8" aria-labelledby={`${ids}-continue`}>
          <div className="flex items-center justify-between">
            <h2 id={`${ids}-continue`} style={sectionTitle}>
              Lanjutkan
            </h2>
            {removable && (
              <button
                type="button"
                onClick={() => setEditing((on) => !on)}
                className="h-10 px-2 -mr-2 rounded-lg focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
                style={quietButton}
              >
                {editing ? "Selesai" : "Kelola"}
              </button>
            )}
          </div>
          <ul className="mt-3 rounded-2xl overflow-hidden" style={{ background: "#141414" }}>
            {listed.map((item, index) => (
              <li key={item.id} className="flex items-center" style={{ borderTop: index ? "0.5px solid #262626" : "none" }}>
                <button
                  type="button"
                  onClick={() => onOpenFeed?.(item.id)}
                  className="flex-1 min-w-0 flex items-center gap-3 px-4 py-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#FFD60A]"
                >
                  <span className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center" style={{ background: "#1F1F1F" }}>
                    {item.source === "track" ? <Compass className="w-5 h-5" color="#FFD60A" aria-hidden /> : <Play className="w-5 h-5" color="#FF8C42" aria-hidden />}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block truncate" style={{ fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA" }}>
                      {item.title}
                    </span>
                    <span className="block truncate" style={{ fontFamily: font, fontSize: "12px", color: "#888888" }}>
                      {SOURCE_LABELS[item.source]}
                    </span>
                  </span>
                  {!editing && <ChevronRight className="w-5 h-5 shrink-0" color="#555555" aria-hidden />}
                </button>
                {editing && item.source !== "track" && onRemoveFeed && (
                  <button
                    type="button"
                    onClick={() => onRemoveFeed(item.id)}
                    aria-label={`Hapus feed ${item.title}`}
                    className="w-12 h-12 mr-1 shrink-0 flex items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
                    style={{ color: "#BBBBBB" }}
                  >
                    <X className="w-5 h-5" aria-hidden />
                  </button>
                )}
              </li>
            ))}
          </ul>
          {continueItems.length > CONTINUE_PREVIEW && (
            <button
              type="button"
              onClick={() => setShowAll((all) => !all)}
              className="mt-1 -ml-1 h-10 px-1 rounded-lg focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
              style={{ ...quietButton, color: "#FF8C42" }}
            >
              {showAll ? "Tampilkan lebih sedikit" : `Lihat semua (${continueItems.length})`}
            </button>
          )}
        </section>
      )}

      <section className="mt-8" aria-labelledby={`${ids}-trend`}>
        <div className="flex items-center justify-between">
          <h2 id={`${ids}-trend`} style={sectionTitle}>
            {curatedOnly ? "Coba skill ini" : "Lagi tren"}
          </h2>
          {!curatedOnly && (
            <button
              type="button"
              onClick={() => setSourcesOpen((open) => !open)}
              aria-expanded={sourcesOpen}
              aria-controls={`${ids}-sources`}
              className="flex items-center gap-1 h-10 px-2 -mr-2 rounded-lg focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
              style={quietButton}
            >
              <Info className="w-4 h-4" aria-hidden />
              Sumber
            </button>
          )}
        </div>
        <ChipList skills={suggestions} onPick={pick} label={curatedOnly ? "Skill dengan materi kurasi FYP" : "Skill yang lagi tren"} className="mt-3" />
        {sourcesOpen && !curatedOnly && (
          <div id={`${ids}-sources`} className="mt-4 p-4 rounded-2xl" style={{ background: "#141414" }}>
            <p style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.5, color: "#AAAAAA" }}>
              Dipilih dari skill yang naik di laporan berikut (dicek 26 Des 2026). Daftar skill LinkedIn 2026 edisi Indonesia belum ada, jadi dipakai edisi AS.
            </p>
            <ul className="mt-2 flex flex-col gap-1.5">
              {TREND_SOURCES.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2"
                    style={{ fontFamily: font, fontSize: "13px", color: "#FF8C42" }}
                  >
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
            <ul className="mt-3 flex flex-col gap-2">
              {TRENDING_SKILLS.slice(0, MAX_SUGGESTIONS).map((skill) => (
                <li key={skill.query} style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.45, color: "#BBBBBB" }}>
                  <strong style={{ color: "#FAFAFA" }}>{skill.label}</strong>: {skill.why}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  )
}

/** Quiet chips: lighter than the search box, so they never compete with it. */
function ChipList({ skills, onPick, label, className = "" }: { skills: readonly DiscoverySkill[]; onPick: (skill: DiscoverySkill) => void; label: string; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label={label}>
      {skills.map((skill) => {
        const Icon = ICONS[skill.icon]
        return (
          <li key={skill.query}>
            <button
              type="button"
              onClick={() => onPick(skill)}
              className="h-10 px-3.5 flex items-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
              style={{ background: "#161616", border: "1px solid #2A2A2A" }}
            >
              <Icon className="w-4 h-4 shrink-0" color="#FF8C42" aria-hidden />
              <span style={{ fontFamily: font, fontSize: "14px", fontWeight: 600, color: "#E5E5E5" }}>{skill.label}</span>
            </button>
          </li>
        )
      })}
    </ul>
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
      <p className="mt-10 max-w-[300px]" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#666666" }}>
        {curatedOnly
          ? "Mode demo: feed disusun dari materi kurasi FYP, tanpa AI."
          : "Materi disusun AI (Claude) dan bisa saja keliru, jadi cek ulang hal yang penting. Ada batas skill baru per hari untuk tiap akun."}
      </p>
    </div>
  )
}
