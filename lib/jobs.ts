/**
 * Job discovery: the listing schema, status (active / closing soon / possibly
 * stale / closed), relevance ranking for a target job, and the skill-match
 * indicator.
 *
 * Rules this module enforces:
 *  - Applying always happens on the employer's or source's own page (applyUrl).
 *    FYP has no internal application system and never asks for a CV.
 *  - Sample listings (source.kind "sample") are fictional, labelled as such,
 *    and can never carry an apply link or a source link.
 *  - Ranking is by relevance to the target job. `sponsored` never changes a
 *    score; it only adds a visible label.
 *  - The skill match counts skills the learner has studied in FYP. It is not
 *    a hiring probability and is never presented as one.
 *
 * Listings come from lib/job-listings.ts (curated JSON-like data validated
 * here). FYP does not scrape LinkedIn, JobStreet, Glints or any other site.
 *
 * Pure module: no React, no browser APIs, so it can be unit tested.
 */
import { z } from "zod"
import { findCompetency } from "@/lib/competencies"
import type { EmploymentType, JobGoal, LocationPref, WorkMode } from "@/lib/job-goal"
import type { LearnerGoal } from "@/lib/learner"
import { ROLES, roleById, type RoleId } from "@/lib/roles"

const ROLE_IDS = ROLES.map((r) => r.id) as [RoleId, ...RoleId[]]
const REGIONS = ["jabodetabek", "bandung", "yogyakarta", "semarang", "surabaya", "medan", "makassar", "bali", "other"] as const
export type JobRegion = (typeof REGIONS)[number]

const httpsUrl = z
  .string()
  .url()
  .max(500)
  .refine((u) => u.startsWith("https://"), "must be https")

export const JobListingSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]{3,64}$/),
    title: z.string().min(3).max(120),
    company: z.object({
      name: z.string().min(1).max(120),
      logoUrl: httpsUrl.nullable(),
    }),
    location: z.object({
      label: z.string().min(1).max(80),
      region: z.enum(REGIONS),
      workMode: z.enum(["onsite", "hybrid", "remote"]),
    }),
    employmentType: z.enum(["full-time", "internship", "contract", "part-time"]),
    salary: z
      .object({
        min: z.number().int().positive(),
        max: z.number().int().positive(),
        currency: z.literal("IDR"),
        period: z.literal("month"),
      })
      .refine((s) => s.max >= s.min, "max < min")
      .nullable(),
    experience: z.object({ minYears: z.number().int().min(0).max(30), label: z.string().max(60) }).nullable(),
    education: z.string().max(120).nullable(),
    /** Competency ids from lib/competencies.ts, as the listing asks for them. */
    skills: z.array(z.string().max(40)).max(20),
    /** The skills as written in the listing (shown verbatim). */
    skillsText: z.array(z.string().max(60)).max(20),
    roleIds: z.array(z.enum(ROLE_IDS)).min(1),
    publishedAt: z.string().date(),
    deadline: z.string().date().nullable(),
    /** Last time someone confirmed the listing is still open (null = never re-checked). */
    lastCheckedAt: z.string().date().nullable(),
    source: z.object({
      kind: z.enum(["sample", "employer", "partner", "curated"]),
      name: z.string().min(1).max(80),
      url: httpsUrl.nullable(),
    }),
    applyUrl: httpsUrl.nullable(),
    status: z.enum(["open", "closed"]),
    sponsored: z.boolean(),
  })
  .superRefine((job, ctx) => {
    if (job.source.kind === "sample") {
      if (job.applyUrl !== null) ctx.addIssue({ code: "custom", message: "sample listings cannot have an apply link" })
      if (job.source.url !== null) ctx.addIssue({ code: "custom", message: "sample listings cannot link to a source" })
      if (job.company.logoUrl !== null) ctx.addIssue({ code: "custom", message: "sample listings cannot use a logo" })
    } else {
      if (job.applyUrl === null) ctx.addIssue({ code: "custom", message: "real listings need the official apply link" })
      if (job.source.url === null) ctx.addIssue({ code: "custom", message: "real listings need a source link" })
    }
    if (job.deadline && job.deadline < job.publishedAt) ctx.addIssue({ code: "custom", message: "deadline before publishedAt" })
  })

export type JobListing = z.infer<typeof JobListingSchema>

