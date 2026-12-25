import { UX_LESSONS } from "@/lib/lessons-ux"
import { DM_LESSONS } from "@/lib/lessons-dm"
import { PM_LESSONS } from "@/lib/lessons-pm"

/**
 * FYP micro-lessons: original, short-form (≈30–60 s) story-style lessons shown
 * full-screen from the Feed. Written by FYP; every feed card has one
 * (Data Analyst here, other tracks in lessons-ux/-dm/-pm.ts).
 * Keyed by FeedItem.id. Cards without a lesson show "segera hadir" on Play.
 */

export interface LessonTable {
  name?: string
  columns: string[]
  rows: string[][]
  /** Row indexes to emphasise (0-based). */
  highlight?: number[]
  /** Row indexes to show as dropped/missing. */
  dim?: number[]
}

export type LessonSlide =
  | { kind: "hook"; text: string; sub?: string }
  | { kind: "point"; heading: string; body: string; example?: string }
  | { kind: "list"; heading: string; items: string[]; ordered?: boolean }
  | { kind: "code"; heading: string; code: string; caption?: string }
  | { kind: "tables"; heading: string; tables: LessonTable[]; caption?: string }
  | { kind: "quiz"; question: string; options: string[]; answer: number; explain: string }

export interface Lesson {
  slides: LessonSlide[]
}

