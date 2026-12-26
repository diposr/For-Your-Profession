/**
 * Career tips: short text cards in the Feed about turning skills into an
 * application (CV, portfolio, reading a job post, interviews).
 *
 * Written by FYP as general practice advice. They contain no statistics,
 * hiring rates or promises; keep it that way unless a source is cited.
 */
import type { CareerTrackId } from "@/lib/content"

export interface CareerTip {
  id: string
  track: CareerTrackId | "all"
  title: string
  /** 2–4 short points, each one sentence. */
  points: readonly string[]
  competencies: readonly string[]
}

export const CAREER_TIPS: readonly CareerTip[] = [
  // Data Analyst
  {
    id: "tip-da-1",
    track: "data-analyst",
    title: "Satu proyek yang tuntas lebih kuat dari lima dashboard setengah jadi",
    points: [
      "Mulai dari satu pertanyaan bisnis yang jelas, misalnya kenapa penjualan turun.",
      "Tunjukkan langkahmu: data apa yang dipakai, apa yang dibersihkan, dan kenapa.",
      "Tutup dengan rekomendasi yang bisa dijalankan, bukan hanya grafik.",
    ],
    competencies: ["insight-generation", "business-recommendations"],
  },
  {
    id: "tip-da-2",
    track: "data-analyst",
    title: "Baca lowongan dulu: pisahkan yang wajib dan yang nilai tambah",
    points: [
      "Tandai skill yang disebut di bagian kualifikasi wajib.",
      "Skill di bagian nilai tambah boleh belum kamu kuasai.",
      "Tempel lowongannya di FYP untuk melihat skill mana yang sudah dan belum kamu pelajari.",
    ],
    competencies: [],
  },
  {
    id: "tip-da-3",
    track: "data-analyst",
    title: "Jelaskan insight dalam 3 kalimat",
    points: [
      "Apa yang terjadi, dengan angka yang spesifik.",
      "Kenapa itu penting untuk bisnis.",
      "Apa yang kamu sarankan, dan bagaimana mengukur hasilnya.",
    ],
    competencies: ["data-storytelling", "insight-presentation", "business-recommendations"],
  },
  {
    id: "tip-da-4",
    track: "data-analyst",
    title: "Menulis proyek di CV tanpa melebih-lebihkan",
    points: [
      "Sebut konteksnya: data latihan, tugas kuliah, atau proyek pribadi.",
      "Tulis tool yang benar-benar kamu pakai dan apa yang kamu kerjakan.",
      "Pakai angka hanya kalau angkanya benar dan bisa kamu jelaskan saat interview.",
    ],
    competencies: ["insight-presentation"],
  },
  {
    id: "tip-da-5",
    track: "data-analyst",
    title: "Siapkan satu cerita analisis untuk interview",
    points: [
      "Pilih satu proyek dan latih ceritanya dari pertanyaan sampai rekomendasi.",
      "Siapkan jawaban untuk 'kalau datanya berbeda, apa yang akan kamu ubah?'",
      "Akui batasan datamu. Itu menunjukkan cara berpikir yang matang.",
    ],
    competencies: ["data-storytelling", "problem-solving"],
  },
  // UI/UX
  {
    id: "tip-ux-1",
    track: "ui-ux-designer",
    title: "Studi kasus portofolio: tunjukkan proses, bukan hanya hasil akhir",
    points: [
      "Masalah apa yang diselesaikan, dan untuk siapa.",
      "Keputusan desain apa yang kamu ambil, dan alasannya.",
      "Apa yang kamu pelajari dari pengujian atau masukan.",
    ],
    competencies: ["design-rationale"],
  },
  {
    id: "tip-ux-2",
    track: "ui-ux-designer",
    title: "Baca lowongan: UI, UX, atau product designer?",
    points: [
      "Lihat tugas hariannya, bukan hanya judul posisinya.",
      "Cocokkan contoh karyamu dengan tugas yang paling sering disebut.",
    ],
    competencies: [],
  },
  // Digital Marketing
  {
    id: "tip-dm-1",
    track: "digital-marketing",
    title: "Portofolio marketing: tunjukkan tujuan, eksekusi, dan hasil",
    points: [
      "Tulis tujuan kampanye dan target pasarnya.",
      "Lampirkan contoh konten atau iklan yang kamu buat.",
      "Laporkan hasil apa adanya, termasuk yang tidak berhasil.",
    ],
    competencies: ["campaign-reporting", "content-strategy"],
  },
  {
    id: "tip-dm-2",
    track: "digital-marketing",
    title: "Belajar dari akun sendiri sebelum mengelola akun brand",
    points: [
      "Uji beberapa format konten dan catat mana yang paling banyak disimpan atau dibagikan.",
      "Catatan eksperimen seperti ini bisa jadi bahan portofolio.",
    ],
    competencies: ["social-media", "marketing-analytics"],
  },
  // Product Manager
  {
    id: "tip-pm-1",
    track: "product-manager",
    title: "Contoh PRD kecil lebih meyakinkan daripada daftar istilah",
    points: [
      "Pilih satu masalah di aplikasi yang sering kamu pakai.",
      "Tulis masalah, metrik keberhasilan, dan ruang lingkup yang sengaja tidak dikerjakan.",
    ],
    competencies: ["prd", "product-metrics"],
  },
  {
    id: "tip-pm-2",
    track: "product-manager",
    title: "Latih cara menjelaskan prioritas",
    points: [
      "Saat ditanya 'kenapa fitur ini dulu?', jawab dengan dampak, usaha, dan risiko.",
      "Sebutkan juga apa yang sengaja kamu tunda.",
    ],
    competencies: ["prioritization", "stakeholder-communication"],
  },
]

export function tipsForTrack(track: string): CareerTip[] {
  return CAREER_TIPS.filter((t) => t.track === track || t.track === "all")
}

export function getTip(id: string): CareerTip | null {
  return CAREER_TIPS.find((t) => t.id === id) ?? null
}
