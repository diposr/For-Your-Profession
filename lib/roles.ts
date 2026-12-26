/**
 * Target job → FYP role. The learner types the job they want in their own
 * words ("jr data analyst", "Business Intelligence Analyst", "UI designer");
 * this maps it to one of FYP's career tracks with a deterministic alias match.
 *
 * Roles FYP has no dedicated track for (e.g. Business Analyst) resolve to the
 * closest track with an explicit note, never silently. Unknown titles resolve
 * to nothing, and the UI asks the learner to pick the closest track.
 *
 * Pure module: no React, no browser APIs, so it can be unit tested.
 */
import { CAREER_TRACK_IDS, type CareerTrackId } from "@/lib/content"

export type RoleId =
  | "data-analyst"
  | "business-analyst"
  | "ui-ux-designer"
  | "digital-marketing"
  | "product-manager"

export interface Role {
  id: RoleId
  /** Canonical title shown in the app. */
  title: string
  /** Content track used for lessons, quizzes and the 7-day plan. */
  track: CareerTrackId
  /** Lowercase aliases matched against the normalized input. */
  aliases: readonly string[]
  /** Shown when the role borrows another role's track. */
  note?: string
}

export const ROLES: readonly Role[] = [
  {
    id: "data-analyst",
    title: "Junior Data Analyst",
    track: "data-analyst",
    aliases: [
      "data analyst",
      "data analis",
      "analis data",
      "data analytics",
      "business intelligence analyst",
      "bi analyst",
      "reporting analyst",
      "data reporting",
      "insight analyst",
      "marketing analyst",
      "sales analyst",
      "commercial analyst",
      "operations analyst",
    ],
  },
  {
    id: "business-analyst",
    title: "Junior Business Analyst",
    track: "data-analyst",
    aliases: ["business analyst", "analis bisnis", "business analytics"],
    note: "FYP belum punya jalur khusus Business Analyst. Materi memakai jalur Data Analyst, yang paling dekat.",
  },
  {
    id: "ui-ux-designer",
    title: "UI/UX Designer",
    track: "ui-ux-designer",
    aliases: ["ui/ux", "ui ux", "ux designer", "ui designer", "product designer", "ux researcher", "ux writer", "user experience", "desainer ui", "desainer ux"],
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing Specialist",
    track: "digital-marketing",
    aliases: [
      "digital marketing",
      "digital marketer",
      "social media specialist",
      "social media officer",
      "social media",
      "content marketing",
      "content specialist",
      "performance marketing",
      "seo specialist",
      "seo",
      "marketing specialist",
      "marketing executive",
      "pemasaran digital",
    ],
  },
  {
    id: "product-manager",
    title: "Product Manager",
    track: "product-manager",
    aliases: ["product manager", "product owner", "associate product manager", "apm", "product management", "manajer produk"],
  },
]

/** Quick picks shown under the text field. */
export const SUGGESTED_TITLES: readonly { title: string; roleId: RoleId }[] = [
  { title: "Junior Data Analyst", roleId: "data-analyst" },
  { title: "Business Analyst", roleId: "business-analyst" },
  { title: "UI/UX Designer", roleId: "ui-ux-designer" },
  { title: "Digital Marketing Specialist", roleId: "digital-marketing" },
  { title: "Product Manager", roleId: "product-manager" },
]

export type Seniority = "intern" | "junior" | "senior"

/** Words that describe level, not the role; removed before matching. */
const SENIORITY_WORDS: Record<string, Seniority> = {
  intern: "intern",
  internship: "intern",
  magang: "intern",
  trainee: "intern",
  "management trainee": "intern",
  junior: "junior",
  jr: "junior",
  "entry level": "junior",
  "entry-level": "junior",
  "fresh graduate": "junior",
  freshgraduate: "junior",
  associate: "junior",
  senior: "senior",
  sr: "senior",
  lead: "senior",
  head: "senior",
  principal: "senior",
}

export const JOB_TITLE_MAX = 80

/** Trims, collapses spaces, strips control characters and angle brackets, caps the length. */
export function sanitizeJobTitle(input: unknown): string {
  if (typeof input !== "string") return ""
  return input
    .replace(/[\u0000-\u001f\u007f<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, JOB_TITLE_MAX)
}

function normalizeTitle(input: string): string {
  return ` ${input
    .toLowerCase()
    .replace(/[^a-z0-9/ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `
}

export interface RoleMatch {
  role: Role
  /** "exact": the input is a known alias; "alias": an alias appears inside it. */
  confidence: "exact" | "alias"
  seniority: Seniority | null
}

/**
 * Resolves a typed job title to a role, or null when nothing matches. The
 * longest alias found wins, so "business intelligence analyst" beats "analyst"
 * style partial matches and "social media specialist" beats "social media".
 */
export function resolveRole(input: unknown): RoleMatch | null {
  const title = sanitizeJobTitle(input)
  if (!title) return null
  let text = normalizeTitle(title)

  let seniority: Seniority | null = null
  const levelWords = Object.keys(SENIORITY_WORDS).sort((a, b) => b.length - a.length)
  for (const word of levelWords) {
    const needle = ` ${word} `
    if (text.includes(needle)) {
      seniority ??= SENIORITY_WORDS[word]
      text = text.split(needle).join(" ")
    }
  }
  text = ` ${text.replace(/\s+/g, " ").trim()} `
  const core = text.trim()

  let best: { role: Role; alias: string } | null = null
  for (const role of ROLES) {
    for (const alias of role.aliases) {
      if (text.includes(` ${alias} `) && (!best || alias.length > best.alias.length)) best = { role, alias }
    }
  }
  if (!best) return null
  return { role: best.role, confidence: core === best.alias ? "exact" : "alias", seniority }
}

export function roleById(id: unknown): Role | null {
  return ROLES.find((r) => r.id === id) ?? null
}

/** The default role for a track (used when an older account has a track but no target job). */
export function defaultRoleForTrack(track: string | null | undefined): Role {
  return ROLES.find((r) => r.track === track && !r.note) ?? ROLES[0]
}

export function isCareerTrack(value: unknown): value is CareerTrackId {
  return typeof value === "string" && (CAREER_TRACK_IDS as readonly string[]).includes(value)
}
