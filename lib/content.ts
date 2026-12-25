/**
 * Content data for FYP — realistic, hand-crafted content per career track.
 * Feeds contain short-form items; cards with an FYP micro-lesson (lib/lessons.ts) are playable,
 * the rest show "segera hadir". All feed content is by FYP Learning.
 * Quests are structured as a 7-day learning streak with 3-4 daily tasks.
 * Badges unlock from real quest progress (see getBadgeStatus).
 */

export type ContentType = "video" | "article" | "skill"

export interface FeedItem {
  id: string
  type: ContentType
  title: string
  creator: string
  description: string
  duration: string
  skillTag: string
  xpReward: number
}

export interface QuestTask {
  id: string
  title: string
  description: string
  xpReward: number
  type: "watch" | "read" | "quiz" | "build" | "share"
  /** Feed card this task points to ("da-1", "quiz-da-1", "video-da-v1"). */
  feedKey?: string
}

export interface DayQuest {
  day: number
  dayLabel: string
  title: string
  tasks: QuestTask[]
}

export interface SkillBadge {
  id: string
  name: string
  icon: string
}

export interface CareerContent {
  feed: FeedItem[]
  weeklyQuest: {
    title: string
    description: string
    days: DayQuest[]
  }
  badges: SkillBadge[]
  topSkills: string[]
  levelTitle: string
}

