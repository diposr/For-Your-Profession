"use server"

import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { CAREER_TRACK_IDS, getCapstone, getCareerContent } from "@/lib/content"

export interface Submission {
  id: string
  taskId: string
  careerTrack: string
  title: string
  problem: string
  approach: string
  outcome: string
  evidenceUrl: string
  skills: string[]
  isPublic: boolean
  submittedAt: string
  updatedAt: string
}

export type SubmitResult =
  | { ok: true; submission: Submission }
  | { ok: false; error: string; fieldErrors?: Partial<Record<keyof SubmissionInput, string>> }

const httpsUrl = z
  .string()
  .trim()
  .max(500, "Link maksimal 500 karakter.")
  .url("Masukkan link lengkap, mis. https://github.com/…")
  .refine((u) => {
    try {
      return new URL(u).protocol === "https:"
    } catch {
      return false
    }
  }, "Link harus diawali https://")

const submissionSchema = z.object({
  careerTrack: z.enum(CAREER_TRACK_IDS),
  title: z.string().trim().min(3, "Judul minimal 3 karakter.").max(120, "Judul maksimal 120 karakter."),
  problem: z.string().trim().min(10, "Jelaskan masalahnya (min. 10 karakter).").max(1000, "Maksimal 1000 karakter."),
  approach: z.string().trim().min(10, "Jelaskan pendekatanmu (min. 10 karakter).").max(2000, "Maksimal 2000 karakter."),
  outcome: z.string().trim().min(10, "Jelaskan hasilnya (min. 10 karakter).").max(1000, "Maksimal 1000 karakter."),
  evidenceUrl: httpsUrl,
  skills: z.array(z.string()).min(1, "Pilih minimal 1 skill.").max(10),
})

export type SubmissionInput = z.input<typeof submissionSchema>

type Row = {
  id: string
  task_id: string
  career_track: string
  title: string
  problem: string | null
  approach: string | null
  outcome: string | null
  evidence_url: string
  skills: string[]
  is_public: boolean
  submitted_at: string
  updated_at: string
}

function toSubmission(r: Row): Submission {
  return {
    id: r.id,
    taskId: r.task_id,
    careerTrack: r.career_track,
    title: r.title,
    problem: r.problem ?? "",
    approach: r.approach ?? "",
    outcome: r.outcome ?? "",
    evidenceUrl: r.evidence_url,
    skills: r.skills,
    isPublic: r.is_public,
    submittedAt: r.submitted_at,
    updatedAt: r.updated_at,
  }
}

const COLUMNS =
  "id, task_id, career_track, title, problem, approach, outcome, evidence_url, skills, is_public, submitted_at, updated_at"

/**
 * Creates or updates the signed-in user's Capstone submission for a track.
 * - user_id comes from the server session, never from the client
 * - task_id is derived from the track, so clients can't attach work to other tasks
 * - skills are restricted to the track's skill list
 * - visibility (is_public) is not touched here; new entries start private
 * Also records the Capstone task as completed.
 */
export async function submitCapstone(input: unknown): Promise<SubmitResult> {
  const parsed = submissionSchema.safeParse(input)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form")
      fieldErrors[key] ??= issue.message
    }
    return { ok: false, error: "Periksa kembali isian kamu.", fieldErrors }
  }
  const data = parsed.data

  const capstone = getCapstone(data.careerTrack)
  if (!capstone) return { ok: false, error: "Capstone tidak ditemukan untuk jalur ini." }

  const allowedSkills = new Set(getCareerContent(data.careerTrack).topSkills)
  const skills = [...new Set(data.skills)].filter((s) => allowedSkills.has(s))
  if (skills.length === 0) {
    return { ok: false, error: "Periksa kembali isian kamu.", fieldErrors: { skills: "Pilih minimal 1 skill." } }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Sesi berakhir. Silakan masuk lagi." }

  const { data: row, error } = await supabase
    .from("submissions")
    .upsert(
      {
        user_id: user.id,
        career_track: data.careerTrack,
        task_id: capstone.taskId,
        title: data.title,
        problem: data.problem,
        approach: data.approach,
        outcome: data.outcome,
        evidence_url: data.evidenceUrl,
        skills,
      },
      { onConflict: "user_id,task_id" }
    )
    .select(COLUMNS)
    .single()

  if (error || !row) {
    console.error("[FYP] submitCapstone failed:", error?.message)
    return { ok: false, error: "Gagal menyimpan karya. Coba lagi." }
  }

  const { error: completionError } = await supabase
    .from("task_completions")
    .upsert(
      { user_id: user.id, task_id: capstone.taskId },
      { onConflict: "user_id,task_id", ignoreDuplicates: true }
    )
  if (completionError) {
    // Non-fatal: the work is saved; the client also marks the task done.
    console.error("[FYP] capstone completion failed:", completionError.message)
  }

  return { ok: true, submission: toSubmission(row as Row) }
}

/** The signed-in user's submission for a task, or null. */
export async function getMySubmission(taskId: string): Promise<Submission | null> {
  if (typeof taskId !== "string" || !/^[a-z]+-d[0-9]+-t[0-9]+$/.test(taskId)) return null
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase
    .from("submissions")
    .select(COLUMNS)
    .eq("user_id", user.id)
    .eq("task_id", taskId)
    .maybeSingle()
  return data ? toSubmission(data as Row) : null
}

/** All of the signed-in user's submissions, newest first. */
export async function listMySubmissions(): Promise<Submission[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []
  const { data, error } = await supabase
    .from("submissions")
    .select(COLUMNS)
    .eq("user_id", user.id)
    .order("submitted_at", { ascending: false })
  if (error) {
    console.error("[FYP] listMySubmissions failed:", error.message)
    throw new Error("Gagal memuat portofolio.")
  }
  return (data as Row[]).map(toSubmission)
}

const visibilitySchema = z.object({ id: z.string().uuid(), isPublic: z.boolean() })

/**
 * Marks one of the user's entries as shown/hidden on their public portfolio.
 * It is only visible to others once the profile itself is published (P0-8).
 */
export async function setSubmissionVisibility(
  input: unknown
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = visibilitySchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "Permintaan tidak valid." }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Sesi berakhir. Silakan masuk lagi." }

  const { data, error } = await supabase
    .from("submissions")
    .update({ is_public: parsed.data.isPublic })
    .eq("id", parsed.data.id)
    .eq("user_id", user.id)
    .select("id")
  if (error || !data?.length) {
    if (error) console.error("[FYP] setSubmissionVisibility failed:", error.message)
    return { ok: false, error: "Gagal mengubah visibilitas. Coba lagi." }
  }
  return { ok: true }
}
