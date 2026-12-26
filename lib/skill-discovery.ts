/**
 * What the search home offers before anything is typed:
 *  - "Lagi tren": skills rising in published labour-market reports (six, the
 *    zero-query guidance is six to eight suggestions);
 *  - curated skills (FYP content, they work without AI): offered when AI can't
 *    help (an error, demo mode), for the learner's track or one per track.
 *
 * Trend sources, checked 26 Dec 2026. No Indonesia edition of LinkedIn's
 * 2026 skills list was found, so the LinkedIn skills come from the US
 * edition and the Indonesia signal from Jobs on the Rise 2025:
 *  - WEF Future of Jobs Report 2025, skills outlook 2025–2030: AI and big data
 *    (#1), networks and cybersecurity (#2); analytical thinking is the top
 *    core skill.
 *  - LinkedIn Skills on the Rise 2026 (US): AI engineering and implementation
 *    (incl. prompt engineering), workflow automation, public speaking;
 *    marketing list: social media branding.
 *  - LinkedIn Jobs on the Rise 2025, Indonesia: cyber security engineer and
 *    SOC analyst among the fastest-growing jobs.
 *
 * Pure module: no React, no browser APIs.
 */
import type { CareerTrackId } from "@/lib/content"

export type SkillIcon =
  | "sparkles"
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
  /** Short label on the chip. */
  label: string
  icon: SkillIcon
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

export const TRENDING_SKILLS: readonly TrendingSkill[] = [
  { query: "Prompt engineering", label: "Prompt AI", icon: "sparkles", why: "LinkedIn 2026: AI engineering & implementation. WEF 2025: AI & big data, skill naik #1." },
  { query: "Analisis data dengan Excel", label: "Analisis Data", icon: "chart", why: "WEF 2025: analytical thinking, skill inti paling dicari pemberi kerja." },
  { query: "Keamanan siber dasar", label: "Keamanan Siber", icon: "shield", why: "WEF 2025: networks & cybersecurity, skill naik #2. LinkedIn Indonesia 2025: cyber security engineer dan SOC analyst tumbuh pesat." },
  { query: "Public speaking", label: "Public Speaking", icon: "mic", why: "LinkedIn 2026: executive & stakeholder communications." },
  { query: "Otomasi alur kerja", label: "Otomasi Kerja", icon: "workflow", why: "LinkedIn 2026: workflow automation (operational efficiency)." },
  { query: "Social media branding", label: "Social Branding", icon: "megaphone", why: "LinkedIn 2026, daftar marketing: social media branding #3." },
]

const BY_TRACK: Record<CareerTrackId, readonly DiscoverySkill[]> = {
  "data-analyst": [
    { query: "SQL dasar", label: "SQL Dasar", icon: "database" },
    { query: "Excel pivot table", label: "Pivot Table Excel", icon: "table" },
    { query: "Dashboard Looker Studio", label: "Dashboard Looker Studio", icon: "chart" },
    { query: "Data storytelling", label: "Data Storytelling", icon: "presentation" },
  ],
  "ui-ux-designer": [
    { query: "Figma dasar", label: "Figma Dasar", icon: "palette" },
    { query: "User research", label: "User Research", icon: "users" },
    { query: "Wireframe", label: "Wireframe", icon: "layout" },
    { query: "Design system", label: "Design System", icon: "list" },
  ],
  "digital-marketing": [
    { query: "SEO", label: "SEO", icon: "search" },
    { query: "Copywriting", label: "Copywriting", icon: "pen" },
    { query: "Meta Ads", label: "Meta Ads", icon: "megaphone" },
    { query: "Google Analytics", label: "Google Analytics", icon: "chart" },
  ],
  "product-manager": [
    { query: "Product roadmap", label: "Product Roadmap", icon: "map" },
    { query: "User story", label: "User Story", icon: "list" },
    { query: "Prioritas fitur", label: "Prioritas Fitur", icon: "target" },
    { query: "Product discovery", label: "Product Discovery", icon: "lightbulb" },
  ],
}

/** One starter per track, for learners without a track yet. */
const STARTERS: readonly RecommendedSkill[] = [
  { query: "Excel untuk pemula", label: "Excel untuk Pemula", icon: "table", track: "data-analyst" },
  { query: "Figma dasar", label: "Figma Dasar", icon: "palette", track: "ui-ux-designer" },
  { query: "SEO", label: "SEO", icon: "search", track: "digital-marketing" },
  { query: "Product roadmap", label: "Product Roadmap", icon: "map", track: "product-manager" },
]

/** Skills with FYP curated content: the learner's track, or one starter per track. */
export function recommendedSkills(track: CareerTrackId | null): readonly RecommendedSkill[] {
  return track ? BY_TRACK[track].map((s) => ({ ...s, track })) : STARTERS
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
