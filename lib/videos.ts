/**
 * Short videos by other creators, shown in the Feed through the platform's
 * official embed player, so the video stays on (and counts for) the creator's
 * own post. FYP never re-uploads these files. Every card credits the creator
 * and links back to the original.
 *
 * To add one: paste the post URL into `url`; the id is parsed from it.
 *   TikTok:  https://www.tiktok.com/@user/video/1234567890123456789
 *   YouTube: https://www.youtube.com/shorts/abc123XYZ_0 (or watch?v=…, youtu.be/…)
 */
export interface FeedVideo {
  /** Stable key, e.g. "da-v1". */
  id: string
  /** Career track id ("data-analyst", …). */
  track: string
  /** Link to the original post. */
  url: string
  title: string
  /** Creator handle or channel name, shown as credit. */
  creator: string
  skillTag: string
}

const VIDEOS: FeedVideo[] = [
  // Indonesian Shorts whose creators allow embedding (checked via YouTube
  // oEmbed). Creators as published; titles lightly tidied (hashtags dropped,
  // typos fixed). Listed in Feed order: basics first, career last.

  // Data Analyst
  {
    id: "da-v1",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/PmhndCXEbsg",
    title: "Belajar Data Analyst 1 Minggu Pertama",
    creator: "Muhamad Husni Ramadhan",
    skillTag: "Mulai Belajar",
  },
  {
    id: "da-v2",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/hEPcq0wfmRI",
    title: "Alur Belajar Menjadi Data Analyst 2023 | Free",
    creator: "HaloTech Academy",
    skillTag: "Roadmap",
  },
  {
    id: "da-v4",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/J6zfQh-ISN8",
    title: "Data Analyst = Problem Solver Pakai Data",
    creator: "HaloTech Academy",
    skillTag: "Pola Pikir",
  },
  {
    id: "da-v5",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/CF0GiZRMiIU",
    title: "Skill yang Wajib Banget Dimiliki Data Analyst",
    creator: "Bima Ngulik Data",
    skillTag: "Skill Dasar",
  },
  {
    id: "da-v6",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/u_s82i9VCMs",
    title: "Data Analyst Pakai Excel Doang, Cukup Nggak?",
    creator: "Mas Data",
    skillTag: "Excel",
  },
  {
    id: "da-v7",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/jkL30QQ9bQI",
    title: "Kenapa Belajar SQL? Nggak Perlu Jago Coding buat Mulai",
    creator: "Bima Ngulik Data",
    skillTag: "SQL",
  },
  {
    id: "da-v8",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/4PWL99wLQmI",
    title: "Excel Nggak Kuat? Kenalan SQL: SELECT dan WHERE",
    creator: "Kelas Dodo · Excel & SQL",
    skillTag: "SQL",
  },
  {
    id: "da-v9",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/ZRdIh8DhjgU",
    title: "VLOOKUP-nya SQL: Gabungin 2 Tabel Pakai JOIN",
    creator: "Kelas Dodo · Excel & SQL",
    skillTag: "SQL JOIN",
  },
  {
    id: "da-v10",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/gbIZSQKpvKg",
    title: "Visualisasi Data: Bikin Grafik yang Benar & Nggak Menyesatkan",
    creator: "Pojok Statistik UNM",
    skillTag: "Visualisasi",
  },
  {
    id: "da-v11",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/XykbYW_5m5Q",
    title: "5 Project Data Analyst untuk Bangun Portfolio dari Nol",
    creator: "HaloTech Academy",
    skillTag: "Portfolio",
  },
  {
    id: "da-v3",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/h_j5b8A4LxY",
    title: "Belajar dari Google buat Jadi Data Analyst",
    creator: "Derelaa",
    skillTag: "Sertifikat Google",
  },
  {
    id: "da-v12",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/T4ET0xp7ovo",
    title: "Data Analyst vs Data Scientist vs Data Engineer",
    creator: "HaloTech Academy",
    skillTag: "Karier",
  },

  // UI/UX Designer
  {
    id: "ux-v1",
    track: "ui-ux-designer",
    url: "https://www.youtube.com/shorts/Jb7Qc6PRACk",
    title: "3 Mitos Belajar UI/UX yang Bikin Pemula Ragu",
    creator: "Afghan Hanif",
    skillTag: "Mulai Belajar",
  },
  {
    id: "ux-v4",
    track: "ui-ux-designer",
    url: "https://www.youtube.com/shorts/pw1e-ToGGhQ",
    title: "Realita Memulai Karier UI/UX: 3 Hal Wajib yang Harus Kamu Punya",
    creator: "Purwadhika Digital Technology School",
    skillTag: "Karier",
  },
  {
    id: "ux-v2",
    track: "ui-ux-designer",
    url: "https://www.youtube.com/shorts/tnOGJ7__0cU",
    title: "Skill yang Harus Kamu Punya Sebelum Jadi UI/UX Designer",
    creator: "Yolia kristanto",
    skillTag: "Skill Dasar",
  },
  {
    id: "ux-v5",
    track: "ui-ux-designer",
    url: "https://www.youtube.com/shorts/fO5hW5o0SgM",
    title: "Design Principle: Hirarki Visual",
    creator: "Felicya Loe",
    skillTag: "Hirarki Visual",
  },
  {
    id: "ux-v6",
    track: "ui-ux-designer",
    url: "https://www.youtube.com/shorts/iQcx6alNxAY",
    title: "3 Kesalahan Font yang Bikin Desain Terlihat Amatir",
    creator: "CODESIGN",
    skillTag: "Tipografi",
  },
  {
    id: "ux-v7",
    track: "ui-ux-designer",
    url: "https://www.youtube.com/shorts/5eYyQZoxE68",
    title: "Kenapa Aplikasi yang Cantik Terasa Lebih Mudah Dipakai?",
    creator: "Theory Atomari",
    skillTag: "Psikologi Desain",
  },
  {
    id: "ux-v8",
    track: "ui-ux-designer",
    url: "https://www.youtube.com/shorts/rleb0n735hQ",
    title: "Kesalahan UI/UX Paling Fatal: Cuma Aesthetic Tapi Nggak Bisa Dipakai",
    creator: "MockuVisu",
    skillTag: "Usability",
  },
  {
    id: "ux-v3",
    track: "ui-ux-designer",
    url: "https://www.youtube.com/shorts/Bzh_ro7PN10",
    title: "Rahasia Aplikasi Canggih Tapi Tetap Simpel (Progressive Disclosure)",
    creator: "kasi tahu",
    skillTag: "Prinsip UX",
  },
  {
    id: "ux-v9",
    track: "ui-ux-designer",
    url: "https://www.youtube.com/shorts/a0P9n6LpMtk",
    title: "3 Kesalahan UX Form Sign Up Mobile yang Bikin User Kabur",
    creator: "BuildWithAngga",
    skillTag: "Desain Form",
  },
  {
    id: "ux-v10",
    track: "ui-ux-designer",
    url: "https://www.youtube.com/shorts/h3cbDuPAa5I",
    title: "Ganti 1 Kata di Tombolmu | Belajar Microcopy UI/UX",
    creator: "Afghan Hanif",
    skillTag: "UX Writing",
  },
  {
    id: "ux-v11",
    track: "ui-ux-designer",
    url: "https://www.youtube.com/shorts/CSyaDXF1DRo",
    title: "Auto Layout Figma untuk Pemula: Hug, Fill, Fixed dalam 1 Menit",
    creator: "UX Orbit Design",
    skillTag: "Figma",
  },
  {
    id: "ux-v12",
    track: "ui-ux-designer",
    url: "https://www.youtube.com/shorts/8y-mhyInTbY",
    title: "Kesalahan Umum di Portofolio UI/UX Designer",
    creator: "Luarsekolah",
    skillTag: "Portfolio",
  },

  // Digital Marketing
  {
    id: "dm-v1",
    track: "digital-marketing",
    url: "https://www.youtube.com/shorts/C2Ps9S2kaPA",
    title: "Apa Itu Digital Marketing?",
    creator: "Safa Alattas | Digital Marketing",
    skillTag: "Dasar",
  },
  {
    id: "dm-v4",
    track: "digital-marketing",
    url: "https://www.youtube.com/shorts/aGL0kFaCkLk",
    title: "Digital Marketing Itu Bukan Cuma Belajar Ngiklan",
    creator: "Fahmi Auditya",
    skillTag: "Pola Pikir",
  },
  {
    id: "dm-v2",
    track: "digital-marketing",
    url: "https://www.youtube.com/shorts/5gyIPuvNKeQ",
    title: "Semua Orang Bukan Target Pasar",
    creator: "Afghan Hanif",
    skillTag: "Target Pasar",
  },
  {
    id: "dm-v5",
    track: "digital-marketing",
    url: "https://www.youtube.com/shorts/gN1g1thzPGw",
    title: "Apa Itu Marketing Funnel? Ini Penjelasan Mudahnya",
    creator: "Andreas Agung TV",
    skillTag: "Funnel",
  },
  {
    id: "dm-v6",
    track: "digital-marketing",
    url: "https://www.youtube.com/shorts/SVDo9VRvINQ",
    title: "Belajar SEO untuk Pemula: Gratis dari Google, Jangan Salah Mulai!",
    creator: "Semmy Wijayanto",
    skillTag: "SEO",
  },
  {
    id: "dm-v7",
    track: "digital-marketing",
    url: "https://www.youtube.com/shorts/GIzTxwNTF6Q",
    title: "Jual Hasil, Bukan Fitur: Rahasia Copywriting yang Bikin Pembeli Mau Beli",
    creator: "Digify Product",
    skillTag: "Copywriting",
  },
  {
    id: "dm-v8",
    track: "digital-marketing",
    url: "https://www.youtube.com/shorts/G8cuHXUen10",
    title: "Content Pillar: 4 Jenis Konten & Sinyal Algoritma",
    creator: "cv_use_us",
    skillTag: "Konten",
  },
  {
    id: "dm-v9",
    track: "digital-marketing",
    url: "https://www.youtube.com/shorts/zVXzG2ZFW8M",
    title: "5 Contoh Hook TikTok Biar FYP dan Viral",
    creator: "Business and Marketing with Eki",
    skillTag: "Hook Konten",
  },
  {
    id: "dm-v3",
    track: "digital-marketing",
    url: "https://www.youtube.com/shorts/Eo-J4pf_7ng",
    title: "Jangan Mulai dari Iklan! Pahami Ini Dulu",
    creator: "Mas Tofa - Spesialis Ads",
    skillTag: "Strategi Iklan",
  },
  {
    id: "dm-v10",
    track: "digital-marketing",
    url: "https://www.youtube.com/shorts/zlC8O12mNfU",
    title: "3 Kesalahan Pemula dalam Beriklan Meta Ads",
    creator: "Pengangguran Tapi Premium",
    skillTag: "Meta Ads",
  },
  {
    id: "dm-v11",
    track: "digital-marketing",
    url: "https://www.youtube.com/shorts/J9UBfno9STI",
    title: "Branding Itu Bukan Cuma Logo! Ini Penjelasannya",
    creator: "cv_use_us",
    skillTag: "Branding",
  },
  {
    id: "dm-v12",
    track: "digital-marketing",
    url: "https://www.youtube.com/shorts/r1JKmmp3Mj4",
    title: "Digital Marketing: 4 Tips Memulai Karier!",
    creator: "Safa Alattas | Digital Marketing",
    skillTag: "Karier",
  },

  // Product Manager
  {
    id: "pm-v1",
    track: "product-manager",
    url: "https://www.youtube.com/shorts/5mOlRG_2BE4",
    title: "Gini Kerjaan Sehari-hari Product Manager!",
    creator: "Purwadhika Digital Technology School",
    skillTag: "Peran PM",
  },
  {
    id: "pm-v4",
    track: "product-manager",
    url: "https://www.youtube.com/shorts/wcHeWGnGeJI",
    title: "Apa Itu Product Manager?",
    creator: "Muhammad Ahwy Karuniyado",
    skillTag: "Dasar",
  },
  {
    id: "pm-v5",
    track: "product-manager",
    url: "https://www.youtube.com/shorts/fjnR0T4iSHU",
    title: "Bedanya Product Manager dengan Project Manager",
    creator: "BroBri",
    skillTag: "Peran PM",
  },
  {
    id: "pm-v6",
    track: "product-manager",
    url: "https://www.youtube.com/shorts/2FF9KQ27e68",
    title: "3 Pengetahuan Dasar yang Harus Dimiliki Product Manager",
    creator: "Cangkangidn",
    skillTag: "Skill Dasar",
  },
  {
    id: "pm-v2",
    track: "product-manager",
    url: "https://www.youtube.com/shorts/cSH5LIRPXNk",
    title: "Jadi Product Manager Itu Ada Sense yang Harus Diasah",
    creator: "Dibimbing Clips",
    skillTag: "Product Sense",
  },
  {
    id: "pm-v7",
    track: "product-manager",
    url: "https://www.youtube.com/shorts/z50AwvPD6aA",
    title: "Rahasia Product Manager: Memimpin Tanpa Mengatur!",
    creator: "Alfan Mudhofir",
    skillTag: "Kepemimpinan",
  },
  {
    id: "pm-v8",
    track: "product-manager",
    url: "https://www.youtube.com/shorts/7YRWETbgAGw",
    title: "Apa Itu MVP (Minimum Viable Product)?",
    creator: "Jamu Otak",
    skillTag: "MVP",
  },
  {
    id: "pm-v9",
    track: "product-manager",
    url: "https://www.youtube.com/shorts/wA_FYUARyV0",
    title: "Cara Menentukan Prioritas Fitur Produk",
    creator: "Digital Innovation Center",
    skillTag: "Prioritas",
  },
  {
    id: "pm-v10",
    track: "product-manager",
    url: "https://www.youtube.com/shorts/GJWa7wH_cNk",
    title: "Semua Fitur Kamu Tandai Must? Coba Satu Pertanyaan Ini",
    creator: "YAWIN",
    skillTag: "Prioritas",
  },
  {
    id: "pm-v11",
    track: "product-manager",
    url: "https://www.youtube.com/shorts/ZCr5otpof4I",
    title: "Kenapa Fitur Lengkap Justru Bikin Produk Sepi Peminat",
    creator: "Tarka Mizan",
    skillTag: "Fokus Produk",
  },
  {
    id: "pm-v12",
    track: "product-manager",
    url: "https://www.youtube.com/shorts/DIojMQvcDfE",
    title: "Apa Itu A/B Testing?",
    creator: "HaloTech Academy",
    skillTag: "A/B Testing",
  },
  {
    id: "pm-v3",
    track: "product-manager",
    url: "https://www.youtube.com/shorts/gSGNRqhIJY4",
    title: "Product Manager vs Developer",
    creator: "Dicoding Indonesia",
    skillTag: "Kerja Tim",
  },
]