// ============================================================
// DATA ANALYST
// ============================================================
const dataAnalystContent: CareerContent = {
  levelTitle: "Data Analyst",
  topSkills: ["SQL", "Python", "Tableau", "Statistics", "Excel"],
  feed: [
    {
      id: "da-1",
      type: "video",
      title: "SQL JOIN dalam 1 Menit",
      creator: "FYP Learning",
      description: "Gabungkan dua tabel dengan INNER dan LEFT JOIN, pakai contoh data order dan customer",
      duration: "Micro-lesson",
      skillTag: "SQL",
      xpReward: 30,
    },
    {
      id: "da-2",
      type: "skill",
      title: "5 Prinsip Visualisasi Data",
      creator: "FYP Learning",
      description: "Pilih chart yang tepat, buang chartjunk, pakai warna dengan tujuan, dan jadikan judul sebagai kesimpulan",
      duration: "Micro-lesson",
      skillTag: "Visualization",
      xpReward: 50,
    },
    {
      id: "da-3",
      type: "video",
      title: "Dari Klik ke Dashboard: Data Pipeline",
      creator: "FYP Learning",
      description: "Perjalanan data dari aplikasi ke warehouse sampai dashboard, plus beda batch dan streaming",
      duration: "Micro-lesson",
      skillTag: "Data Pipeline",
      xpReward: 40,
    },
    {
      id: "da-4",
      type: "article",
      title: "A/B Testing 101",
      creator: "FYP Learning",
      description: "Dari hipotesis sampai keputusan: arti p-value dan jebakan berhenti terlalu cepat",
      duration: "Micro-lesson",
      skillTag: "Statistics",
      xpReward: 60,
    },
    {
      id: "da-5",
      type: "video",
      title: "Pandas: groupby & merge",
      creator: "FYP Learning",
      description: "Ringkas dan gabungkan data jutaan baris di Python, setara GROUP BY dan JOIN di SQL",
      duration: "Micro-lesson",
      skillTag: "Python",
      xpReward: 50,
    },
    {
      id: "da-6",
      type: "article",
      title: "Data Storytelling dalam 3 Slide",
      creator: "FYP Learning",
      description: "Ubah dashboard panjang jadi narasi singkat yang mendorong keputusan",
      duration: "Micro-lesson",
      skillTag: "Communication",
      xpReward: 60,
    },
    {
      id: "da-7",
      type: "video",
      title: "Dashboard Tableau Pertamamu",
      creator: "FYP Learning",
      description: "Dari file CSV ke dashboard interaktif di Tableau Public, lalu jadikan bukti karya",
      duration: "Micro-lesson",
      skillTag: "Tableau",
      xpReward: 50,
    },
  ],
  weeklyQuest: {
    title: "Jadi Data Analyst Pemula dalam 7 Hari",
    description: "Belajar dari materi di Feed, lalu praktik sedikit setiap hari sampai punya karya Capstone",
    days: [
      {
        day: 1,
        dayLabel: "Hari 1",
        title: "Peta Belajar",
        tasks: [
          { id: "da-d1-t1", title: "Tonton: Belajar Data Analyst 1 Minggu Pertama", description: "Gambaran apa saja yang dipelajari di minggu pertama", xpReward: 50, type: "watch", feedKey: "video-da-v1" },
          { id: "da-d1-t2", title: "Tonton: Alur Belajar Menjadi Data Analyst", description: "Peta skill dari Excel, SQL, sampai visualisasi", xpReward: 40, type: "watch", feedKey: "video-da-v2" },
          { id: "da-d1-t3", title: "Tulis target belajar 7 hari", description: "Catat 3 skill yang mau kamu kuasai minggu ini", xpReward: 60, type: "build" },
        ],
      },
      {
        day: 2,
        dayLabel: "Hari 2",
        title: "SQL JOIN",
        tasks: [
          { id: "da-d2-t1", title: "Tonton materi SQL JOIN dalam 1 Menit", description: "INNER JOIN vs LEFT JOIN dengan data order dan customer", xpReward: 50, type: "watch", feedKey: "da-1" },
          { id: "da-d2-t2", title: "Jawab kuis SQL JOIN", description: "Cek pemahamanmu, jawab benar dapat XP tambahan", xpReward: 50, type: "quiz", feedKey: "quiz-da-1" },
          { id: "da-d2-t3", title: "Selesaikan 3 latihan JOIN", description: "Gabungkan tabel order dan customer dari dataset e-commerce", xpReward: 80, type: "build" },
        ],
      },
      {
        day: 3,
        dayLabel: "Hari 3",
        title: "Mengolah Data",
        tasks: [
          { id: "da-d3-t1", title: "Tonton materi Data Pipeline", description: "Perjalanan data dari klik pengguna sampai dashboard", xpReward: 50, type: "watch", feedKey: "da-3" },
          { id: "da-d3-t2", title: "Tonton materi Pandas: groupby & merge", description: "Merangkum dan menggabungkan data dengan Python", xpReward: 60, type: "watch", feedKey: "da-5" },
        ],
      },
      {
        day: 4,
        dayLabel: "Hari 4",
        title: "A/B Testing",
        tasks: [
          { id: "da-d4-t1", title: "Tonton materi A/B Testing 101", description: "Hipotesis, metrik, dan kenapa tes tidak boleh dihentikan terlalu cepat", xpReward: 60, type: "watch", feedKey: "da-4" },
          { id: "da-d4-t2", title: "Rancang 1 A/B test sederhana", description: "Tulis hipotesis, metrik utama, dan durasi tesnya", xpReward: 100, type: "build" },
        ],
      },
      {
        day: 5,
        dayLabel: "Hari 5",
        title: "Visualisasi Data",
        tasks: [
          { id: "da-d5-t1", title: "Tonton materi 5 Prinsip Visualisasi Data", description: "Memilih grafik yang tepat untuk setiap pesan", xpReward: 70, type: "watch", feedKey: "da-2" },
          { id: "da-d5-t2", title: "Jawab kuis visualisasi", description: "Cek pemahamanmu, jawab benar dapat XP tambahan", xpReward: 90, type: "quiz", feedKey: "quiz-da-2" },
        ],
      },
      {
        day: 6,
        dayLabel: "Hari 6",
        title: "Dashboard & Storytelling",
        tasks: [
          { id: "da-d6-t1", title: "Tonton materi Data Storytelling dalam 3 Slide", description: "Menyampaikan insight yang langsung dipahami", xpReward: 50, type: "watch", feedKey: "da-6" },
          { id: "da-d6-t2", title: "Bangun dashboard Tableau pertamamu", description: "Dari data mentah sampai visualisasi interaktif", xpReward: 120, type: "build" },
        ],
      },
      {
        day: 7,
        dayLabel: "Hari 7",
        title: "Capstone Project",
        tasks: [
          { id: "da-d7-t1", title: "Analisis dataset e-commerce", description: "Tulis 5 query SQL untuk menjawab pertanyaan bisnis", xpReward: 150, type: "build" },
          { id: "da-d7-t2", title: "Bagikan insight di LinkedIn", description: "Posting temuanmu dengan #FYPChallenge", xpReward: 100, type: "share" },
        ],
      },
    ],
  },
  badges: [
    { id: "da-b1", name: "SQL Novice", icon: "🎯" },
    { id: "da-b2", name: "Data Storyteller", icon: "📊" },
    { id: "da-b3", name: "Query Master", icon: "⚡" },
    { id: "da-b4", name: "Insight Hunter", icon: "🔍" },
    { id: "da-b5", name: "Pipeline Builder", icon: "🏗️" },
  ],
}

