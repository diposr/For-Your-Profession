/**
 * What the search screen offers before anything is typed:
 *  - "Lagi tren": skills that are rising in published labour-market reports;
 *  - "Rekomendasi": starter skills for the learner's career track (or one per
 *    track when there is none). These all have FYP curated content, so they
 *    work even without AI.
 *
 * Trend sources, checked 26 Dec 2026. No Indonesia edition of LinkedIn's
 * 2026 skills list was found, so the LinkedIn skills come from the US
 * edition and the Indonesia signal from Jobs on the Rise 2025:
 *  - WEF Future of Jobs Report 2025, skills outlook 2025–2030: AI and big data
 *    (#1), networks and cybersecurity (#2), technological literacy (#3),
 *    creative thinking (#4); analytical thinking is the top core skill.
 *  - LinkedIn Skills on the Rise 2026 (US): AI engineering and implementation
 *    (incl. prompt engineering), AI for business, workflow automation, public
 *    speaking; marketing list: social media branding.
 *  - LinkedIn Jobs on the Rise 2025, Indonesia: cyber security engineer and
 *    SOC analyst among the fastest-growing jobs.
 *
 * Pure module: no React, no browser APIs.
 */
import type { CareerTrackId } from "@/lib/content"
import { TRACK_LABELS } from "@/lib/skill-pack"

export type SkillIcon =
  | "sparkles"
  | "bot"
  | "chart"
  | "shield"
  | "mic"
  | "workflow"
  | "megaphone"
  | "lightbulb"
  | "table"
  | "database"
  | "palette"
  | "pen"
  | "search"
  | "map"
  | "users"
  | "layout"
  | "target"
  | "list"
  | "presentation"

export interface DiscoverySkill {
  /** Sent as the search query. */
  query: string
  /** Short label under the tile. */
  label: string
  icon: SkillIcon
  /** Gradient for the thumbnail, from → to. */
  colors: readonly [string, string]
}

export interface TrendingSkill extends DiscoverySkill {
  /** Why it is listed (shown in the sources panel). */
  why: string
}

export interface RecommendedSkill extends DiscoverySkill {
  track: CareerTrackId
}

export const TREND_SOURCES: readonly { label: string; url: string }[] = [
  { label: "WEF Future of Jobs Report 2025", url: "https://www.weforum.org/publications/the-future-of-jobs-report-2025/" },
  { label: "LinkedIn Skills on the Rise 2026 (AS)", url: "https://www.linkedin.com/pulse/linkedin-skills-rise-2026-fastest-growing-us-linkedin-news-nujwe" },
  { label: "LinkedIn Jobs on the Rise 2025 Indonesia (via TopCareer)", url: "https://topcareer.id/read/2025/01/21/109439/linkedin-ungkap-15-pekerjaan-yang-tumbuh-pesat-di-indonesia/" },
]

const ORANGE = ["#FF4D1C", "#FF8C42"] as const
const PURPLE = ["#6D28D9", "#A78BFA"] as const
const BLUE = ["#1D4ED8", "#60A5FA"] as const
const GREEN = ["#15803D", "#4ADE80"] as const
const PINK = ["#BE185D", "#F472B6"] as const
const TEAL = ["#0F766E", "#2DD4BF"] as const
const INDIGO = ["#4338CA", "#818CF8"] as const
const AMBER = ["#B45309", "#FBBF24"] as const

export const TRENDING_SKILLS: readonly TrendingSkill[] = [
  { query: "Prompt engineering", label: "Prompt AI", icon: "sparkles", colors: PURPLE, why: "LinkedIn 2026: AI engineering & implementation. WEF 2025: AI & big data, skill naik #1." },
  { query: "AI untuk kerja kantor", label: "AI di Kantor", icon: "bot", colors: INDIGO, why: "LinkedIn 2026: AI for business. WEF 2025: technological literacy, skill naik #3." },
  { query: "Analisis data dengan Excel", label: "Analisis Data", icon: "chart", colors: BLUE, why: "WEF 2025: analytical thinking, skill inti paling dicari pemberi kerja." },
  { query: "Keamanan siber dasar", label: "Keamanan Siber", icon: "shield", colors: TEAL, why: "WEF 2025: networks & cybersecurity, skill naik #2. LinkedIn Indonesia 2025: cyber security engineer dan SOC analyst tumbuh pesat." },
  { query: "Public speaking", label: "Public Speaking", icon: "mic", colors: ORANGE, why: "LinkedIn 2026: executive & stakeholder communications." },
  { query: "Otomasi alur kerja", label: "Otomasi Kerja", icon: "workflow", colors: GREEN, why: "LinkedIn 2026: workflow automation (operational efficiency)." },
  { query: "Social media branding", label: "Social Branding", icon: "megaphone", colors: PINK, why: "LinkedIn 2026, daftar marketing: social media branding #3." },
  { query: "Berpikir kreatif", label: "Berpikir Kreatif", icon: "lightbulb", colors: AMBER, why: "WEF 2025: creative thinking, skill naik #4." },
]

