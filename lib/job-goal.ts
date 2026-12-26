/**
 * The learner's target job: the starting point of the whole journey
 * (job input → skill mapping → feed → job discovery → apply).
 *
 * Stored like level/goal (lib/learner-persistence.ts):
 *  - signed in: Supabase user_metadata under one key, `fyp_job`
 *  - local mode: localStorage, scoped to the local profile
 *  - demo mode: memory only
 *
 * Privacy: a pasted job description is analysed on the device and only the
 * resulting competency ids are kept. The text itself is never stored or sent.
 *
 * Pure module: no React, no browser APIs, so it can be unit tested.
 */
import { normalizeCompetencyIds } from "@/lib/competencies"
import type { CareerTrackId } from "@/lib/content"
import { SAVE_ERRORS, classifySaveError, type AuthUpdater, type StorageLike } from "@/lib/learner-persistence"
import { defaultRoleForTrack, isCareerTrack, resolveRole, roleById, sanitizeJobTitle, type Role, type RoleId } from "@/lib/roles"

export type EmploymentType = "full-time" | "internship" | "contract" | "part-time"
export type WorkMode = "onsite" | "hybrid" | "remote"
export type LocationPref =
  | "any"
  | "jabodetabek"
  | "bandung"
  | "yogyakarta"
  | "semarang"
  | "surabaya"
  | "medan"
  | "makassar"
  | "bali"

export const EMPLOYMENT_OPTIONS: { id: EmploymentType; label: string }[] = [
  { id: "full-time", label: "Full-time" },
  { id: "internship", label: "Magang" },
  { id: "contract", label: "Kontrak" },
  { id: "part-time", label: "Paruh waktu" },
]

export const WORK_MODE_OPTIONS: { id: WorkMode; label: string }[] = [
  { id: "onsite", label: "Di kantor" },
  { id: "hybrid", label: "Hybrid" },
  { id: "remote", label: "Remote" },
]

/** Regions, not addresses: enough to filter jobs, nothing more personal. */
export const LOCATION_OPTIONS: { id: LocationPref; label: string }[] = [
  { id: "any", label: "Di mana saja" },
  { id: "jabodetabek", label: "Jabodetabek" },
  { id: "bandung", label: "Bandung" },
  { id: "yogyakarta", label: "Yogyakarta" },
  { id: "semarang", label: "Semarang" },
  { id: "surabaya", label: "Surabaya" },
  { id: "medan", label: "Medan" },
  { id: "makassar", label: "Makassar" },
  { id: "bali", label: "Bali" },
]

export interface JobGoal {
  /** What the learner typed (sanitized), e.g. "Junior Data Analyst". */
  title: string
  roleId: RoleId
  track: CareerTrackId
  /** Competency ids found in a pasted job description (empty = none pasted). */
  jdSkills: string[]
  location: LocationPref
  workModes: WorkMode[]
  employmentTypes: EmploymentType[]
}

export type JobGoalSaveResult = { ok: true; goal: JobGoal } | { ok: false; error: string }

const pick = <T extends string>(options: { id: T }[], values: unknown): T[] => {
  const list = Array.isArray(values) ? values : []
  return options.map((o) => o.id).filter((id) => list.includes(id))
}

/** Validates stored or remote data; anything malformed is "no goal" (null). */
export function readJobGoal(input: unknown): JobGoal | null {
  if (!input || typeof input !== "object") return null
  const raw = input as Record<string, unknown>
  const role = roleById(raw.roleId)
  const title = sanitizeJobTitle(raw.title)
  if (!role || !title) return null
  // The track always follows the role (a manual pick saves that track's default role).
  const track = role.track
  const location = LOCATION_OPTIONS.some((o) => o.id === raw.location) ? (raw.location as LocationPref) : "any"
  return {
    title,
    roleId: role.id,
    track,
    jdSkills: normalizeCompetencyIds(track, Array.isArray(raw.jdSkills) ? raw.jdSkills : []),
    location,
    workModes: pick(WORK_MODE_OPTIONS, raw.workModes),
    employmentTypes: pick(EMPLOYMENT_OPTIONS, raw.employmentTypes),
  }
}

export function jobGoalFromMetadata(metadata: unknown): JobGoal | null {
  if (!metadata || typeof metadata !== "object") return null
  return readJobGoal((metadata as Record<string, unknown>).fyp_job)
}

/**
 * For accounts that chose a track before target jobs existed: a goal derived
 * from the track, used for the Feed until they set their own. Never saved.
 */
