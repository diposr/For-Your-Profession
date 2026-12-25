/**
 * Job Portal search links. FYP does not scrape, filter or partner with these
 * sites: each link opens the site's own public search. Pure, for unit tests.
 */
import type { LearnerGoal } from "@/lib/learner"

export type JobLevel = "intern" | "entry" | "experienced"

/** LinkedIn's experience filter (f_E): 1 Internship, 2 Entry level, 3 Associate, 4 Mid-Senior. */
export const JOB_LEVEL_OPTIONS: { id: JobLevel; label: string; linkedin: number[] }[] = [
  { id: "intern", label: "Magang", linkedin: [1] },
  { id: "entry", label: "Entry level", linkedin: [2] },
  { id: "experienced", label: "Berpengalaman", linkedin: [3, 4] },
]

/**
 * Starting selection for a goal (the learner can change it). No goal = no
 * filter. "Berpengalaman" is only applied where the site supports it (LinkedIn).
 */
export function jobLevelsForGoal(goal: LearnerGoal | null | undefined): JobLevel[] {
  switch (goal) {
    case "mulai-karier":
      return ["intern", "entry"]
    case "pindah-karier":
      return ["entry"]
    case "kembang-karier":
      return ["experienced"]
    default:
      return []
  }
}

/** Deduplicated, in option order, so links are deterministic. */
export function normalizeJobLevels(levels: readonly JobLevel[]): JobLevel[] {
  return JOB_LEVEL_OPTIONS.map((o) => o.id).filter((id) => levels.includes(id))
}

export function toggleJobLevel(levels: readonly JobLevel[], level: JobLevel): JobLevel[] {
  return normalizeJobLevels(levels.includes(level) ? levels.filter((l) => l !== level) : [...levels, level])
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

/** Sites without a level filter: add "intern" only when Magang is the sole choice. */
const keyword = (role: string, levels: readonly JobLevel[]) =>
  levels.length === 1 && levels[0] === "intern" ? `${role} intern` : role

export interface JobPlatform {
  id: string
  name: string
  note: string
  /** True when the site's link applies the level selection as a filter. */
  filtersLevel: boolean
  url: (role: string, levels: readonly JobLevel[]) => string
}

export const JOB_PLATFORMS: JobPlatform[] = [
  {
    id: "linkedin",
    name: "LinkedIn",
    note: "Paling banyak lowongan perusahaan besar & startup",
    filtersLevel: true,
    url: (role, levels) => {
      const codes = normalizeJobLevels(levels).flatMap((l) => JOB_LEVEL_OPTIONS.find((o) => o.id === l)!.linkedin)
      const filter = codes.length ? `&f_E=${encodeURIComponent(codes.join(","))}` : ""
      return `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(role)}&location=Indonesia${filter}`
    },
  },
  {
    id: "glints",
    name: "Glints",
    note: "Banyak startup Indonesia & program magang",
    filtersLevel: false,
    url: (role, levels) =>
      `https://glints.com/id/opportunities/jobs/explore?keyword=${encodeURIComponent(keyword(role, levels))}&country=ID&locationName=All+Cities%2FProvinces`,
  },
  {
    id: "jobstreet",
    name: "JobStreet",
    note: "Lowongan dari berbagai industri di seluruh Indonesia",
    filtersLevel: false,
    url: (role, levels) => `https://id.jobstreet.com/id/${slug(keyword(role, levels))}-jobs`,
  },
  {
    id: "kalibrr",
    name: "Kalibrr",
    note: "Fokus talenta muda & fresh graduate",
    filtersLevel: false,
    url: (role, levels) => `https://www.kalibrr.com/id-ID/home/te/${slug(keyword(role, levels))}/1`,
  },
]