/** Validates raw listings; invalid ones are dropped and reported, never shown. */
export function parseListings(raw: readonly unknown[]): { listings: JobListing[]; rejected: { index: number; issues: string[] }[] } {
  const listings: JobListing[] = []
  const rejected: { index: number; issues: string[] }[] = []
  const seen = new Set<string>()
  raw.forEach((item, index) => {
    const parsed = JobListingSchema.safeParse(item)
    if (!parsed.success) {
      rejected.push({ index, issues: parsed.error.issues.map((i) => `${i.path.join(".") || "listing"}: ${i.message}`) })
    } else if (seen.has(parsed.data.id)) {
      rejected.push({ index, issues: [`duplicate id ${parsed.data.id}`] })
    } else {
      seen.add(parsed.data.id)
      listings.push(parsed.data)
    }
  })
  return { listings, rejected }
}

export const isSample = (job: JobListing) => job.source.kind === "sample"

// ============================================================
// Dates and status
// ============================================================
/** Local calendar date as YYYY-MM-DD. */
export function todayISO(now: Date = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function daysBetween(from: string, to: string): number {
  const a = Date.UTC(+from.slice(0, 4), +from.slice(5, 7) - 1, +from.slice(8, 10))
  const b = Date.UTC(+to.slice(0, 4), +to.slice(5, 7) - 1, +to.slice(8, 10))
  return Math.round((b - a) / 86_400_000)
}

/** Listings not confirmed open for this many days are flagged as possibly stale. */
export const STALE_AFTER_DAYS = 30
export const CLOSING_SOON_DAYS = 7

export type JobStatus = "active" | "closing-soon" | "stale" | "expired"

export function jobStatus(job: JobListing, today: string): JobStatus {
  if (job.status === "closed") return "expired"
  if (job.deadline && job.deadline < today) return "expired"
  if (job.deadline && daysBetween(today, job.deadline) <= CLOSING_SOON_DAYS) return "closing-soon"
  if (daysBetween(job.lastCheckedAt ?? job.publishedAt, today) > STALE_AFTER_DAYS) return "stale"
  return "active"
}

export const STATUS_LABELS: Record<JobStatus, string> = {
  active: "Aktif",
  "closing-soon": "Segera ditutup",
  stale: "Mungkin sudah tidak aktif",
  expired: "Sudah ditutup",
}

/** Apply is offered only for real, open listings with an official link. */
export function canApply(job: JobListing, today: string): boolean {
  return !isSample(job) && job.applyUrl !== null && jobStatus(job, today) !== "expired"
}

// ============================================================
// Relevance
// ============================================================
export interface RankContext {
  goal: JobGoal
  learnerGoal: LearnerGoal | null
  /** Competency ids the target job requires (from the role model + JD). */
  requiredSkills: readonly string[]
}

export interface RankedJob {
  job: JobListing
  score: number
  /** Plain-language reasons, shown as "Kenapa lowongan ini muncul". */
  reasons: string[]
  status: JobStatus
}

const EMPLOYMENT_LABELS: Record<EmploymentType, string> = {
  "full-time": "Full-time",
  internship: "Magang",
  contract: "Kontrak",
  "part-time": "Paruh waktu",
}
const WORK_MODE_LABELS: Record<WorkMode, string> = { onsite: "Di kantor", hybrid: "Hybrid", remote: "Remote" }
export const employmentLabel = (t: EmploymentType) => EMPLOYMENT_LABELS[t]
export const workModeLabel = (m: WorkMode) => WORK_MODE_LABELS[m]

/**
 * Score 0 = not relevant (different role and track). Otherwise a sum of
 * transparent parts; `sponsored` is deliberately not an input.
 */
export function scoreJob(job: JobListing, ctx: RankContext, today: string): { score: number; reasons: string[] } {
  const reasons: string[] = []
  const role = roleById(ctx.goal.roleId)
  let score = 0
  if (job.roleIds.includes(ctx.goal.roleId)) {
    score += 50
    reasons.push(`Sesuai target: ${role?.title ?? ctx.goal.title}`)
  } else if (job.roleIds.some((id) => roleById(id)?.track === ctx.goal.track)) {
    score += 25
    reasons.push("Posisi yang dekat dengan targetmu")
  } else {
    return { score: 0, reasons: [] }
  }

  const required = new Set(ctx.requiredSkills)
  const jd = new Set(ctx.goal.jdSkills)
  if (job.skills.length) {
    const overlap = job.skills.filter((s) => required.has(s)).length
    score += Math.round((overlap / job.skills.length) * 20)
    const jdOverlap = job.skills.filter((s) => jd.has(s)).length
    if (jdOverlap) {
      score += Math.min(10, jdOverlap * 3)
      reasons.push(`${jdOverlap} skill sama dengan lowongan yang kamu tempel`)
    }
  }

  if (ctx.goal.employmentTypes.length) {
    if (ctx.goal.employmentTypes.includes(job.employmentType)) {
      score += 10
      reasons.push(`Tipe ${EMPLOYMENT_LABELS[job.employmentType]} sesuai pilihanmu`)
    } else score -= 10
  }
  if (ctx.goal.workModes.length) {
    if (ctx.goal.workModes.includes(job.location.workMode)) {
      score += 5
      reasons.push(`${WORK_MODE_LABELS[job.location.workMode]} sesuai pilihanmu`)
    } else score -= 5
  }
  if (ctx.goal.location !== "any") {
    if (job.location.region === ctx.goal.location || job.location.workMode === "remote") {
      score += 10
      reasons.push(job.location.workMode === "remote" ? "Remote, bisa dari lokasimu" : `Lokasi di ${job.location.label}`)
    } else score -= 10
  }

  const years = job.experience?.minYears ?? null
  if (years !== null) {
    if (ctx.learnerGoal === "mulai-karier" || ctx.learnerGoal === "pindah-karier") {
      if (years <= 1) {
        score += 5
        reasons.push(years === 0 ? "Terbuka untuk fresh graduate" : "Minta pengalaman maksimal 1 tahun")
      } else if (years >= 3) score -= 15
    }
  }
  if (daysBetween(job.publishedAt, today) <= 14) score += 3

  return { score: Math.max(1, score), reasons }
}

/** Relevant, not-closed listings for the target, best first; ties by newest, then id. */
export function rankJobs(jobs: readonly JobListing[], ctx: RankContext, today: string): RankedJob[] {
  return jobs
    .map((job) => ({ job, ...scoreJob(job, ctx, today), status: jobStatus(job, today) }))
    .filter((r) => r.score > 0 && r.status !== "expired")
    .sort((a, b) => b.score - a.score || b.job.publishedAt.localeCompare(a.job.publishedAt) || a.job.id.localeCompare(b.job.id))
}

// ============================================================
// Skill match (learning progress vs. the listing's skills)
// ============================================================
export interface SkillMatch {
  /** Listing skills the learner has studied in FYP (lesson finished, quiz or challenge). */
  studied: string[]
  /** Listing skills not studied yet in FYP. */
  notYet: string[]
  /** Listing skills with a competency id in the FYP model. */
  total: number
}

export function skillMatch(job: JobListing, studied: ReadonlySet<string>): SkillMatch {
  const known = job.skills.filter((s) => s.length > 0)
  return {
    studied: known.filter((s) => studied.has(s)),
    notYet: known.filter((s) => !studied.has(s)),
    total: known.length,
  }
}

export function skillMatchText(match: SkillMatch): string {
  if (match.total === 0) return "Lowongan ini tidak menyebut skill yang ada di peta FYP."
  return `${match.studied.length} dari ${match.total} skill di lowongan ini sudah kamu pelajari di FYP`
}

/** Always shown next to the skill match. */
export const SKILL_MATCH_DISCLAIMER =
  "Ini hanya menghitung materi yang sudah kamu pelajari di FYP. Bukan peluang diterima: perusahaan menilai dari CV, tes, dan interview."

export function skillLabel(track: string, id: string): string {
  return findCompetency(track, id)?.label ?? id
}

// ============================================================
// Formatting
// ============================================================
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]

export function formatDate(iso: string): string {
  const m = +iso.slice(5, 7)
  return `${+iso.slice(8, 10)} ${MONTHS[m - 1] ?? ""} ${iso.slice(0, 4)}`
}

const juta = (n: number) => {
  const v = n / 1_000_000
  return Number.isInteger(v) ? String(v) : v.toFixed(1).replace(".", ",")
}

export function formatSalary(salary: JobListing["salary"]): string {
  if (!salary) return "Tidak dicantumkan"
  return salary.min === salary.max ? `Rp${juta(salary.min)} jt/bulan` : `Rp${juta(salary.min)}–${juta(salary.max)} jt/bulan`
}

export function companyInitials(name: string): string {
  const words = name.replace(/^contoh:\s*/i, "").split(/\s+/).filter(Boolean)
  return (words.length > 1 ? words[0][0] + words[1][0] : words[0]?.slice(0, 2) ?? "?").toUpperCase()
}

export type { LocationPref }