export type VideoPlatform = "tiktok" | "youtube"

export interface ParsedVideo {
  platform: VideoPlatform
  videoId: string
}

export function parseVideoUrl(url: string): ParsedVideo | null {
  const tiktok = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/)
  if (tiktok) return { platform: "tiktok", videoId: tiktok[1] }
  const youtube = url.match(/(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/)
  if (youtube) return { platform: "youtube", videoId: youtube[1] }
  return null
}

export const EMBED_ORIGIN: Record<VideoPlatform, string> = {
  tiktok: "https://www.tiktok.com",
  youtube: "https://www.youtube-nocookie.com",
}

/**
 * Official embed player URL for in-feed playback: autoplays, loops, hides the
 * player's own controls (the Feed card handles tap-to-pause and sound) and
 * enables the postMessage API. YouTube uses its privacy-enhanced domain.
 */
export function embedUrl({ platform, videoId }: ParsedVideo, { muted }: { muted: boolean }): string {
  const mute = muted ? 1 : 0
  return platform === "tiktok"
    ? `${EMBED_ORIGIN.tiktok}/player/v1/${videoId}?autoplay=1&loop=1&controls=0&progress_bar=1&play_button=0&volume_control=0&fullscreen_button=0&timestamp=0&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=0&mute=${mute}`
    : // No loop=1: YouTube needs playlist=<id> for it, which adds prev/next
      // buttons over the video. FeedVideo restarts the video itself instead.
      `${EMBED_ORIGIN.youtube}/embed/${videoId}?autoplay=1&mute=${mute}&controls=0&playsinline=1&rel=0&iv_load_policy=3&disablekb=1&fs=0&enablejsapi=1`
}

/** Still frame shown until the embed loads (YouTube only). */
export function thumbnailUrl({ platform, videoId }: ParsedVideo): string | null {
  return platform === "youtube" ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : null
}

export function platformLabel(platform: VideoPlatform): string {
  return platform === "tiktok" ? "TikTok" : "YouTube"
}

/** Videos for a track whose URL could be parsed (bad links are skipped). */
export function getVideos(track: string): (FeedVideo & ParsedVideo)[] {
  return VIDEOS.filter((v) => v.track === track).flatMap((v) => {
    const parsed = parseVideoUrl(v.url)
    return parsed ? [{ ...v, ...parsed }] : []
  })
}
