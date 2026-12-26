/**
 * Mini work challenges: a small, realistic task with fictional data, done in
 * a few minutes inside the app (read a table, compute one number, interpret
 * a chart, write one recommendation).
 *
 * Completing one marks its competencies as "practiced". It is practice with
 * made-up data, not work experience, and the score is not a readiness score.
 * The written recommendation is self-checked against a checklist; FYP does
 * not grade it, store it, or send it anywhere.
 *
 * Pure module: no React, no browser APIs, so it can be unit tested.
 */
export interface ChallengeRow {
  month: string
  orders: number
  /** Revenue in millions of rupiah. */
  revenueMillions: number
}

export type ChallengeQuestion =
  | { id: string; kind: "choice"; prompt: string; options: readonly string[]; answer: number; explanation: string; chart?: "orders" }
  | { id: string; kind: "number"; prompt: string; unit: string; answer: number; tolerance: number; explanation: string }
  | { id: string; kind: "text"; prompt: string; minChars: number; checklist: readonly string[]; example: string }

export interface WorkChallenge {
  id: string
  track: string
  title: string
  /** One paragraph from the fictional "manager". */
  brief: string
  context: string
  data: readonly ChallengeRow[]
  questions: readonly ChallengeQuestion[]
  competencies: readonly string[]
  estimatedMinutes: number
}

export const CHALLENGES: readonly WorkChallenge[] = [
  {
    id: "wc-da-1",
    track: "data-analyst",
    title: "Pesanan toko online turun. Benarkah krisis?",
    brief:
      "Halo! Aku manajer toko online kita. Pesanan Desember jauh lebih sedikit dibanding Agustus, dan aku khawatir. Tolong cek datanya, lalu kasih satu rekomendasi singkat.",
    context:
      "Toko online fiktif yang menjual buku dan alat tulis sekolah. Tahun ajaran baru dimulai pertengahan Juli. Semua angka di sini dibuat untuk latihan.",
    data: [
      { month: "Jul", orders: 820, revenueMillions: 61.5 },
      { month: "Agu", orders: 1140, revenueMillions: 88.92 },
      { month: "Sep", orders: 760, revenueMillions: 57.0 },
      { month: "Okt", orders: 700, revenueMillions: 53.2 },
      { month: "Nov", orders: 690, revenueMillions: 55.2 },
      { month: "Des", orders: 640, revenueMillions: 54.4 },
    ],
    questions: [
      {
        id: "trend",
        kind: "choice",
        prompt: "Bagaimana tren jumlah pesanan dari September sampai Desember?",
        options: ["Naik setiap bulan", "Turun setiap bulan", "Naik lalu turun", "Tetap sama"],
        answer: 1,
        explanation: "760 → 700 → 690 → 640: turun setiap bulan, pelan tapi konsisten.",
      },
      {
        id: "aov",
        kind: "number",
        prompt: "Hitung rata-rata nilai pesanan bulan Desember (pendapatan ÷ jumlah pesanan).",
        unit: "ribu rupiah",
        answer: 85,
        tolerance: 1,
        explanation: "Rp54,4 juta ÷ 640 pesanan = Rp85 ribu. Bandingkan dengan September: Rp57 juta ÷ 760 = Rp75 ribu. Pesanan turun, tapi nilai per pesanan naik.",
      },
      {
        id: "chart",
        kind: "choice",
        chart: "orders",
        prompt: "Manajer bilang: \"Pesanan Desember anjlok 44% dari Agustus, ini krisis!\" Tanggapan mana yang paling didukung chart?",
        options: [
          "Setuju. Turun 44% berarti harus segera ditangani.",
          "Agustus kemungkinan puncak musiman (tahun ajaran baru). Bandingkan dengan bulan yang sebanding: September–Desember turun sekitar 16%, tetap perlu dicek.",
          "Pesanan sebenarnya naik, karena pendapatan November lebih tinggi dari Oktober.",
          "Chart ini tidak bisa dipakai untuk menyimpulkan apa pun.",
        ],
        answer: 1,
        explanation:
          "Membandingkan dengan bulan puncak membuat penurunan terlihat dramatis. Dari September (760) ke Desember (640) turunnya sekitar 16%. Itu tetap sinyal yang perlu dicari penyebabnya, tapi bukan 44%.",
      },
      {
        id: "recommendation",
        kind: "text",
        prompt: "Tulis satu rekomendasi untuk manajer (1–3 kalimat).",
        minChars: 40,
        checklist: [
          "Menyebut angka dari data",
          "Menyarankan tindakan yang spesifik",
          "Menyebut cara mengukur hasilnya",
        ],
        example:
          "Pesanan turun sekitar 16% dari September ke Desember, tapi nilai rata-rata pesanan naik dari Rp75 rb ke Rp85 rb. Coba promo paket hemat untuk pelanggan yang terakhir belanja di Agustus, lalu pantau jumlah pesanan ulang per minggu selama 4 minggu.",
      },
    ],
    competencies: ["excel-sheets", "data-interpretation", "data-visualization", "analytical-thinking", "problem-solving", "insight-generation", "business-recommendations"],
    estimatedMinutes: 5,
  },
]

export function challengesForTrack(track: string): WorkChallenge[] {
  return CHALLENGES.filter((c) => c.track === track)
}

export function getChallenge(id: string): WorkChallenge | null {
  return CHALLENGES.find((c) => c.id === id) ?? null
}

/** "85", "85,0", "Rp 85 rb", "85.000" (read as thousands when the unit is ribu) → 85. */
export function parseNumberInput(input: string, unit = ""): number | null {
  if (typeof input !== "string") return null
  let s = input.toLowerCase().replace(/rp|ribu|rb|k\b|%|\s/g, "")
  if (!s) return null
  // Indonesian format: "." as thousands separator, "," as decimal.
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "").replace(",", ".")
  else s = s.replace(",", ".")
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null
  let n = Number(s)
  if (unit.startsWith("ribu") && n >= 1000) n = n / 1000
  return Number.isFinite(n) ? n : null
}

export type ChallengeAnswers = Record<string, number | string | undefined>

export interface ChallengeResult {
  /** Auto-graded questions answered correctly. */
  correct: number
  /** Auto-graded questions (the written recommendation is not graded). */
  graded: number
  perQuestion: { id: string; correct: boolean | null }[]
  /** Every question answered (recommendation long enough). */
  complete: boolean
}

export function gradeChallenge(challenge: WorkChallenge, answers: ChallengeAnswers): ChallengeResult {
  const perQuestion = challenge.questions.map((q) => {
    const a = answers[q.id]
    if (q.kind === "choice") return { id: q.id, correct: typeof a === "number" ? a === q.answer : false }
    if (q.kind === "number") {
      const n = typeof a === "string" ? parseNumberInput(a, q.unit) : typeof a === "number" ? a : null
      return { id: q.id, correct: n !== null && Math.abs(n - q.answer) <= q.tolerance }
    }
    return { id: q.id, correct: null }
  })
  const answered = challenge.questions.every((q) => {
    const a = answers[q.id]
    if (q.kind === "text") return typeof a === "string" && a.trim().length >= q.minChars
    if (q.kind === "number") return typeof a === "string" ? a.trim().length > 0 : typeof a === "number"
    return typeof a === "number"
  })
  const graded = perQuestion.filter((p) => p.correct !== null)
  return {
    correct: graded.filter((p) => p.correct).length,
    graded: graded.length,
    perQuestion,
    complete: answered,
  }
}
