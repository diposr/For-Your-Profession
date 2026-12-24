#!/usr/bin/env node
/**
 * Prepares the competition demo account in Supabase.
 *
 *   npm run seed:demo                     # ready for a LIVE capstone submit
 *   npm run seed:demo -- --with-capstone  # also publish a finished capstone (backup account)
 *
 * What it does (idempotent — safe to run before every rehearsal):
 *   1. Signs in as DEMO_EMAIL (or signs up if the account doesn't exist yet)
 *   2. Sets name / headline / bio, Data Analyst track, slug, and publishes the profile
 *   3. Marks Data Analyst quest Days 1–6 as completed
 *   4. Default: removes the Day 7 capstone submission + completion so it can be submitted live
 *      --with-capstone: upserts a published capstone instead (needs DEMO_EVIDENCE_URL)
 *
 * Reads from .env.local (never commit it):
 *   NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY   (required)
 *   DEMO_EMAIL, DEMO_PASSWORD                                        (required)
 *   DEMO_NAME, DEMO_SLUG, DEMO_HEADLINE, DEMO_BIO, DEMO_EVIDENCE_URL (optional)
 *
 * Uses only the public key and normal RLS — it can only touch the demo account itself.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { createClient } from "@supabase/supabase-js"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const envFile = path.join(root, ".env.local")
if (fs.existsSync(envFile)) process.loadEnvFile(envFile)

const args = new Set(process.argv.slice(2))
const withCapstone = args.has("--with-capstone")

const env = (name, fallback) => {
  const v = process.env[name]?.trim()
  if (v) return v
  if (fallback !== undefined) return fallback
  console.error(`✗ Missing ${name} in .env.local`)
  process.exit(1)
}

const url = env("NEXT_PUBLIC_SUPABASE_URL")
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() || env("NEXT_PUBLIC_SUPABASE_ANON_KEY")
const email = env("DEMO_EMAIL")
const password = env("DEMO_PASSWORD")
const name = env("DEMO_NAME", "Rina Pratama")
const slug = env("DEMO_SLUG", "rina-pratama")
const headline = env("DEMO_HEADLINE", "Aspiring Data Analyst · SQL & Tableau")
const bio = env(
  "DEMO_BIO",
  "Mahasiswa tingkat akhir yang belajar analisis data lewat FYP. Fokus pada SQL, visualisasi, dan menerjemahkan data menjadi rekomendasi bisnis."
)

const TRACK = "data-analyst"
const CAPSTONE_TASK = "da-d7-t1"

// Day 1–6 task IDs, read from the app's own content so they never drift.
const content = fs.readFileSync(path.join(root, "lib", "content.ts"), "utf8")
const dayTasks = [...new Set([...content.matchAll(/id: "(da-d[1-6]-t\d+)"/g)].map((m) => m[1]))]
if (dayTasks.length === 0) {
  console.error("✗ Could not find Data Analyst tasks in lib/content.ts")
  process.exit(1)
}

// Node 20 has no global WebSocket; this script never uses realtime, so a stub is enough.
const realtime = globalThis.WebSocket ? {} : { transport: class NoWebSocket {} }
const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
  realtime,
})

const fail = (step, error) => {
  console.error(`✗ ${step}: ${error?.message ?? error}`)
  process.exit(1)
}

// 1. Sign in (or create the account once)
let { data: auth, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
if (signInError) {
  if (!/invalid login credentials/i.test(signInError.message)) fail("Sign in", signInError)
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: name } },
  })
  if (error) fail("Sign up", error)
  if (!data.session) fail("Sign up", "no session returned — turn off 'Confirm email' in Supabase Auth settings")
  auth = data
  console.log("• Created demo account")
} else {
  console.log("• Signed in to existing demo account")
}
const userId = auth.user.id

// 2. Profile
{
  const { error } = await supabase
    .from("profiles")
    .upsert(
      { id: userId, display_name: name, headline, bio, career_track: TRACK, slug, is_public: true },
      { onConflict: "id" }
    )
  if (error) {
    if (error.code === "23505") fail("Profile", `slug "${slug}" is taken by another account — set DEMO_SLUG`)
    fail("Profile", error)
  }
  console.log(`• Profile published as /p/${slug}`)
}

// 3. Days 1–6 completed
{
  const rows = dayTasks.map((task_id) => ({ user_id: userId, task_id }))
  const { error } = await supabase
    .from("task_completions")
    .upsert(rows, { onConflict: "user_id,task_id", ignoreDuplicates: true })
  if (error) fail("Quest progress", error)
  console.log(`• Days 1–6 completed (${dayTasks.length} tasks)`)
}

// 4. Capstone
if (withCapstone) {
  const evidence = env("DEMO_EVIDENCE_URL")
  if (!evidence.startsWith("https://")) fail("Capstone", "DEMO_EVIDENCE_URL must start with https://")
  const { error } = await supabase.from("submissions").upsert(
    {
      user_id: userId,
      career_track: TRACK,
      task_id: CAPSTONE_TASK,
      title: "Analisis Repeat Purchase E-commerce Brasil",
      problem:
        "Kategori produk mana yang paling banyak mendorong pembelian ulang, dan di mana peluang retensi terbesar?",
      approach:
        "Memuat dataset publik Olist ke PostgreSQL, menulis 5 query SQL (JOIN, CTE, window function) untuk menghitung repeat rate per kategori dan wilayah, lalu memvisualisasikan hasilnya.",
      outcome:
        "Elektronik punya repeat rate terendah meski volumenya tinggi. Rekomendasi: kampanye aksesori pasca-pembelian 30 hari setelah transaksi pertama.",
      evidence_url: evidence,
      skills: ["SQL", "Tableau", "Statistics"],
      is_public: true,
    },
    { onConflict: "user_id,task_id" }
  )
  if (error) fail("Capstone", error)
  const { error: doneError } = await supabase
    .from("task_completions")
    .upsert({ user_id: userId, task_id: CAPSTONE_TASK }, { onConflict: "user_id,task_id", ignoreDuplicates: true })
  if (doneError) fail("Capstone completion", doneError)
  console.log("• Capstone published (backup mode)")
} else {
  const { error } = await supabase.from("submissions").delete().eq("user_id", userId).eq("task_id", CAPSTONE_TASK)
  if (error) fail("Reset capstone", error)
  const { error: doneError } = await supabase
    .from("task_completions")
    .delete()
    .eq("user_id", userId)
    .like("task_id", "da-d7-%")
  if (doneError) fail("Reset Day 7", doneError)
  console.log("• Day 7 reset — capstone ready to submit live")
}

await supabase.auth.signOut()
console.log(`\n✓ Demo account ready. Public page: <your site>/p/${slug}`)
