import type { Lesson } from "@/lib/lessons"

/** Product Manager micro-lessons (original FYP content). */
export const PM_LESSONS: Record<string, Lesson> = {
  "pm-1": {
    slides: [
      { kind: "hook", text: "PRD yang baik menjawab \"kenapa\" sebelum \"apa\".", sub: "Menulis PRD" },
      {
        kind: "list",
        heading: "Isi PRD yang ringkas",
        ordered: true,
        items: [
          "Masalah: apa yang dialami pengguna",
          "Tujuan & metrik sukses",
          "Target pengguna",
          "Scope dan non-goals",
          "Requirement & user flow",
          "Pertanyaan terbuka",
        ],
      },
      {
        kind: "point",
        heading: "Non-goals itu penting",
        body: "Tulis juga apa yang tidak dikerjakan. Ini mencegah scope melebar dan membantu engineer fokus.",
        example: "\"Versi ini belum mendukung pembayaran cicilan.\"",
      },
      {
        kind: "point",
        heading: "Engineer bukan tukang ketik",
        body: "Jelaskan masalah dan batasannya, lalu ajak engineer berdiskusi soal solusinya. Mereka sering punya ide yang lebih sederhana.",
      },
      {
        kind: "quiz",
        question: "Bagian mana yang membantu mencegah scope creep?",
        options: ["Non-goals", "Logo produk", "Daftar nama tim"],
        answer: 0,
        explain: "Non-goals menegaskan batas: apa yang sengaja tidak dikerjakan sekarang.",
      },
    ],
  },

  "pm-2": {
    slides: [
      { kind: "hook", text: "Semua fitur terasa penting. Lalu mana yang dikerjakan duluan?", sub: "Framework prioritas" },
      {
        kind: "code",
        heading: "RICE = Reach × Impact × Confidence ÷ Effort",
        code: "Reach       2.000/bulan\nImpact      2 (tinggi)\nConfidence  80%\nEffort      4 orang-minggu\n\n2.000 × 2 × 0,8 ÷ 4 = 800",
        caption: "Bandingkan skor antar ide. Semakin tinggi, semakin layak didahulukan.",
      },
      {
        kind: "point",
        heading: "ICE untuk keputusan cepat",
        body: "Impact, Confidence, dan Ease, masing-masing dinilai 1–10. Lebih ringan dari RICE, cocok untuk eksperimen growth.",
      },
      {
        kind: "list",
        heading: "MoSCoW untuk scope rilis",
        items: ["Must have: tanpa ini rilis gagal", "Should have: penting, tapi bisa menyusul", "Could have: bagus kalau sempat", "Won't have (kali ini): sengaja ditunda"],
      },
      {
        kind: "quiz",
        question: "Dalam RICE, apa yang terjadi pada skor jika effort makin besar?",
        options: ["Skor naik", "Skor turun", "Tidak berpengaruh"],
        answer: 1,
        explain: "Effort adalah pembagi, jadi pekerjaan yang lebih berat menurunkan skor.",
      },
    ],
  },

  "pm-3": {
    slides: [
      { kind: "hook", text: "Banyak fitur dibangun lalu tidak dipakai. Discovery mencegahnya.", sub: "Product discovery" },
      {
        kind: "list",
        heading: "4 risiko yang diuji",
        items: [
          "Value: apakah pengguna mau memakainya?",
          "Usability: apakah mereka bisa memakainya?",
          "Feasibility: apakah tim bisa membangunnya?",
          "Viability: apakah ini masuk akal untuk bisnis?",
        ],
      },
      {
        kind: "list",
        heading: "Cara menguji dengan murah",
        items: [
          "Wawancara pengguna tentang perilaku nyata mereka",
          "Prototype klik untuk usability test",
          "Fake door test: tombol fitur yang belum ada, lalu ukur klik",
          "Spike teknis singkat bersama engineer",
        ],
      },
      {
        kind: "point",
        heading: "Tanyakan masa lalu, bukan masa depan",
        body: "\"Apakah kamu akan memakai fitur ini?\" hampir selalu dijawab ya. Lebih baik tanya \"Kapan terakhir kamu mengalami masalah ini, dan apa yang kamu lakukan?\"",
      },
      {
        kind: "quiz",
        question: "Kamu ingin tahu apakah pengguna tertarik dengan fitur baru sebelum membangunnya. Cara yang paling murah?",
        options: ["Bangun fiturnya secara lengkap", "Fake door test", "Tunggu kompetitor membuatnya"],
        answer: 1,
        explain: "Fake door test mengukur minat nyata tanpa menulis banyak kode.",
      },
    ],
  },

  "pm-4": {
    slides: [
      { kind: "hook", text: "Bilang \"ya\" ke semua orang berarti tidak fokus ke apa pun.", sub: "Menolak request stakeholder" },
      {
        kind: "point",
        heading: "Pahami dulu alasannya",
        body: "Tanyakan masalah apa yang ingin diselesaikan oleh request itu. Kadang ada solusi yang lebih kecil untuk kebutuhan yang sama.",
      },
      {
        kind: "list",
        heading: "Cara bilang tidak",
        items: [
          "Kaitkan dengan tujuan tim saat ini",
          "Tunjukkan trade-off: apa yang tertunda kalau ini dikerjakan",
          "Tawarkan alternatif atau waktu lain",
          "Catat request-nya di backlog dengan transparan",
        ],
      },
      {
        kind: "point",
        heading: "Contoh kalimat",
        body: "\"Aku paham kebutuhan ini penting buat tim sales. Kuartal ini kami fokus menurunkan churn. Kalau ini dikerjakan sekarang, perbaikan onboarding mundur 3 minggu. Bisa kita bahas lagi di planning bulan depan?\"",
      },
      {
        kind: "quiz",
        question: "Apa langkah pertama saat menerima request mendadak dari stakeholder?",
        options: ["Langsung menolak", "Tanya masalah yang ingin diselesaikan", "Langsung masukkan ke sprint"],
        answer: 1,
        explain: "Memahami kebutuhan di balik request membuka pilihan solusi lain.",
      },
    ],
  },

  "pm-5": {
    slides: [
      { kind: "hook", text: "Satu angka yang membuat seluruh tim menuju arah yang sama.", sub: "North Star Metric" },
      {
        kind: "point",
        heading: "Apa itu North Star Metric?",
        body: "Metrik yang paling mencerminkan nilai yang diterima pengguna. Kalau angka ini naik, bisnis biasanya ikut tumbuh.",
      },
      {
        kind: "list",
        heading: "Ciri North Star yang baik",
        items: ["Mencerminkan nilai bagi pengguna", "Bisa dipengaruhi oleh tim produk", "Menjadi indikator awal pendapatan", "Mudah dipahami semua orang"],
      },
      {
        kind: "point",
        heading: "Contoh",
        body: "Untuk aplikasi belajar seperti FYP, kandidatnya adalah jumlah pengguna yang menyelesaikan quest mingguan, bukan jumlah download.",
        example: "Download bisa tinggi meski aplikasinya tidak pernah dipakai.",
      },
      {
        kind: "quiz",
        question: "Mana yang paling cocok sebagai North Star untuk aplikasi musik streaming?",
        options: ["Jumlah download aplikasi", "Total waktu mendengarkan per minggu", "Jumlah karyawan"],
        answer: 1,
        explain: "Waktu mendengarkan menunjukkan pengguna benar-benar mendapat nilai.",
      },
    ],
  },

  "pm-6": {
    slides: [
      { kind: "hook", text: "Backlog panjang sering membuat tim kehilangan gambaran besar.", sub: "User story mapping" },
      {
        kind: "code",
        heading: "Format user story",
        code: "Sebagai mahasiswa akhir,\nsaya ingin melihat lowongan\nsesuai jalur karierku,\nsupaya tidak buang waktu.",
        caption: "Siapa, apa yang diinginkan, dan kenapa.",
      },
      {
        kind: "list",
        heading: "Cara membuat story map",
        ordered: true,
        items: [
          "Tulis langkah utama pengguna dari kiri ke kanan (backbone)",
          "Di bawah tiap langkah, tulis story yang mendukung",
          "Urutkan dari yang paling penting di atas",
          "Tarik garis: bagian atas menjadi MVP",
        ],
      },
      {
        kind: "point",
        heading: "Kenapa berguna?",
        body: "Tim melihat alur pengguna secara utuh, sehingga rilis pertama tetap bisa dipakai dari awal sampai akhir, bukan hanya satu fitur yang sempurna.",
      },
      {
        kind: "quiz",
        question: "Dalam story map, irisan teratas biasanya menjadi apa?",
        options: ["Fitur tambahan", "MVP atau rilis pertama", "Daftar bug"],
        answer: 1,
        explain: "Irisan atas berisi story paling penting di setiap langkah, sehingga alurnya lengkap.",
      },
    ],
  },

  "pm-7": {
    slides: [
      { kind: "hook", text: "Produk bagus tanpa strategi peluncuran sering tidak ditemukan pembeli.", sub: "Go-to-market B2B" },
      {
        kind: "point",
        heading: "Mulai dari ICP",
        body: "Ideal Customer Profile: jenis perusahaan yang paling butuh dan paling mungkin membeli. Tentukan industri, ukuran, masalah, dan siapa pengambil keputusannya.",
      },
      {
        kind: "list",
        heading: "Komponen GTM",
        items: ["Positioning: kenapa kamu, bukan alternatif lain", "Pricing: per pengguna, per pemakaian, atau paket", "Channel: sales, partner, konten, komunitas", "Enablement: materi untuk tim sales"],
      },
      {
        kind: "list",
        heading: "Sales-led vs product-led",
        items: ["Sales-led: tim sales mendekati klien, cocok untuk kontrak besar", "Product-led: pengguna mencoba sendiri lewat free trial, lalu upgrade"],
      },
      {
        kind: "point",
        heading: "Ukur sejak awal",
        body: "Pantau pipeline, conversion rate tiap tahap, CAC (biaya mendapatkan pelanggan), dan berapa lama sampai CAC tertutup oleh pendapatan.",
      },
      {
        kind: "quiz",
        question: "Produk dengan harga kontrak tahunan besar dan proses pembelian panjang biasanya cocok dengan…",
        options: ["Sales-led", "Product-led tanpa tim sales", "Tanpa strategi GTM"],
        answer: 0,
        explain: "Pembelian besar melibatkan banyak pengambil keputusan, sehingga butuh pendekatan sales.",
      },
    ],
  },
}
