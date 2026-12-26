"use client"

/**
 * Browser side of product analytics. Events are batched and posted to
 * /api/events, which validates them again and stores them (see
 * app/api/events/route.ts). Nothing is sent in demo mode (?demo=1), or when
 * NEXT_PUBLIC_FYP_ANALYTICS=off.
 *
 * Identity: a random per-browser id (anonId) only. The server attaches the
 * signed-in user id from the session cookie; the client never sends one.
 */
import {
  attributionFromParams,
  attributionProps,
  isReturnVisit,
  makeReferralCode,
  sanitizeProps,
  type Attribution,
  type EventName,
  type EventProps,
} from "@/lib/analytics"
import { todayISO } from "@/lib/jobs"

const ANON_KEY = "fyp-anon-id"
const ATTRIBUTION_KEY = "fyp-attribution"
const LAST_VISIT_KEY = "fyp-last-visit"
const REFERRAL_KEY = "fyp-referral-code"
const SESSION_KEY = "fyp-session-landed"

type Mode = "cloud" | "local" | "demo"

let enabled = false
let mode: Mode = "local"
let anonId = ""
let context: EventProps = {}
const queue: { name: EventName; props: EventProps; anonId: string; at: string }[] = []
let timer: ReturnType<typeof setTimeout> | null = null
let attribution: Attribution = {}

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage
  } catch {
    return null
  }
}

function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID()
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
    (+c ^ (Math.floor(Math.random() * 256) & (15 >> (+c / 4)))).toString(16)
  )
}

function flush() {
  if (timer) clearTimeout(timer)
  timer = null
  if (!queue.length) return
  const batch = queue.splice(0, 20)
  const body = JSON.stringify({ events: batch })
  try {
    const sent = typeof navigator !== "undefined" && navigator.sendBeacon?.("/api/events", new Blob([body], { type: "application/json" }))
    if (!sent) void fetch("/api/events", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {})
  } catch {
    // Analytics must never break the app.
  }
  if (queue.length) flush()
}

/**
 * Call once on app start. Returns the first-touch attribution (for prefilling
 * a campus code) and whether this visit counts as a return visit.
 */
export function initAnalytics(nextMode: Mode): { attribution: Attribution; returning: boolean; isNewSession: boolean } {
  mode = nextMode
  enabled = nextMode !== "demo" && process.env.NEXT_PUBLIC_FYP_ANALYTICS !== "off" && typeof window !== "undefined"
  const s = storage()
  anonId = s?.getItem(ANON_KEY) ?? ""
  if (!/^[0-9a-f-]{36}$/i.test(anonId)) {
    anonId = uuid()
    s?.setItem(ANON_KEY, anonId)
  }

  // First touch wins; a later link with a referral code is still recorded as an event.
  const fromUrl = typeof window === "undefined" ? {} : attributionFromParams(new URLSearchParams(window.location.search))
  let stored: Attribution = {}
  try {
    stored = JSON.parse(s?.getItem(ATTRIBUTION_KEY) ?? "{}") ?? {}
  } catch {
    stored = {}
  }
  attribution = Object.keys(stored).length ? { ...stored, campus_code: fromUrl.campus_code ?? stored.campus_code } : fromUrl
  try {
    if (!Object.keys(stored).length && Object.keys(fromUrl).length) s?.setItem(ATTRIBUTION_KEY, JSON.stringify(fromUrl))
  } catch {
    /* blocked storage */
  }
  context = { ...attributionProps(attribution), mode: nextMode }

  const today = todayISO()
  const last = s?.getItem(LAST_VISIT_KEY) ?? null
  const returning = isReturnVisit(last, today)
  try {
    s?.setItem(LAST_VISIT_KEY, today)
  } catch {
    /* blocked storage */
  }
  let isNewSession = true
  try {
    isNewSession = sessionStorage.getItem(SESSION_KEY) !== "1"
    sessionStorage.setItem(SESSION_KEY, "1")
  } catch {
    /* blocked storage */
  }

  if (typeof window !== "undefined") {
    window.addEventListener("pagehide", flush)
    if (fromUrl.referral_code) track("referral_received", { referral_code: fromUrl.referral_code })
  }
  return { attribution, returning, isNewSession }
}

/** Adds context (e.g. role, cohort) to every later event. Only whitelisted keys are kept. */
export function setAnalyticsContext(next: EventProps) {
  context = sanitizeProps({ ...context, ...next })
}

export function track(name: EventName, props: EventProps = {}) {
  const event = { name, props: sanitizeProps({ ...context, ...props }), anonId, at: new Date().toISOString() }
  if (process.env.NODE_ENV === "development") console.debug("[FYP analytics]", enabled ? "send" : "skip", name, event.props)
  if (!enabled || !anonId) return
  queue.push(event)
  if (queue.length >= 10) flush()
  else if (!timer) timer = setTimeout(flush, 1500)
}

/** This browser's referral code (random, stored locally), for "Ajak teman" links. */
export function referralCode(): string {
  const s = storage()
  const existing = s?.getItem(REFERRAL_KEY)
  if (existing && /^[a-z0-9]{8}$/.test(existing)) return existing
  const code = makeReferralCode()
  try {
    s?.setItem(REFERRAL_KEY, code)
  } catch {
    /* blocked storage: a new code next time */
  }
  return code
}

export function analyticsMode(): Mode {
  return mode
}