// ============================================================
// UI/UX DESIGNER
// ============================================================
const uiUxDesignerContent: CareerContent = {
  levelTitle: "UI/UX Designer",
  topSkills: ["Figma", "User Research", "Prototyping", "Design Systems", "Accessibility"],
  feed: [
    {
      id: "ux-1",
      type: "video",
      title: "Figma Auto Layout dalam 1 Menit",
      creator: "FYP Learning",
      description: "Bikin tombol dan kartu yang menyesuaikan isinya: direction, gap, padding, dan resizing",
      duration: "Micro-lesson",
      skillTag: "Figma",
      xpReward: 80,
    },
    {
      id: "ux-2",
      type: "skill",
      title: "Teori Warna: Aturan 60-30-10",
      creator: "FYP Learning",
      description: "Atur proporsi warna, kenali jenis palet, dan jangan andalkan warna saja",
      duration: "Micro-lesson",
      skillTag: "Color Theory",
      xpReward: 50,
    },
    {
      id: "ux-3",
      type: "video",
      title: "Studi Kasus: Redesign Alur Checkout",
      creator: "FYP Learning",
      description: "Proses redesign dari funnel, hipotesis, prototype, sampai usability test",
      duration: "Micro-lesson",
      skillTag: "Case Study",
      xpReward: 100,
    },
    {
      id: "ux-4",
      type: "article",
      title: "10 Heuristik Usability Nielsen",
      creator: "FYP Learning",
      description: "Sepuluh aturan untuk mengecek usability, lengkap dengan contoh di aplikasi",
      duration: "Micro-lesson",
      skillTag: "UX Principles",
      xpReward: 60,
    },
    {
      id: "ux-5",
      type: "video",
      title: "Design System dari Nol",
      creator: "FYP Learning",
      description: "Design tokens, komponen, dan dokumentasi supaya UI tetap konsisten",
      duration: "Micro-lesson",
      skillTag: "Design Systems",
      xpReward: 120,
    },
    {
      id: "ux-6",
      type: "article",
      title: "Aksesibilitas Sejak Awal",
      creator: "FYP Learning",
      description: "Kontras, ukuran area sentuh, label untuk pembaca layar, dan zoom",
      duration: "Micro-lesson",
      skillTag: "Accessibility",
      xpReward: 70,
    },
    {
      id: "ux-7",
      type: "video",
      title: "Micro-interaction yang Bermakna",
      creator: "FYP Learning",
      description: "Durasi, easing, dan tujuan animasi kecil di aplikasi",
      duration: "Micro-lesson",
      skillTag: "Animation",
      xpReward: 90,
    },
  ],
  weeklyQuest: {
    title: "Desain Aplikasi Mobile Pertamamu dalam 7 Hari",
    description: "Dari riset pengguna sampai prototype high-fidelity dalam seminggu",
    days: [
      {
        day: 1,
        dayLabel: "Hari 1",
        title: "Riset Pengguna",
        tasks: [
          { id: "ux-d1-t1", title: "Tonton studi kasus: Redesign Alur Checkout", description: "Proses dari riset sampai usability test", xpReward: 50, type: "watch", feedKey: "ux-3" },
          { id: "ux-d1-t2", title: "Jawab kuis studi kasus checkout", description: "Cek pemahamanmu, jawab benar dapat XP tambahan", xpReward: 40, type: "quiz", feedKey: "quiz-ux-3" },
          { id: "ux-d1-t3", title: "Wawancarai 1 calon pengguna", description: "Cari orang di target pasarmu dan ajukan 5 pertanyaan", xpReward: 100, type: "build" },
        ],
      },
      {
        day: 2,
        dayLabel: "Hari 2",
        title: "Arsitektur Informasi",
        tasks: [
          { id: "ux-d2-t1", title: "Tonton materi 10 Heuristik Usability Nielsen", description: "Aturan dasar untuk mengecek usability", xpReward: 50, type: "watch", feedKey: "ux-4" },
          { id: "ux-d2-t2", title: "Buat diagram user flow", description: "Petakan alur tugas utama aplikasimu", xpReward: 80, type: "build" },
        ],
      },
      {
        day: 3,
        dayLabel: "Hari 3",
        title: "Wireframe",
        tasks: [
          { id: "ux-d3-t1", title: "Tonton materi Figma Auto Layout", description: "Supaya wireframe mudah diubah jadi layout yang rapi", xpReward: 40, type: "watch", feedKey: "ux-1" },
          { id: "ux-d3-t2", title: "Sketsa 5 layar utama", description: "Wireframe tangan untuk alur inti", xpReward: 60, type: "build" },
          { id: "ux-d3-t3", title: "Minta feedback dari 1 teman", description: "Tunjukkan wireframe-mu lalu perbaiki", xpReward: 50, type: "share" },
        ],
      },
      {
        day: 4,
        dayLabel: "Hari 4",
        title: "Visual Design",
        tasks: [
          { id: "ux-d4-t1", title: "Tonton materi Teori Warna: Aturan 60-30-10", description: "Proporsi warna dan jenis palet", xpReward: 60, type: "watch", feedKey: "ux-2" },
          { id: "ux-d4-t2", title: "Buat palet warna", description: "Terapkan aturan 60-30-10 di desainmu", xpReward: 50, type: "build" },
        ],
      },
      {
        day: 5,
        dayLabel: "Hari 5",
        title: "Mockup High-Fidelity",
        tasks: [
          { id: "ux-d5-t1", title: "Desain 3 layar utama di Figma", description: "Halaman utama, detail, dan checkout", xpReward: 120, type: "build" },
          { id: "ux-d5-t2", title: "Tonton materi Design System dari Nol", description: "Pakai token warna dan spasi supaya konsisten", xpReward: 60, type: "watch", feedKey: "ux-5" },
        ],
      },
      {
        day: 6,
        dayLabel: "Hari 6",
        title: "Prototyping",
        tasks: [
          { id: "ux-d6-t1", title: "Tonton materi Micro-interaction yang Bermakna", description: "Animasi kecil yang membuat prototype terasa hidup", xpReward: 50, type: "watch", feedKey: "ux-7" },
          { id: "ux-d6-t2", title: "Bangun prototype interaktif", description: "Hubungkan semua layar dengan alur yang realistis", xpReward: 100, type: "build" },
        ],
      },
      {
        day: 7,
        dayLabel: "Hari 7",
        title: "Capstone Project",
        tasks: [
          { id: "ux-d7-t1", title: "Studi kasus yang sudah diuji", description: "Uji prototype-mu dengan 1 orang lalu publikasikan studi kasusnya", xpReward: 150, type: "build" },
          { id: "ux-d7-t2", title: "Bagikan di Dribbble atau LinkedIn", description: "Posting studi kasusmu dengan #FYPChallenge", xpReward: 80, type: "share" },
        ],
      },
    ],
  },
  badges: [
    { id: "ux-b1", name: "Figma Wizard", icon: "🎨" },
    { id: "ux-b2", name: "User Advocate", icon: "👥" },
    { id: "ux-b3", name: "Wireframe Pro", icon: "📐" },
    { id: "ux-b4", name: "System Builder", icon: "🧩" },
    { id: "ux-b5", name: "Pixel Perfect", icon: "✨" },
  ],
}

