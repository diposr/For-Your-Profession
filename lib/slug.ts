/**
 * Public portfolio slug rules. Must match the `profiles.slug` check
 * constraint in supabase/migrations.
 */
export const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/

export const RESERVED_SLUGS = new Set([
  "admin", "api", "app", "p", "login", "signup", "settings", "portfolio", "fyp", "support",
])

export function slugError(slug: string): string | null {
  if (slug.length < 3) return "Minimal 3 karakter."
  if (slug.length > 40) return "Maksimal 40 karakter."
  if (!SLUG_PATTERN.test(slug)) return "Gunakan huruf kecil, angka, dan tanda hubung (tidak di awal/akhir)."
  if (RESERVED_SLUGS.has(slug)) return "Alamat ini tidak bisa dipakai."
  return null
}

/** "Rina Analyst!" → "rina-analyst" */
export function suggestSlug(name: string): string {
  const base = name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "") // strip accents left by NFKD (é → e)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "")
  return base.length >= 3 && !RESERVED_SLUGS.has(base) ? base : ""
}
