import type { Lesson } from "@/lib/lessons"

/** Digital Marketing micro-lessons (original FYP content). */
export const DM_LESSONS: Record<string, Lesson> = {
  "dm-1": {
    slides: [
      { kind: "hook", text: "Iklan dengan bid lebih kecil bisa tampil di atas pesaing.", sub: "Dasar Google Ads" },
      {
        kind: "list",
        heading: "3 jenis match type",
        items: [
          "Broad: tampil untuk pencarian yang terkait",
          "Phrase: pencarian harus memuat makna frasamu",
          "Exact: pencarian bermakna sama dengan keyword",
        ],
      },
      {
        kind: "list",
        heading: "Quality Score dinilai dari",
        items: ["Expected CTR: seberapa mungkin iklan diklik", "Ad relevance: iklan cocok dengan keyword", "Landing page experience: halaman tujuan relevan dan nyaman"],
      },
      {
        kind: "point",
        heading: "Ad Rank",
        body: "Posisi iklan ditentukan oleh bid dan kualitas iklan, bukan bid saja. Karena itu iklan yang relevan bisa menang meski bid-nya lebih rendah.",
      },
      {
        kind: "point",
        heading: "Mulai dengan aman",
        body: "Pasang tracking konversi dulu, tambahkan negative keyword untuk pencarian yang tidak relevan, dan mulai dengan budget kecil sambil memantau hasilnya.",
        example: "Jual kursus berbayar? Tambahkan \"gratis\" sebagai negative keyword.",
      },
      {
        kind: "quiz",
        question: "Iklan A bid-nya lebih tinggi, tapi iklan B tampil lebih atas. Kenapa bisa?",
        options: ["Google memilih secara acak", "Kualitas dan relevansi iklan B lebih baik", "Iklan B dibuat lebih dulu"],
        answer: 1,
        explain: "Ad Rank menggabungkan bid dengan kualitas iklan dan landing page.",
      },
    ],
  },

  "dm-2": {
    slides: [
      { kind: "hook", text: "Kalimat pertama menentukan apakah sisanya dibaca.", sub: "Hook copywriting" },
      {
        kind: "list",
        heading: "Pola hook yang sering dipakai",
        ordered: true,
        items: [
          "Pertanyaan: \"Masih bingung mulai belajar data?\"",
          "Angka spesifik: \"3 kesalahan CV fresh graduate\"",
          "Rasa penasaran: \"Ini alasan lamaranmu tidak dibalas\"",
          "Sebut masalahnya: \"Capek scroll lowongan tanpa hasil?\"",
        ],
      },
      {
        kind: "list",
        heading: "Pola lainnya",
        ordered: true,
        items: [
          "Kontras: \"Bukan kurang skill, tapi kurang bukti\"",
          "Cerita singkat: \"Tahun lalu aku ditolak 30 kali…\"",
          "Janji manfaat: \"Bikin portofolio pertama dalam 7 hari\"",
        ],
      },
      {
        kind: "point",
        heading: "Fokus ke pembaca",
        body: "Tulis dari sudut pandang masalah dan keinginan pembaca, bukan fitur produkmu. Lalu pastikan isinya menepati janji hook. Hook yang menipu merusak kepercayaan.",
      },
      {
        kind: "quiz",
        question: "Mana hook yang paling fokus ke pembaca?",
        options: ["\"Aplikasi kami punya 50 fitur canggih\"", "\"Capek belajar tanpa tahu hasilnya?\"", "\"Kami perusahaan terbaik di bidangnya\""],
        answer: 1,
        explain: "Hook ini menyebut masalah yang dirasakan pembaca.",
      },
    ],
  },

  "dm-3": {
    slides: [
      { kind: "hook", text: "Di TikTok, kamu punya sekitar 2 detik sebelum orang scroll.", sub: "Strategi konten TikTok untuk brand" },
      {
        kind: "list",
        heading: "Yang bekerja di TikTok",
        items: [
          "Hook visual atau teks di detik pertama",
          "Gaya native: terasa seperti konten kreator, bukan iklan TV",
          "Ikut tren dan audio yang relevan dengan brand",
          "Caption di layar karena banyak orang menonton tanpa suara",
        ],
      },
      {
        kind: "point",
        heading: "Kolaborasi kreator",
        body: "Kreator sudah punya kepercayaan audiensnya. Berikan brief yang jelas soal pesan utama, tapi biarkan mereka menyampaikannya dengan gaya sendiri.",
      },
      {
        kind: "point",
        heading: "Uji, jangan menebak",
        body: "Buat beberapa versi hook untuk ide yang sama, lalu lihat mana yang paling lama ditonton. Metrik penting: watch time, completion rate, share, dan save.",
      },
      {
        kind: "quiz",
        question: "Brand mengunggah ulang iklan TV 60 detik ke TikTok. Apa masalah utamanya?",
        options: ["Durasinya kurang panjang", "Formatnya tidak native dan hook-nya lambat", "TikTok tidak mengizinkan iklan"],
        answer: 1,
        explain: "Konten TikTok yang berhasil terasa seperti konten kreator dan langsung menarik perhatian.",
      },
    ],
  },

  "dm-4": {
    slides: [
      { kind: "hook", text: "Orang Indonesia mencari \"cara\", bukan \"how to\".", sub: "SEO untuk pasar Indonesia" },
      {
        kind: "list",
        heading: "4 jenis search intent",
        items: [
          "Informasional: \"cara membuat CV\"",
          "Navigasional: \"login BCA mobile\"",
          "Komersial: \"laptop terbaik untuk mahasiswa\"",
          "Transaksional: \"beli laptop asus cicilan 0%\"",
        ],
      },
      {
        kind: "point",
        heading: "Pakai bahasa pencarinya",
        body: "Riset keyword dalam bahasa Indonesia sehari-hari, termasuk singkatan dan bahasa campur yang memang diketik orang.",
        example: "\"hp\" lebih sering dicari daripada \"ponsel\".",
      },
      {
        kind: "list",
        heading: "Cek on-page dasar",
        items: [
          "Keyword utama di title dan H1",
          "Meta description yang mengajak klik",
          "Halaman cepat di HP, karena mayoritas pencarian dari mobile",
          "Link ke artikel terkait di situsmu sendiri",
        ],
      },
      {
        kind: "quiz",
        question: "Orang mengetik \"cara membuat CV ATS\". Konten apa yang paling cocok?",
        options: ["Halaman harga jasa CV", "Panduan langkah demi langkah", "Halaman profil perusahaan"],
        answer: 1,
        explain: "Intent-nya informasional: pencari ingin belajar caranya.",
      },
    ],
  },

  "dm-5": {
    slides: [
      { kind: "hook", text: "Email masih jadi salah satu channel yang paling kamu kendalikan.", sub: "Email marketing" },
      {
        kind: "point",
        heading: "Kenapa email?",
        body: "Followers media sosial bergantung pada algoritma platform. Daftar email adalah milikmu: kamu yang menentukan kapan dan apa yang dikirim.",
      },
      {
        kind: "list",
        heading: "Email yang dibuka & diklik",
        items: [
          "Subject line singkat dan spesifik",
          "Segmentasi: kirim konten sesuai minat penerima",
          "Satu tujuan, satu tombol CTA",
          "Nyaman dibaca di layar HP",
        ],
      },
      {
        kind: "point",
        heading: "Hati-hati dengan open rate",
        body: "Fitur privasi seperti Apple Mail Privacy Protection bisa membuat email tercatat dibuka padahal tidak. Click rate dan konversi biasanya lebih bisa dipercaya.",
      },
      {
        kind: "quiz",
        question: "Metrik mana yang paling bisa diandalkan untuk menilai kampanye email?",
        options: ["Open rate saja", "Click rate dan konversi", "Jumlah email yang terkirim"],
        answer: 1,
        explain: "Open rate bisa terdistorsi oleh fitur privasi, sedangkan klik menunjukkan tindakan nyata.",
      },
    ],
  },

  "dm-6": {
    slides: [
      { kind: "hook", text: "Di GA4, hampir semua hal dicatat sebagai event.", sub: "GA4 dalam 1 menit" },
      {
        kind: "point",
        heading: "Model berbasis event",
        body: "Setiap interaksi dicatat sebagai event: page_view, scroll, klik, sampai pembelian. Ini berbeda dari Universal Analytics yang berbasis session dan pageview.",
      },
      {
        kind: "point",
        heading: "Key events",
        body: "Event yang paling penting bagi bisnis ditandai sebagai key event. Dulu namanya \"conversions\" di GA4.",
        example: "Contoh: sign_up, purchase, generate_lead.",
      },
      {
        kind: "code",
        heading: "UTM: tahu traffic dari mana",
        code: "fyp.app/?utm_source=instagram\n  &utm_medium=social\n  &utm_campaign=launch_jan",
        caption: "Tambahkan UTM di link kampanye supaya sumber traffic tercatat dengan benar.",
      },
      {
        kind: "quiz",
        question: "Kamu ingin tahu berapa pendaftar dari kampanye Instagram. Apa yang perlu disiapkan?",
        options: ["Link dengan UTM dan key event sign_up", "Menghitung jumlah likes", "Melihat jumlah followers"],
        answer: 0,
        explain: "UTM mencatat sumbernya, key event mencatat pendaftarannya.",
      },
    ],
  },

  "dm-7": {
    slides: [
      { kind: "hook", text: "Bingung mau posting apa tiap minggu?", sub: "Content pillar & topic cluster" },
      {
        kind: "point",
        heading: "Content pillar",
        body: "3–5 tema utama yang selalu kamu bahas. Semua konten harus masuk ke salah satu pilar, sehingga brand terasa konsisten.",
        example: "Platform belajar karier: tips belajar, cerita alumni, info lowongan, behind the scenes.",
      },
      {
        kind: "point",
        heading: "Topic cluster",
        body: "Satu halaman utama (pillar page) membahas topik besar secara lengkap, lalu beberapa artikel turunan membahas detailnya dan saling terhubung lewat link. Ini membantu SEO.",
      },
      {
        kind: "list",
        heading: "Satu ide, banyak format",
        items: ["Artikel panjang di blog", "Carousel di Instagram", "Video pendek di TikTok atau Reels", "Ringkasan di newsletter"],
      },
      {
        kind: "quiz",
        question: "Apa manfaat utama content pillar?",
        options: ["Supaya bisa posting tanpa rencana", "Konten konsisten dan mudah direncanakan", "Menggantikan riset audiens"],
        answer: 1,
        explain: "Pilar memberi arah: setiap ide konten punya tempat dan tujuan.",
      },
    ],
  },
}