// ============================================================
// DIGITAL MARKETING
// ============================================================
const digitalMarketingContent: CareerContent = {
  levelTitle: "Digital Marketing",
  topSkills: ["Google Ads", "SEO", "Content Strategy", "Analytics", "Social Media"],
  feed: [
    {
      id: "dm-1",
      type: "video",
      title: "Dasar Google Ads",
      creator: "FYP Learning",
      description: "Match type, Quality Score, dan kenapa bid kecil bisa menang",
      duration: "Micro-lesson",
      skillTag: "Google Ads",
      xpReward: 90,
    },
    {
      id: "dm-2",
      type: "skill",
      title: "7 Pola Hook Copywriting",
      creator: "FYP Learning",
      description: "Pola kalimat pembuka yang bikin orang lanjut membaca",
      duration: "Micro-lesson",
      skillTag: "Copywriting",
      xpReward: 50,
    },
    {
      id: "dm-3",
      type: "video",
      title: "Strategi Konten TikTok untuk Brand",
      creator: "FYP Learning",
      description: "Hook 2 detik, gaya native, kolaborasi kreator, dan metrik yang penting",
      duration: "Micro-lesson",
      skillTag: "Social Media",
      xpReward: 100,
    },
    {
      id: "dm-4",
      type: "article",
      title: "SEO untuk Pasar Indonesia",
      creator: "FYP Learning",
      description: "Search intent, keyword bahasa sehari-hari, dan cek on-page dasar",
      duration: "Micro-lesson",
      skillTag: "SEO",
      xpReward: 70,
    },
    {
      id: "dm-5",
      type: "video",
      title: "Email Marketing yang Diklik",
      creator: "FYP Learning",
      description: "Subject line, segmentasi, satu CTA, dan metrik yang bisa dipercaya",
      duration: "Micro-lesson",
      skillTag: "Email Marketing",
      xpReward: 80,
    },
    {
      id: "dm-6",
      type: "article",
      title: "GA4 dalam 1 Menit",
      creator: "FYP Learning",
      description: "Model berbasis event, key events, dan UTM untuk melacak kampanye",
      duration: "Micro-lesson",
      skillTag: "Analytics",
      xpReward: 80,
    },
    {
      id: "dm-7",
      type: "video",
      title: "Content Pillar & Topic Cluster",
      creator: "FYP Learning",
      description: "Rencanakan konten yang konsisten dan bantu SEO",
      duration: "Micro-lesson",
      skillTag: "Content Strategy",
      xpReward: 110,
    },
  ],
  weeklyQuest: {
    title: "Luncurkan Kampanye Marketing Pertamamu dalam 7 Hari",
    description: "Dari riset pasar sampai kampanye live dalam seminggu",
    days: [
      {
        day: 1,
        dayLabel: "Hari 1",
        title: "Riset Pasar",
        tasks: [
          { id: "dm-d1-t1", title: "Tonton materi SEO untuk Pasar Indonesia", description: "Pahami search intent dan bahasa calon pelanggan", xpReward: 50, type: "watch", feedKey: "dm-4" },
          { id: "dm-d1-t2", title: "Jawab kuis SEO", description: "Cek pemahamanmu, jawab benar dapat XP tambahan", xpReward: 40, type: "quiz", feedKey: "quiz-dm-4" },
          { id: "dm-d1-t3", title: "Tentukan target audiens", description: "Buat 1 persona pelanggan yang detail", xpReward: 80, type: "build" },
        ],
      },
      {
        day: 2,
        dayLabel: "Hari 2",
        title: "Pilih Channel",
        tasks: [
          { id: "dm-d2-t1", title: "Tonton materi Strategi Konten TikTok untuk Brand", description: "Kapan TikTok cocok untuk produkmu", xpReward: 50, type: "watch", feedKey: "dm-3" },
          { id: "dm-d2-t2", title: "Pilih channel utama", description: "Jelaskan alasannya berdasarkan audiens dan budget", xpReward: 60, type: "build" },
        ],
      },
      {
        day: 3,
        dayLabel: "Hari 3",
        title: "Bikin Konten",
        tasks: [
          { id: "dm-d3-t1", title: "Tonton materi 7 Pola Hook Copywriting", description: "Kalimat pembuka yang bikin orang lanjut membaca", xpReward: 50, type: "watch", feedKey: "dm-2" },
          { id: "dm-d3-t2", title: "Tulis 3 variasi copy iklan", description: "Coba sudut pandang dan hook yang berbeda", xpReward: 80, type: "build" },
          { id: "dm-d3-t3", title: "Buat 1 aset visual", description: "Pakai Canva atau Figma untuk materi iklanmu", xpReward: 60, type: "build" },
        ],
      },
      {
        day: 4,
        dayLabel: "Hari 4",
        title: "Setup Kampanye",
        tasks: [
          { id: "dm-d4-t1", title: "Tonton materi Dasar Google Ads", description: "Match type, Quality Score, dan Ad Rank", xpReward: 60, type: "watch", feedKey: "dm-1" },
          { id: "dm-d4-t2", title: "Pasang tracking di GA4", description: "Atur event dan key event untuk kampanyemu", xpReward: 80, type: "build" },
        ],
      },
      {
        day: 5,
        dayLabel: "Hari 5",
        title: "Launch & Pantau",
        tasks: [
          { id: "dm-d5-t1", title: "Luncurkan kampanyemu", description: "Mulai dengan tes budget kecil", xpReward: 100, type: "build" },
          { id: "dm-d5-t2", title: "Tonton materi GA4 dalam 1 Menit", description: "Supaya bisa membaca hasil 24 jam pertama", xpReward: 50, type: "watch", feedKey: "dm-6" },
        ],
      },
      {
        day: 6,
        dayLabel: "Hari 6",
        title: "Optimasi",
        tasks: [
          { id: "dm-d6-t1", title: "Jawab kuis hook copywriting", description: "Cek lagi sebelum menulis ulang copy-mu", xpReward: 50, type: "quiz", feedKey: "quiz-dm-2" },
          { id: "dm-d6-t2", title: "Lakukan 1 optimasi", description: "Berdasarkan data kampanyemu", xpReward: 80, type: "build" },
        ],
      },
      {
        day: 7,
        dayLabel: "Hari 7",
        title: "Capstone Project",
        tasks: [
          { id: "dm-d7-t1", title: "Rencana & laporan kampanye", description: "Rencana kampanye lengkap dengan metrik dan langkah berikutnya", xpReward: 150, type: "build" },
          { id: "dm-d7-t2", title: "Bagikan di LinkedIn", description: "Posting hasil kampanyemu dengan #FYPChallenge", xpReward: 80, type: "share" },
        ],
      },
    ],
  },
  badges: [
    { id: "dm-b1", name: "Ad Strategist", icon: "🎯" },
    { id: "dm-b2", name: "Content Creator", icon: "✍️" },
    { id: "dm-b3", name: "Analytics Pro", icon: "📈" },
    { id: "dm-b4", name: "Growth Hacker", icon: "🚀" },
    { id: "dm-b5", name: "Brand Builder", icon: "💎" },
  ],
}

