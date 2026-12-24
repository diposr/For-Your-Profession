"use server"

import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { CAREER_TRACK_IDS } from "@/lib/content"
import { slugError } from "@/lib/slug"

export type ActionResult = { ok: true } | { ok: false; error: string }

const careerTrackSchema = z.enum(CAREER_TRACK_IDS)

/**
 * Saves the signed-in user's career track on their profile.
 * The user ID always comes from the server-side session, never the client.
 */
export async function updateCareerTrack(input: unknown): Promise<ActionResult> {
  const parsed = careerTrackSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "Career track tidak valid." }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Sesi berakhir. Silakan masuk lagi." }

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, career_track: parsed.data }, { onConflict: "id" })

  if (error) {
    console.error("[FYP] updateCareerTrack failed:", error.message)
    return { ok: false, error: "Gagal menyimpan pilihan. Coba lagi." }
  }
  return { ok: true }
}

export interface PortfolioProfile {
  displayName: string
  headline: string
  bio: string
  careerTrack: string | null
  slug: string | null
  isPublic: boolean
}

/** The signed-in user's portfolio identity fields, or null when signed out. */
export async function getMyPortfolioProfile(): Promise<PortfolioProfile | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const { data, error } = await supabase
    .from("profiles")
    .select("display_name, headline, bio, career_track, slug, is_public")
    .eq("id", user.id)
    .maybeSingle()
  if (error || !data) {
    if (error) console.error("[FYP] getMyPortfolioProfile failed:", error.message)
    return null
  }
  return {
    displayName: data.display_name ?? "",
    headline: data.headline ?? "",
    bio: data.bio ?? "",
    careerTrack: data.career_track,
    slug: data.slug,
    isPublic: data.is_public,
  }
}

const identitySchema = z.object({
  displayName: z.string().trim().min(1, "Nama wajib diisi.").max(60, "Nama maksimal 60 karakter."),
  headline: z.string().trim().max(140, "Headline maksimal 140 karakter."),
  bio: z.string().trim().max(600, "Bio maksimal 600 karakter."),
})

export type IdentityInput = z.input<typeof identitySchema>

export type IdentityResult =
  | { ok: true; displayName: string; headline: string; bio: string }
  | { ok: false; error: string; fieldErrors?: Partial<Record<keyof IdentityInput, string>> }

/** Updates name, headline and bio. Plain text only; rendered escaped. */
export async function updatePortfolioIdentity(input: unknown): Promise<IdentityResult> {
  const parsed = identitySchema.safeParse(input)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message
    return { ok: false, error: "Periksa kembali isian kamu.", fieldErrors }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Sesi berakhir. Silakan masuk lagi." }

  const { displayName, headline, bio } = parsed.data
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: displayName, headline: headline || null, bio: bio || null })
    .eq("id", user.id)

  if (error) {
    console.error("[FYP] updatePortfolioIdentity failed:", error.message)
    return { ok: false, error: "Gagal menyimpan profil. Coba lagi." }
  }
  return { ok: true, displayName, headline, bio }
}

const publishSchema = z.object({
  slug: z.string().trim().toLowerCase(),
  isPublic: z.boolean(),
})

export type PublishResult =
  | { ok: true; slug: string; isPublic: boolean }
  | { ok: false; error: string }

/**
 * Sets the public URL slug and publishes / unpublishes the portfolio.
 * Unpublishing keeps the slug so the same link works again later.
 */
export async function publishPortfolio(input: unknown): Promise<PublishResult> {
  const parsed = publishSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "Permintaan tidak valid." }
  const { slug, isPublic } = parsed.data
  const invalid = slugError(slug)
  if (invalid) return { ok: false, error: invalid }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Sesi berakhir. Silakan masuk lagi." }

  const { error } = await supabase
    .from("profiles")
    .update({ slug, is_public: isPublic })
    .eq("id", user.id)

  if (error) {
    if (error.code === "23505") return { ok: false, error: "Alamat ini sudah dipakai orang lain. Coba yang lain." }
    console.error("[FYP] publishPortfolio failed:", error.message)
    return { ok: false, error: "Gagal menyimpan. Coba lagi." }
  }
  return { ok: true, slug, isPublic }
}