const LESSONS: Record<string, Lesson> = {
  // ------------------------------------------------------------------
  "da-1": {
    slides: [
      { kind: "hook", text: "Datamu ada di dua tabel. Gimana cara gabunginnya?", sub: "SQL JOIN dalam 1 menit" },
      {
        kind: "tables",
        heading: "Kuncinya: customer_id",
        tables: [
          { name: "orders", columns: ["order_id", "customer_id", "total"], rows: [["101", "C1", "250rb"], ["102", "C2", "90rb"], ["103", "C9", "120rb"]] },
          { name: "customers", columns: ["customer_id", "nama"], rows: [["C1", "Rina"], ["C2", "Budi"], ["C3", "Sari"]] },
        ],
        caption: "Order 103 milik C9, yang nggak ada di customers.",
      },
      {
        kind: "code",
        heading: "INNER JOIN",
        code: "SELECT o.order_id, c.nama, o.total\nFROM orders o\nINNER JOIN customers c\n  ON o.customer_id = c.customer_id;",
        caption: "Ambil baris yang punya pasangan di kedua tabel.",
      },
      {
        kind: "tables",
        heading: "Hasil INNER JOIN",
        tables: [{ columns: ["order_id", "nama", "total"], rows: [["101", "Rina", "250rb"], ["102", "Budi", "90rb"], ["103", "—", "120rb"]], dim: [2] }],
        caption: "Order 103 hilang karena nggak ada pasangannya.",
      },
      {
        kind: "tables",
        heading: "LEFT JOIN menyimpan semua baris tabel kiri",
        tables: [{ columns: ["order_id", "nama", "total"], rows: [["101", "Rina", "250rb"], ["102", "Budi", "90rb"], ["103", "NULL", "120rb"]], highlight: [2] }],
        caption: "Order 103 tetap muncul, nama diisi NULL. Cocok buat cari data yang 'bolong'.",
      },
      {
        kind: "quiz",
        question: "Mau lihat SEMUA customer, termasuk yang belum pernah order. Pakai yang mana?",
        options: ["orders INNER JOIN customers", "customers LEFT JOIN orders", "orders LEFT JOIN customers"],
        answer: 1,
        explain: "Tabel yang mau disimpan semua barisnya ditaruh di kiri: customers LEFT JOIN orders.",
      },
    ],
  },

  // ------------------------------------------------------------------
  "da-2": {
    slides: [
      { kind: "hook", text: "Grafik yang bagus bisa dipahami dalam 5 detik.", sub: "5 prinsip visualisasi data" },
      {
        kind: "list",
        heading: "1. Pilih chart sesuai pertanyaan",
        items: ["Tren dari waktu ke waktu → line chart", "Membandingkan kategori → bar chart", "Hubungan dua angka → scatter plot", "Pie chart? Maksimal 2–3 bagian"],
      },
      {
        kind: "point",
        heading: "2. Buang chartjunk",
        body: "Efek 3D, gridline tebal, bayangan, dan legenda yang nggak perlu bikin mata capek. Setiap elemen harus punya alasan untuk ada.",
      },
      {
        kind: "point",
        heading: "3. Warna dengan tujuan",
        body: "Pakai abu-abu untuk konteks dan satu warna terang untuk hal yang mau kamu tunjukkan.",
        example: "Semua kota abu-abu, Bandung oranye: langsung kelihatan mana yang dibahas.",
      },
      {
        kind: "point",
        heading: "4–5. Label jelas, judul = kesimpulan",
        body: "Tulis satuan di sumbu. Judulnya langsung kasih tahu insight-nya.",
        example: "Bukan “Penjualan per Bulan”, tapi “Penjualan naik 32% setelah promo Juli”.",
      },
      {
        kind: "quiz",
        question: "Kamu mau menunjukkan tren pengguna aktif selama 12 bulan. Chart apa yang paling pas?",
        options: ["Pie chart", "Line chart", "Scatter plot"],
        answer: 1,
        explain: "Data berurutan waktu paling mudah dibaca sebagai garis: naik-turunnya langsung terlihat.",
      },
    ],
  },

  // ------------------------------------------------------------------
  "da-3": {
    slides: [
      { kind: "hook", text: "Satu klik “Pesan” menempuh perjalanan panjang sebelum jadi angka di dashboard.", sub: "Cara kerja data pipeline" },
      {
        kind: "list",
        heading: "Perjalanan sebuah data",
        ordered: true,
        items: [
          "Event: aplikasi mencatat kejadian (order dibuat, jam, lokasi)",
          "Ingest: dikirim lewat antrean pesan, misalnya Kafka",
          "Storage: disimpan di data warehouse (BigQuery, Snowflake, Redshift)",
          "Transform: dibersihkan dan digabung pakai SQL (ETL/ELT)",
          "Serve: ditampilkan di dashboard (Looker, Tableau, Metabase)",
        ],
      },
      {
        kind: "point",
        heading: "Batch vs streaming",
        body: "Batch diproses berkala, misalnya tiap jam atau tiap malam, cocok untuk laporan. Streaming diproses dalam hitungan detik, cocok untuk deteksi fraud atau harga dinamis.",
      },
      {
        kind: "point",
        heading: "Di mana posisi data analyst?",
        body: "Biasanya di langkah 4–5: menulis query, mengecek kualitas data, dan membuat dashboard. Data engineer membangun langkah 1–3.",
      },
      {
        kind: "quiz",
        question: "Dashboard penjualan kemarin yang diperbarui setiap jam 06.00 adalah contoh…",
        options: ["Batch processing", "Streaming processing"],
        answer: 0,
        explain: "Datanya diproses sekali sehari pada jadwal tetap, jadi itu batch.",
      },
    ],
  },

  // ------------------------------------------------------------------
  "da-4": {
    slides: [
      { kind: "hook", text: "Tombol hijau atau oranye? Jangan ditebak. Diuji.", sub: "A/B testing 101" },
      {
        kind: "list",
        heading: "Langkahnya",
        ordered: true,
        items: [
          "Hipotesis: “Tombol oranye menaikkan klik checkout”",
          "Bagi pengguna secara acak: A (lama) dan B (baru)",
          "Tentukan 1 metrik utama dan jumlah sampel sebelum mulai",
          "Jalankan sampai sampel tercapai",
          "Bandingkan hasil dan cek signifikansi",
        ],
      },
      {
        kind: "point",
        heading: "Apa arti p < 0,05?",
        body: "Kalau sebenarnya A dan B sama saja, peluang mendapat selisih sebesar ini (atau lebih) kurang dari 5%. Itu bukan berarti B pasti 95% lebih baik.",
      },
      {
        kind: "point",
        heading: "Jebakan paling umum",
        body: "Mengintip hasil lalu berhenti lebih awal saat B kelihatan menang. Ini menaikkan peluang kesimpulan palsu. Jangan juga ganti metrik setelah melihat hasil.",
      },
      {
        kind: "quiz",
        question: "Hari ke-2, varian B unggul dengan p = 0,03. Rencananya tes 14 hari. Apa yang kamu lakukan?",
        options: ["Stop, B menang", "Lanjutkan sampai sampel yang direncanakan", "Ganti ke metrik lain"],
        answer: 1,
        explain: "Berhenti lebih awal karena hasil sementara bagus adalah ‘peeking’. Ikuti rencana awal.",
      },
    ],
  },

  // ------------------------------------------------------------------
  "da-5": {
    slides: [
      { kind: "hook", text: "Excel mulai lemot di jutaan baris? Pandas nggak.", sub: "Pandas: groupby & merge" },
      {
        kind: "code",
        heading: "Baca data",
        code: 'import pandas as pd\n\ndf = pd.read_csv("orders.csv")\ndf.head()',
        caption: "df adalah DataFrame: tabel di dalam Python.",
      },
      {
        kind: "code",
        heading: "groupby: ringkas per kategori",
        code: 'df.groupby("kategori")["total"].sum()\n  .sort_values(ascending=False)',
        caption: "Total penjualan per kategori, dari yang terbesar. Sama seperti GROUP BY di SQL.",
      },
      {
        kind: "code",
        heading: "merge: gabung dua tabel",
        code: 'df.merge(customers,\n         on="customer_id",\n         how="left")',
        caption: "how=\"left\" sama dengan LEFT JOIN di SQL.",
      },
      {
        kind: "quiz",
        question: "Mau rata-rata nilai order per kota. Kode yang benar?",
        options: ['df.groupby("kota")["total"].mean()', 'df.mean("kota")', 'df.merge("kota").mean()'],
        answer: 0,
        explain: "Kelompokkan per kota dulu, pilih kolom total, lalu hitung mean().",
      },
    ],
  },

  // ------------------------------------------------------------------
  "da-6": {
    slides: [
      { kind: "hook", text: "Atasanmu nggak butuh 50 grafik. Dia butuh 1 keputusan.", sub: "Data storytelling" },
      {
        kind: "list",
        heading: "Struktur 3 slide",
        ordered: true,
        items: ["Apa yang terjadi: temuan utama + 1 angka", "Kenapa: penyebabnya, dengan 1 grafik pendukung", "Terus ngapain: rekomendasi + perkiraan dampaknya"],
      },
      {
        kind: "point",
        heading: "Mulai dari kesimpulan",
        body: "Jangan simpan insight di akhir. Orang sibuk membaca judul dulu.",
        example: "“Repeat order turun 18% di Q3 karena ongkir naik”, bukan “Berikut analisis Q3”.",
      },
      {
        kind: "point",
        heading: "Satu slide, satu pesan",
        body: "Kalau butuh dua grafik untuk menjelaskan satu poin, pilih yang paling kuat. Sisanya taruh di lampiran.",
      },
      {
        kind: "quiz",
        question: "Judul slide mana yang paling kuat?",
        options: ["Analisis Penjualan Q3", "Data Penjualan per Wilayah", "Penjualan Jabar turun 12%: stok kosong 9 hari"],
        answer: 2,
        explain: "Judul ketiga langsung menyampaikan apa yang terjadi dan kenapa.",
      },
    ],
  },

  // ------------------------------------------------------------------
  "da-7": {
    slides: [
      { kind: "hook", text: "Dashboard pertamamu bisa jadi dalam 15 menit.", sub: "Tableau untuk pemula" },
      {
        kind: "list",
        heading: "Langkahnya",
        ordered: true,
        items: [
          "Buka Tableau Public (gratis), hubungkan file CSV/Excel",
          "Kenali Dimension (kategori: kota, produk) dan Measure (angka: penjualan)",
          "Drag ke Rows/Columns, lalu ganti jenis chart lewat Show Me",
          "Buat 3–4 sheet: KPI, tren, per kategori",
          "Gabungkan di Dashboard, tambah filter, lalu Publish",
        ],
      },
      {
        kind: "point",
        heading: "Taruh yang penting di kiri atas",
        body: "Mata membaca dari kiri atas. Letakkan KPI utama di situ, detail di bawahnya.",
      },
      {
        kind: "point",
        heading: "Jadikan bukti karya",
        body: "Link Tableau Public bisa kamu tempel sebagai bukti di Capstone, lalu tampil di Skill Portfolio FYP.",
      },
      {
        kind: "quiz",
        question: "Kolom “Total Penjualan” di Tableau termasuk…",
        options: ["Dimension", "Measure"],
        answer: 1,
        explain: "Measure adalah angka yang bisa dijumlah atau dirata-rata. Dimension adalah kategori.",
      },
    ],
  },
}