// ============================================================
// PRODUCT MANAGER
// ============================================================
const productManagerContent: CareerContent = {
  levelTitle: "Product Manager",
  topSkills: ["Strategy", "User Research", "Analytics", "Roadmapping", "Stakeholder Management"],
  feed: [
    {
      id: "pm-1",
      type: "video",
      title: "Menulis PRD yang Jelas",
      creator: "FYP Learning",
      description: "Masalah, tujuan, scope, non-goals, dan requirement dalam satu dokumen",
      duration: "Micro-lesson",
      skillTag: "Documentation",
      xpReward: 90,
    },
    {
      id: "pm-2",
      type: "skill",
      title: "Prioritas: RICE, ICE, MoSCoW",
      creator: "FYP Learning",
      description: "Tiga framework untuk memutuskan fitur mana yang dikerjakan duluan",
      duration: "Micro-lesson",
      skillTag: "Strategy",
      xpReward: 60,
    },
    {
      id: "pm-3",
      type: "video",
      title: "Product Discovery: Uji Sebelum Bangun",
      creator: "FYP Learning",
      description: "Empat risiko produk dan cara mengujinya dengan murah",
      duration: "Micro-lesson",
      skillTag: "Discovery",
      xpReward: 120,
    },
    {
      id: "pm-4",
      type: "article",
      title: "Cara Bilang \"Tidak\" ke Stakeholder",
      creator: "FYP Learning",
      description: "Pahami kebutuhan, tunjukkan trade-off, dan tawarkan alternatif",
      duration: "Micro-lesson",
      skillTag: "Communication",
      xpReward: 70,
    },
    {
      id: "pm-5",
      type: "video",
      title: "North Star Metric",
      creator: "FYP Learning",
      description: "Satu metrik yang mencerminkan nilai bagi pengguna",
      duration: "Micro-lesson",
      skillTag: "Metrics",
      xpReward: 110,
    },
    {
      id: "pm-6",
      type: "article",
      title: "User Story Mapping",
      creator: "FYP Learning",
      description: "Format user story, backbone, dan cara menentukan MVP",
      duration: "Micro-lesson",
      skillTag: "Planning",
      xpReward: 80,
    },
    {
      id: "pm-7",
      type: "video",
      title: "Go-to-Market B2B",
      creator: "FYP Learning",
      description: "ICP, positioning, pricing, dan sales-led vs product-led",
      duration: "Micro-lesson",
      skillTag: "GTM",
      xpReward: 100,
    },
  ],
  weeklyQuest: {
    title: "Rilis Fitur Produk Pertamamu dalam 7 Hari",
    description: "Dari menemukan masalah sampai fitur dirilis dalam seminggu",
    days: [
      {
        day: 1,
        dayLabel: "Hari 1",
        title: "Temukan Masalah",
        tasks: [
          { id: "pm-d1-t1", title: "Tonton materi Product Discovery", description: "Empat risiko produk dan cara mengujinya dengan murah", xpReward: 50, type: "watch", feedKey: "pm-3" },
          { id: "pm-d1-t2", title: "Jawab kuis product discovery", description: "Cek pemahamanmu, jawab benar dapat XP tambahan", xpReward: 50, type: "quiz", feedKey: "quiz-pm-3" },
          { id: "pm-d1-t3", title: "Wawancarai 3 pengguna", description: "Temukan satu masalah nyata yang layak diselesaikan", xpReward: 100, type: "build" },
        ],
      },
      {
        day: 2,
        dayLabel: "Hari 2",
        title: "Cari Solusi",
        tasks: [
          { id: "pm-d2-t1", title: "Tonton materi User Story Mapping", description: "Petakan alur pengguna dan tentukan MVP", xpReward: 50, type: "watch", feedKey: "pm-6" },
          { id: "pm-d2-t2", title: "Kumpulkan 10 ide solusi", description: "Pakai SCAMPER atau Crazy Eights", xpReward: 80, type: "build" },
        ],
      },
      {
        day: 3,
        dayLabel: "Hari 3",
        title: "Prioritas",
        tasks: [
          { id: "pm-d3-t1", title: "Tonton materi Prioritas: RICE, ICE, MoSCoW", description: "Tiga cara memilih fitur yang dikerjakan duluan", xpReward: 50, type: "watch", feedKey: "pm-2" },
          { id: "pm-d3-t2", title: "Beri skor 3 ide teratas", description: "Pilih satu yang dikerjakan minggu ini", xpReward: 60, type: "build" },
          { id: "pm-d3-t3", title: "Dapatkan dukungan stakeholder", description: "Presentasikan pilihanmu ke 1 orang", xpReward: 50, type: "share" },
        ],
      },
      {
        day: 4,
        dayLabel: "Hari 4",
        title: "Tulis PRD",
        tasks: [
          { id: "pm-d4-t1", title: "Tonton materi Menulis PRD yang Jelas", description: "Masalah, tujuan, scope, dan non-goals", xpReward: 60, type: "watch", feedKey: "pm-1" },
          { id: "pm-d4-t2", title: "Tulis PRD-mu", description: "Dokumen 1 halaman dengan semua bagian penting", xpReward: 100, type: "build" },
        ],
      },
      {
        day: 5,
        dayLabel: "Hari 5",
        title: "Desain & Spesifikasi",
        tasks: [
          { id: "pm-d5-t1", title: "Buat wireframe", description: "Sketsa alur utama pengguna", xpReward: 80, type: "build" },
          { id: "pm-d5-t2", title: "Tonton materi North Star Metric", description: "Lalu tentukan metrik sukses fiturmu", xpReward: 50, type: "watch", feedKey: "pm-5" },
        ],
      },
      {
        day: 6,
        dayLabel: "Hari 6",
        title: "Bangun & Uji",
        tasks: [
          { id: "pm-d6-t1", title: "Tonton materi Cara Bilang \"Tidak\" ke Stakeholder", description: "Menjaga scope saat bekerja dengan tim engineering", xpReward: 80, type: "watch", feedKey: "pm-4" },
          { id: "pm-d6-t2", title: "Pasang analytics tracking", description: "Event, funnel, dan dashboard", xpReward: 60, type: "build" },
        ],
      },
      {
        day: 7,
        dayLabel: "Hari 7",
        title: "Capstone Project",
        tasks: [
          { id: "pm-d7-t1", title: "Rilis ke 10% pengguna", description: "Mulai dengan rollout kecil", xpReward: 100, type: "build" },
          { id: "pm-d7-t2", title: "Studi kasus produk", description: "PRD, wireframe, metrik, dan retrospektif peluncuran dalam satu dokumen", xpReward: 150, type: "build" },
          { id: "pm-d7-t3", title: "Bagikan di LinkedIn", description: "Posting cerita rilismu dengan #FYPChallenge", xpReward: 80, type: "share" },
        ],
      },
    ],
  },
  badges: [
    { id: "pm-b1", name: "Product Strategist", icon: "🧠" },
    { id: "pm-b2", name: "User Champion", icon: "❤️" },
    { id: "pm-b3", name: "Shipper", icon: "🚀" },
    { id: "pm-b4", name: "Data-Driven", icon: "📊" },
    { id: "pm-b5", name: "Storyteller", icon: "📖" },
  ],
}