export function derivedJobGoal(track: string | null | undefined): JobGoal {
  const role = defaultRoleForTrack(track)
  return {
    title: role.title,
    roleId: role.id,
    track: isCareerTrack(track) ? track : role.track,
    jdSkills: [],
    location: "any",
    workModes: [],
    employmentTypes: [],
  }
}

/** Serialized form, identical for metadata and localStorage. */
function serialize(goal: JobGoal): Record<string, unknown> | null {
  const clean = readJobGoal(goal)
  return clean ? { ...clean } : null
}

export function sameJobGoal(a: JobGoal | null, b: JobGoal | null): boolean {
  return JSON.stringify(a && serialize(a)) === JSON.stringify(b && serialize(b))
}

export async function saveAccountJobGoal(auth: AuthUpdater, goal: JobGoal, online = true): Promise<JobGoalSaveResult> {
  const data = serialize(goal)
  if (!data) return { ok: false, error: SAVE_ERRORS.generic }
  try {
    const { data: res, error } = await auth.updateUser({ data: { fyp_job: data } })
    if (error) return { ok: false, error: classifySaveError(error, online) }
    return { ok: true, goal: jobGoalFromMetadata(res?.user?.user_metadata) ?? readJobGoal(data)! }
  } catch (error) {
    return { ok: false, error: classifySaveError(error, online) }
  }
}

// ============================================================
// Draft (what the job input form edits)
// ============================================================
export interface JobDraft {
  title: string
  /** Track picked by hand when the typed title matches no role. */
  manualTrack: CareerTrackId | null
  /** Pasted job description: analysed on the device, never stored. */
  jd: string
  location: LocationPref
  workModes: WorkMode[]
  employmentTypes: EmploymentType[]
}

export const EMPTY_DRAFT: JobDraft = { title: "", manualTrack: null, jd: "", location: "any", workModes: [], employmentTypes: [] }

export function draftFromGoal(goal: JobGoal | null): JobDraft {
  if (!goal) return EMPTY_DRAFT
  const match = resolveRole(goal.title)
  return {
    title: goal.title,
    // Keep the saved track for titles that only resolved through a manual pick.
    manualTrack: match ? null : goal.track,
    jd: "",
    location: goal.location,
    workModes: [...goal.workModes],
    employmentTypes: [...goal.employmentTypes],
  }
}

export interface DraftResolution {
  role: Role | null
  track: CareerTrackId | null
  /** The typed title matched a known role (vs. a manual track pick). */
  matched: boolean
  /** Typed something that matches no role and no track was picked yet. */
  needsTrackChoice: boolean
}

export function resolveDraft(draft: JobDraft): DraftResolution {
  const title = sanitizeJobTitle(draft.title)
  if (!title) return { role: null, track: null, matched: false, needsTrackChoice: false }
  const match = resolveRole(title)
  if (match) return { role: match.role, track: match.role.track, matched: true, needsTrackChoice: false }
  if (draft.manualTrack) {
    const role = defaultRoleForTrack(draft.manualTrack)
    return { role, track: draft.manualTrack, matched: false, needsTrackChoice: false }
  }
  return { role: null, track: null, matched: false, needsTrackChoice: true }
}

/**
 * The goal to save. `jdSkills` comes from analysing draft.jd; pass null to
 * keep the previous goal's skills (no new job description pasted, same track).
 */
export function goalFromDraft(draft: JobDraft, jdSkills: readonly string[] | null, previous: JobGoal | null = null): JobGoal | null {
  const { role, track } = resolveDraft(draft)
  const title = sanitizeJobTitle(draft.title)
  if (!role || !track || !title) return null
  const skills = jdSkills ?? (previous && previous.track === track ? previous.jdSkills : [])
  return readJobGoal({
    title,
    roleId: role.id,
    track,
    jdSkills: [...skills],
    location: draft.location,
    workModes: draft.workModes,
    employmentTypes: draft.employmentTypes,
  })
}

export const jobGoalStorageKey = (scope: string) => `fyp-job-goal:${scope}`

export function readStoredJobGoal(storage: StorageLike, scope: string): JobGoal | null {
  try {
    const raw = storage.getItem(jobGoalStorageKey(scope))
    return raw ? readJobGoal(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

export function writeStoredJobGoal(storage: StorageLike, scope: string, goal: JobGoal): JobGoalSaveResult {
  const data = serialize(goal)
  if (!data) return { ok: false, error: SAVE_ERRORS.generic }
  try {
    storage.setItem(jobGoalStorageKey(scope), JSON.stringify(data))
    return { ok: true, goal: readJobGoal(data)! }
  } catch {
    return { ok: false, error: SAVE_ERRORS.generic }
  }
}
