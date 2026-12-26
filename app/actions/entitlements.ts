"use server"

import { createClient } from "@/lib/supabase/server"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { accessLevel, entitlementStatus, normalizeCohortCode, type Entitlement, type EntitlementType } from "@/lib/billing"

/**
 * Access checks run here, on the server, with the signed-in user's session:
 * the user id comes from the session cookie and RLS only returns that user's
 * rows. The browser can display the result but cannot grant itself access.
 */

export interface MyAccess {
  /** false = not signed in, Supabase off, or the entitlements migration is not applied yet. */
  available: boolean
  level: EntitlementType
  entitlements: (Entitlement & { currentStatus: Entitlement["status"] })[]
  cohorts: { id: string; name: string; institutionName: string | null; endsAt: string }[]
}

const NONE: MyAccess = { available: false, level: "free", entitlements: [], cohorts: [] }

const missingTable = (error: { code?: string; message: string }) =>
  error.code === "42P01" || error.code === "PGRST205" || /does not exist|schema cache/i.test(error.message)

export async function getMyAccess(): Promise<MyAccess> {
  if (!isSupabaseConfigured) return NONE
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NONE

  const { data, error } = await supabase
    .from("entitlements")
    .select("id, type, starts_at, expires_at, status, source, cohort_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50)
  if (error) {
    if (!missingTable(error)) console.error("[FYP] getMyAccess failed:", error.code, error.message)
    return NONE
  }

  const now = new Date()
  const entitlements = (data ?? []).map((row) => {
    const e: Entitlement = {
      id: row.id,
      type: row.type,
      startsAt: row.starts_at,
      expiresAt: row.expires_at,
      status: row.status,
      source: row.source,
      cohortId: row.cohort_id,
    }
    return { ...e, currentStatus: entitlementStatus(e, now) }
  })

  const { data: cohortRows } = await supabase.from("cohorts").select("id, name, institution_name, ends_at").limit(10)
  return {
    available: true,
    level: accessLevel(entitlements, now),
    entitlements,
    cohorts: (cohortRows ?? []).map((c) => ({ id: c.id, name: c.name, institutionName: c.institution_name, endsAt: c.ends_at })),
  }
}

export type JoinCohortResult =
  | { ok: true; cohortId: string; cohortName: string; expiresAt: string | null; alreadyMember: boolean }
  | { ok: false; error: string }

const JOIN_ERRORS: Record<string, string> = {
  invalid_code: "Kode tidak valid atau sudah tidak berlaku.",
  cohort_full: "Kuota kelompok ini sudah penuh. Hubungi pengelola program di kampusmu.",
  not_signed_in: "Masuk dulu untuk memakai kode kampus.",
}

/** Joins a campus cohort by invite code. Validation and the grant happen in join_cohort() in the database. */
export async function joinCohort(input: unknown): Promise<JoinCohortResult> {
  const code = normalizeCohortCode(input)
  if (!code) return { ok: false, error: JOIN_ERRORS.invalid_code }
  if (!isSupabaseConfigured) return { ok: false, error: "Kode kampus butuh akun FYP." }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: JOIN_ERRORS.not_signed_in }

  const { data, error } = await supabase.rpc("join_cohort", { p_code: code })
  if (error) {
    if (missingTable(error) || error.code === "PGRST202") return { ok: false, error: "Fitur kode kampus belum aktif." }
    console.error("[FYP] joinCohort failed:", error.code, error.message)
    return { ok: false, error: "Gagal memproses kode. Coba lagi." }
  }
  const res = (data ?? {}) as { ok?: boolean; error?: string; cohort_id?: string; cohort_name?: string; expires_at?: string | null; already_member?: boolean }
  if (!res.ok || !res.cohort_id) return { ok: false, error: JOIN_ERRORS[res.error ?? ""] ?? JOIN_ERRORS.invalid_code }
  return {
    ok: true,
    cohortId: res.cohort_id,
    cohortName: res.cohort_name ?? "Kelompok kampus",
    expiresAt: res.expires_at ?? null,
    alreadyMember: Boolean(res.already_member),
  }
}