// ============================================================
// CONTENT REGISTRY
// ============================================================
export const CAREER_CONTENT: Record<string, CareerContent> = {
  "data-analyst": dataAnalystContent,
  "ui-ux-designer": uiUxDesignerContent,
  "digital-marketing": digitalMarketingContent,
  "product-manager": productManagerContent,
}

/** Valid career track IDs. Keep in sync with the check constraints in supabase/migrations. */
export const CAREER_TRACK_IDS = [
  "data-analyst",
  "ui-ux-designer",
  "digital-marketing",
  "product-manager",
] as const
export type CareerTrackId = (typeof CAREER_TRACK_IDS)[number]

export function getCareerContent(careerTrack: string): CareerContent {
  return CAREER_CONTENT[careerTrack] || dataAnalystContent
}

// ============================================================
// CAPSTONE BRIEFS — the Day 7 "build" task whose output becomes a
// Skill Portfolio entry. Task IDs are stored in Supabase; don't rename them.
// ============================================================
export interface CapstoneBrief {
  taskId: string
  title: string
  brief: string
  deliverables: string[]
  evidenceHint: string
}

export const CAPSTONES: Record<CareerTrackId, CapstoneBrief> = {
  "data-analyst": {
    taskId: "da-d7-t1",
    title: "Analisis Dataset E-commerce",
    brief:
      "Pilih dataset e-commerce publik (mis. Kaggle) dan jawab 5 pertanyaan bisnis dengan SQL. Tutup dengan 3 insight dan 1 rekomendasi.",
    deliverables: [
      "5 query SQL beserta pertanyaan bisnisnya",
      "Ringkasan hasil (tabel atau grafik)",
      "3 insight + 1 rekomendasi bisnis",
    ],
    evidenceHint: "Link GitHub, Google Colab/Sheets, atau Tableau Public",
  },
  "ui-ux-designer": {
    taskId: "ux-d7-t1",
    title: "Case Study Desain yang Diuji Pengguna",
    brief:
      "Rapikan prototype dari minggu ini, uji dengan minimal 1 orang, lalu tulis case study singkat: masalah, proses, temuan usability test, dan perbaikannya.",
    deliverables: [
      "Prototype interaktif",
      "Catatan usability test (minimal 1 peserta)",
      "Case study: masalah → proses → hasil",
    ],
    evidenceHint: "Link Figma prototype, Behance, Dribbble, atau Notion",
  },
  "digital-marketing": {
    taskId: "dm-d7-t1",
    title: "Rencana & Laporan Kampanye",
    brief:
      "Susun rencana kampanye digital untuk satu produk atau UMKM: target audiens, channel, materi iklan, anggaran, dan metrik sukses. Jika sempat menjalankan, sertakan hasilnya.",
    deliverables: [
      "Persona target + pemilihan channel",
      "Contoh materi iklan / konten",
      "Metrik sukses (KPI) dan rencana evaluasi",
    ],
    evidenceHint: "Link Google Slides/Docs, Canva, atau Notion",
  },
  "product-manager": {
    taskId: "pm-d7-t2",
    title: "Product Case Study",
    brief:
      "Gabungkan hasil minggu ini menjadi satu dokumen: masalah pengguna, PRD singkat, wireframe alur utama, metrik sukses, dan retrospektif.",
    deliverables: [
      "PRD 1 halaman",
      "Wireframe alur utama",
      "Metrik sukses + retrospektif",
    ],
    evidenceHint: "Link Notion, Google Docs, atau Figma",
  },
}