export type QuizSlide = Extract<LessonSlide, { kind: "quiz" }>

/** XP for answering a feed quiz correctly (first attempt only). */
export const QUIZ_XP = 20

function rawLesson(feedItemId: string): Lesson | null {
  return LESSONS[feedItemId] ?? UX_LESSONS[feedItemId] ?? DM_LESSONS[feedItemId] ?? PM_LESSONS[feedItemId] ?? null
}

const materiCache = new Map<string, Lesson | null>()

/**
 * The watchable part of a lesson: every slide except the quiz. The quiz is
 * shown as its own card further down the Feed (see getQuiz), so pressing ▶
 * always means "sit back and watch".
 */
export function getLesson(feedItemId: string): Lesson | null {
  if (!materiCache.has(feedItemId)) {
    const lesson = rawLesson(feedItemId)
    materiCache.set(feedItemId, lesson ? { slides: lesson.slides.filter((s) => s.kind !== "quiz") } : null)
  }
  return materiCache.get(feedItemId) ?? null
}

/** The lesson's quiz, answered inline on its own Feed card. */
export function getQuiz(feedItemId: string): QuizSlide | null {
  const slide = rawLesson(feedItemId)?.slides.find((s): s is QuizSlide => s.kind === "quiz")
  return slide ?? null
}

/** Rough watch time, for the card label ("6 slide · ±45 dtk"). */
export function lessonSeconds(lesson: Lesson): number {
  return lesson.slides.reduce((sum, s) => sum + slideMs(s), 0) / 1000
}

/** How long a slide stays up before auto-advancing. */
export function slideMs(slide: LessonSlide): number {
  const strings: string[] = []
  const collect = (v: unknown) => {
    if (typeof v === "string") strings.push(v)
    else if (Array.isArray(v)) v.forEach(collect)
    else if (v && typeof v === "object") Object.values(v).forEach(collect)
  }
  collect(slide)
  const words = strings.join(" ").split(/\s+/).filter(Boolean).length - 1 // minus the "kind" tag
  // ~4 words/second reading pace on a phone, plus a beat to take in tables/code
  const extra = slide.kind === "tables" || slide.kind === "code" ? 2000 : 0
  return Math.min(12000, Math.max(4500, words * 250 + 1500 + extra))
}
