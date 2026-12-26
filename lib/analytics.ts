/**
 * Product analytics: the event names FYP records and the only properties an
 * event may carry. Shared by the browser sender (lib/analytics-client.ts) and
 * the server route that stores events (app/api/events/route.ts), so both
 * apply the same whitelist.
 *
 * Never put in an event: names, emails, phone numbers, passwords, CV or job
 * description text, free-text answers, or anything typed by the learner.
 * Values are short identifiers only (validated by VALUE_RE).
 *
 * Pure module: no React, no browser APIs, so it can be unit tested.
 */

export const EVENT_NAMES = [
  // acquisition
  "landing_viewed",
  "signup_completed",
  "referral_received",
  // activation
  "job_goal_created",
  "onboarding_completed",
  "feed_activated",
  "first_lesson_completed",
  // skill search (AI skill packs)
  "skill_searched",
  "skill_feed_generated",
  // learning
  "lesson_started",
  "lesson_completed",
  "quiz_submitted",
  "work_challenge_started",
  "work_challenge_completed",
  // job discovery
  "job_card_viewed",
  "job_saved",
  "apply_clicked",
  // monetization (checkout_started / purchase_completed are reserved: there is no checkout yet)
  "job_ready_pack_viewed",
  "pricing_option_selected",
  "checkout_started",
  "purchase_completed",
  // institutional
  "campus_invitation_used",
  "cohort_joined",
  "cohort_activated",
  // retention
  "user_returned",
] as const

export type EventName = (typeof EVENT_NAMES)[number]

/** Events with no emitter in the app today (no payment exists). Kept so the funnel schema is stable. */
export const RESERVED_EVENTS: readonly EventName[] = ["checkout_started", "purchase_completed"]

export function isEventName(value: unknown): value is EventName {
  return typeof value === "string" && (EVENT_NAMES as readonly string[]).includes(value)
}

/**
 * Allowed property keys. Context keys apply to every event; the rest are
 * identifiers of FYP's own content, never user input.
 */
export const PROPERTY_KEYS = [
  // context
  "channel",
  "campaign",
  "referral_code",
  /** The sender's own referral code, so referred visits can be credited to them. */
  "own_ref",
  "role",
  "content_category",
  "cohort_id",
  "package_id",
  "mode",
  // event details
  "content_id",
  "job_id",
  "job_source",
  "sponsored",
  "price_option",
  "score",
  "has_jd",
  "level",
  "goal",
  "result",
] as const

export type PropertyKey = (typeof PROPERTY_KEYS)[number]
export type EventProps = Partial<Record<PropertyKey, string | number | boolean>>

/** Short identifier: letters, digits, - _ . : (no spaces, no @, max 64). */
const VALUE_RE = /^[A-Za-z0-9._:-]{1,64}$/

export function sanitizeProps(input: unknown): EventProps {
  const out: EventProps = {}
  if (!input || typeof input !== "object") return out
  for (const key of PROPERTY_KEYS) {
    const v = (input as Record<string, unknown>)[key]
    if (typeof v === "boolean") out[key] = v
    else if (typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= 1e9) out[key] = Math.round(v * 100) / 100
    else if (typeof v === "string" && VALUE_RE.test(v)) out[key] = v
  }
  return out
}

export interface AnalyticsEvent {
  name: EventName
  props: EventProps
  /** Random per-browser id (not tied to identity) for retention counts. */
  anonId: string
  /** Client clock, informational; the server stores its own timestamp. */
  at: string
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Server-side validation of one posted event; null = reject. */
export function parseEvent(input: unknown): AnalyticsEvent | null {
  if (!input || typeof input !== "object") return null
  const raw = input as Record<string, unknown>
  if (!isEventName(raw.name)) return null
  if (typeof raw.anonId !== "string" || !UUID_RE.test(raw.anonId)) return null
  const at = typeof raw.at === "string" && !Number.isNaN(Date.parse(raw.at)) ? raw.at : new Date().toISOString()
  return { name: raw.name, props: sanitizeProps(raw.props), anonId: raw.anonId.toLowerCase(), at }
}

export const MAX_EVENTS_PER_REQUEST = 20
export const MAX_BODY_BYTES = 16_384

// ============================================================
// Acquisition attribution (first touch)
// ============================================================
export interface Attribution {
  channel?: string
  campaign?: string
  referral_code?: string
  /** A campus code from an invite link; only used to prefill the code field. */
  campus_code?: string
}

const clean = (v: string | null) => {
  if (!v) return undefined
  const s = v.trim().toLowerCase().replace(/\s+/g, "-").slice(0, 64)
  return VALUE_RE.test(s) ? s : undefined
}

/** Reads utm_source / utm_campaign / ref / campus from a landing URL's query string. */
export function attributionFromParams(params: URLSearchParams): Attribution {
  const a: Attribution = {}
  const channel = clean(params.get("utm_source")) ?? (params.get("ref") ? "referral" : undefined)
  const campaign = clean(params.get("utm_campaign"))
  const ref = clean(params.get("ref"))
  const campus = params.get("campus")?.trim().toUpperCase()
  if (channel) a.channel = channel
  if (campaign) a.campaign = campaign
  if (ref) a.referral_code = ref
  if (campus && /^[A-Z0-9-]{6,24}$/.test(campus)) a.campus_code = campus
  return a
}

/** Context properties added to every event (campus code excluded: it is an access secret). */
export function attributionProps(a: Attribution): EventProps {
  return sanitizeProps({ channel: a.channel, campaign: a.campaign, referral_code: a.referral_code })
}

/** 8-character referral code from a random source (not derived from identity). */
export function makeReferralCode(random: () => number = Math.random): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789"
  let code = ""
  for (let i = 0; i < 8; i++) code += alphabet[Math.floor(random() * alphabet.length)]
  return code
}

/** True when the last visit was on an earlier calendar day. */
export function isReturnVisit(lastVisitDay: string | null, today: string): boolean {
  return Boolean(lastVisitDay && /^\d{4}-\d{2}-\d{2}$/.test(lastVisitDay) && lastVisitDay < today)
}