export function getCapstone(careerTrack: string): CapstoneBrief | null {
  return (CAPSTONES as Record<string, CapstoneBrief>)[careerTrack] ?? null
}

export function isCapstoneTask(taskId: string): boolean {
  return Object.values(CAPSTONES).some((c) => c.taskId === taskId)
}

// ============================================================
// USER PROGRESS (localStorage shape)
// ============================================================
export interface UserProgress {
  completedTasks: string[] // task IDs
  /** Legacy field, no longer displayed: it was never calculated. */
  currentStreak: number
  lastActiveDate: string // ISO date
  /** Legacy stored total; the UI uses computeXP(completedTasks) instead. */
  totalXP: number
}

export const DEFAULT_PROGRESS: UserProgress = {
  completedTasks: [],
  currentStreak: 0,
  lastActiveDate: new Date().toISOString().split("T")[0],
  totalXP: 0,
}

// ============================================================
// DERIVED STATS — everything shown to users is computed from
// completedTasks, never seeded or hardcoded.
// ============================================================
const TASK_XP: Record<string, number> = Object.fromEntries(
  Object.values(CAREER_CONTENT).flatMap((c) =>
    c.weeklyQuest.days.flatMap((d) => d.tasks.map((t) => [t.id, t.xpReward] as const))
  )
)

/** Total XP earned, summed from completed quest tasks across all tracks. */
export function computeXP(completedTasks: readonly string[]): number {
  return completedTasks.reduce((sum, id) => sum + (TASK_XP[id] ?? 0), 0)
}

export const XP_PER_LEVEL = 250

/** Level 1 at 0 XP, +1 level every XP_PER_LEVEL. */
export function getLevel(xp: number) {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1
  const intoLevel = xp % XP_PER_LEVEL
  return { level, intoLevel, toNext: XP_PER_LEVEL - intoLevel, progress: intoLevel / XP_PER_LEVEL }
}

/** Completed quest days needed for each badge, in the track's badge order. */
const BADGE_DAY_THRESHOLDS = [1, 2, 4, 6, 7]

export function getBadgeStatus(careerTrack: string, completedDays: number) {
  return getCareerContent(careerTrack).badges.map((badge, i) => {
    const daysRequired = BADGE_DAY_THRESHOLDS[i] ?? BADGE_DAY_THRESHOLDS[BADGE_DAY_THRESHOLDS.length - 1]
    return { ...badge, daysRequired, earned: completedDays >= daysRequired }
  })
}