const BY_TRACK: Record<CareerTrackId, readonly DiscoverySkill[]> = {
  "data-analyst": [
    { query: "SQL dasar", label: "SQL Dasar", icon: "database", colors: BLUE },
    { query: "Excel pivot table", label: "Pivot Table Excel", icon: "table", colors: GREEN },
    { query: "Dashboard Looker Studio", label: "Dashboard Looker Studio", icon: "chart", colors: INDIGO },
    { query: "Data storytelling", label: "Data Storytelling", icon: "presentation", colors: ORANGE },
  ],
  "ui-ux-designer": [
    { query: "Figma dasar", label: "Figma Dasar", icon: "palette", colors: PURPLE },
    { query: "User research", label: "User Research", icon: "users", colors: TEAL },
    { query: "Wireframe", label: "Wireframe", icon: "layout", colors: INDIGO },
    { query: "Design system", label: "Design System", icon: "list", colors: PINK },
  ],
  "digital-marketing": [
    { query: "SEO", label: "SEO", icon: "search", colors: GREEN },
    { query: "Copywriting", label: "Copywriting", icon: "pen", colors: ORANGE },
    { query: "Meta Ads", label: "Meta Ads", icon: "megaphone", colors: BLUE },
    { query: "Google Analytics", label: "Google Analytics", icon: "chart", colors: AMBER },
  ],
  "product-manager": [
    { query: "Product roadmap", label: "Product Roadmap", icon: "map", colors: INDIGO },
    { query: "User story", label: "User Story", icon: "list", colors: TEAL },
    { query: "Prioritas fitur", label: "Prioritas Fitur", icon: "target", colors: ORANGE },
    { query: "Product discovery", label: "Product Discovery", icon: "lightbulb", colors: PURPLE },
  ],
}

/** One starter per track, for learners without a track yet. */
const STARTERS: readonly RecommendedSkill[] = [
  { query: "Excel untuk pemula", label: "Excel untuk Pemula", icon: "table", colors: GREEN, track: "data-analyst" },
  { query: "Figma dasar", label: "Figma Dasar", icon: "palette", colors: PURPLE, track: "ui-ux-designer" },
  { query: "SEO", label: "SEO", icon: "search", colors: BLUE, track: "digital-marketing" },
  { query: "Product roadmap", label: "Product Roadmap", icon: "map", colors: INDIGO, track: "product-manager" },
]

export interface Recommendations {
  title: string
  subtitle: string
  items: readonly RecommendedSkill[]
}

export function recommendedSkills(track: CareerTrackId | null): Recommendations {
  if (!track) {
    return { title: "Mulai dari sini", subtitle: "Satu skill awal dari tiap jalur karier FYP", items: STARTERS }
  }
  return {
    title: "Rekomendasi untukmu",
    subtitle: `Skill inti jalur ${TRACK_LABELS[track]}`,
    items: BY_TRACK[track].map((s) => ({ ...s, track })),
  }
}

/** "Selamat pagi/siang/sore/malam" by the hour in Asia/Jakarta (UTC+7). */
export function greetingFor(now: Date): string {
  const hour = (now.getUTCHours() + 7) % 24
  if (hour >= 4 && hour < 11) return "Selamat pagi"
  if (hour >= 11 && hour < 15) return "Selamat siang"
  if (hour >= 15 && hour < 18) return "Selamat sore"
  return "Selamat malam"
}

/** First name for the greeting: first word, trimmed, at most 20 characters. */
export function firstName(displayName: string | null | undefined): string | null {
  const word = (displayName ?? "").trim().split(/\s+/)[0]?.replace(/[\u0000-\u001f<>]/g, "").slice(0, 20)
  return word ? word : null
}
