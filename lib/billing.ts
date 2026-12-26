/**
 * Monetization architecture (no payments yet).
 *
 * Model: B2B2C first (a campus or partner gives a cohort access), B2C second
 * (the "FYP Job Ready Pack": one-time, 14 days, no subscription). Prices are
 * experiments to be validated, not decided.
 *
 * What exists today:
 *  - entitlement types and status rules (free / job_ready_pack / campus_access),
 *    validated on the server from the `entitlements` table (RLS: owner read
 *    only; only admins can grant) — see supabase/migrations and
 *    app/actions/entitlements.ts;
 *  - manual beta grants and campus cohort codes;
 *  - an interest screen that shows the experimental prices.
 * What does NOT exist: a payment gateway, a checkout, or any simulated
 * payment. CHECKOUT_ENABLED stays false until a real provider is integrated,
 * and benefits that are not built are flagged `available: false` so the UI
 * never presents them as working.
 *
 * Pure module: no React, no browser APIs, so it can be unit tested.
 */

export type EntitlementType = "free" | "job_ready_pack" | "campus_access"
export type EntitlementStatus = "active" | "expired" | "revoked"
export type EntitlementSource = "beta_grant" | "campus" | "purchase" | "manual"

export interface Entitlement {
  id: string
  type: Exclude<EntitlementType, "free">
  startsAt: string
  /** null = no end date (only for manual grants). */
  expiresAt: string | null
  status: EntitlementStatus
  source: EntitlementSource
  cohortId: string | null
}

/** No payment provider is integrated. Keep false until one is, end to end. */
export const CHECKOUT_ENABLED = false

export type BenefitId = "job-feed" | "apply" | "skill-map" | "mini-challenge" | "challenge-pack" | "practitioner-review" | "cv-review" | "study-plan-14d"

export interface Benefit {
  id: BenefitId
  label: string
  /** false = not built yet; shown as "Belum tersedia", never as working. */
  available: boolean
  /** Who gets it once it exists. */
  tier: "free" | "paid"
}

/** Free forever: discovering jobs and applying on the official page. */
export const FREE_BENEFITS: readonly Benefit[] = [
  { id: "job-feed", label: "Feed belajar sesuai target pekerjaan", available: true, tier: "free" },
  { id: "apply", label: "Lowongan dan tombol Lamar ke halaman resmi", available: true, tier: "free" },
  { id: "skill-map", label: "Peta skill dari lowongan yang kamu tempel", available: true, tier: "free" },
  { id: "mini-challenge", label: "1 tantangan kerja mini", available: true, tier: "free" },
]

export interface Product {
  id: "job_ready_pack"
  name: string
  durationDays: number
  /** Experimental price points in IDR, shown for interest only. */
  priceOptions: readonly number[]
  benefits: readonly Benefit[]
}

/**
 * Experimental price points. Override with NEXT_PUBLIC_FYP_PACK_PRICES
 * ("19000,29000,39000"); invalid values fall back to these.
 */
export const DEFAULT_PACK_PRICES: readonly number[] = [19000, 29000, 39000]

export function parsePriceOptions(input: string | undefined | null): number[] {
  if (!input) return [...DEFAULT_PACK_PRICES]
  const values = input
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n >= 1000 && n <= 10_000_000)
  const unique = [...new Set(values)].sort((a, b) => a - b)
  return unique.length ? unique.slice(0, 5) : [...DEFAULT_PACK_PRICES]
}

export const JOB_READY_PACK: Product = {
  id: "job_ready_pack",
  name: "FYP Job Ready Pack",
  durationDays: 14,
  priceOptions: parsePriceOptions(process.env.NEXT_PUBLIC_FYP_PACK_PRICES),
  benefits: [
    { id: "challenge-pack", label: "Paket tantangan kerja Junior Data Analyst", available: false, tier: "paid" },
    { id: "practitioner-review", label: "Feedback per kriteria dari praktisi", available: false, tier: "paid" },
    { id: "cv-review", label: "Review CV untuk posisi target", available: false, tier: "paid" },
    { id: "study-plan-14d", label: "Rencana persiapan 14 hari", available: false, tier: "paid" },
  ],
}

export function formatRupiah(n: number): string {
  return `Rp${n.toLocaleString("id-ID")}`
}

// ============================================================
// Entitlement rules (shared by the server action and the UI)
// ============================================================
/** Status at a point in time: a stored "active" past its end date is expired. */
export function entitlementStatus(e: Entitlement, now: Date = new Date()): EntitlementStatus {
  if (e.status !== "active") return e.status
  if (new Date(e.startsAt).getTime() > now.getTime()) return "expired"
  if (e.expiresAt && new Date(e.expiresAt).getTime() <= now.getTime()) return "expired"
  return "active"
}

export function activeEntitlements(list: readonly Entitlement[], now: Date = new Date()): Entitlement[] {
  return list.filter((e) => entitlementStatus(e, now) === "active")
}

/**
 * Whether a benefit can be used. Free benefits: always. Paid ones: only when
 * built AND covered by an active pack or campus entitlement.
 */
export function canUseBenefit(benefit: Benefit, list: readonly Entitlement[], now: Date = new Date()): boolean {
  if (!benefit.available) return false
  if (benefit.tier === "free") return true
  return activeEntitlements(list, now).some((e) => e.type === "job_ready_pack" || e.type === "campus_access")
}

/** Highest current access: campus > pack > free. */
export function accessLevel(list: readonly Entitlement[], now: Date = new Date()): EntitlementType {
  const active = activeEntitlements(list, now)
  if (active.some((e) => e.type === "campus_access")) return "campus_access"
  if (active.some((e) => e.type === "job_ready_pack")) return "job_ready_pack"
  return "free"
}

/** Campus/cohort invite codes: 6–24 chars, letters, digits and dashes. */
export function normalizeCohortCode(input: unknown): string | null {
  if (typeof input !== "string") return null
  const code = input.trim().toUpperCase().replace(/\s+/g, "")
  return /^[A-Z0-9-]{6,24}$/.test(code) ? code : null
}
