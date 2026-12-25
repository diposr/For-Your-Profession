import type { Lesson } from "@/lib/lessons"

/** UI/UX Designer micro-lessons (original FYP content). */
export const UX_LESSONS: Record<string, Lesson> = {
  "ux-1": {
    slides: [
      { kind: "hook", text: "Ubah teks tombol, lalu ukurannya menyesuaikan sendiri.", sub: "Figma Auto Layout" },
      {
        kind: "point",
        heading: "Apa itu Auto Layout?",
        body: "Frame yang mengatur isinya secara otomatis: berjajar ke samping atau ke bawah, dengan jarak dan padding yang konsisten.",
        example: "Pilih elemen, lalu tekan Shift + A.",
      },
      {
        kind: "list",
        heading: "3 pengaturan inti",
        items: ["Direction: horizontal atau vertikal", "Gap: jarak antar elemen", "Padding: jarak isi ke tepi frame"],
      },
      {
        kind: "list",
        heading: "Resizing tiap elemen",
        items: ["Hug contents: menyesuaikan isi", "Fill container: mengisi ruang yang tersisa", "Fixed: ukuran tetap"],
      },
      {
        kind: "point",
        heading: "Kenapa penting?",
        body: "Komponen jadi responsif: kartu, list, dan tombol tetap rapi saat teks lebih panjang atau layarnya beda ukuran. Ini juga lebih dekat dengan cara developer membangun layout (flexbox).",
      },
      {
        kind: "quiz",
        question: "Kamu ingin tombol melebar mengikuti panjang teksnya. Pengaturan apa yang dipakai?",
        options: ["Fixed width", "Hug contents", "Fill container"],
        answer: 1,
        explain: "Hug contents membuat ukuran frame mengikuti isinya.",
      },
    ],
  },

  "ux-2": {
    slides: [
      { kind: "hook", text: "Warna yang terlalu banyak bikin layar terasa ramai.", sub: "Teori warna untuk UI" },
      {
        kind: "point",
        heading: "Aturan 60-30-10",
        body: "60% warna dominan (latar), 30% warna sekunder (kartu, area), 10% warna aksen untuk hal yang paling penting, misalnya tombol utama.",
      },
      {
        kind: "list",
        heading: "Jenis palet",
        items: [
          "Komplementer: berseberangan di roda warna, kontras tinggi",
          "Analog: bersebelahan, terasa harmonis dan tenang",
          "Monokromatik: satu warna dengan berbagai gelap-terang",
        ],
      },
      {
        kind: "point",
        heading: "Warna punya makna",
        body: "Merah sering dibaca sebagai bahaya atau error, hijau sebagai sukses. Pakai konsisten supaya pengguna tidak perlu menebak.",
        example: "Tombol \"Hapus akun\" merah, notifikasi \"Pembayaran berhasil\" hijau.",
      },
      {
        kind: "point",
        heading: "Jangan andalkan warna saja",
        body: "Sekitar 1 dari 12 laki-laki buta warna. Tambahkan ikon atau teks, misalnya ✓ dan ✕, bukan hanya hijau dan merah.",
      },
      {
        kind: "quiz",
        question: "Dalam aturan 60-30-10, warna mana yang dipakai untuk tombol utama?",
        options: ["Yang 60%", "Yang 30%", "Yang 10%"],
        answer: 2,
        explain: "Warna aksen 10% dipakai hemat supaya hal terpenting langsung menonjol.",
      },
    ],
  },

  "ux-3": {
    slides: [
      { kind: "hook", text: "Banyak pengguna berhenti di halaman checkout. Kenapa?", sub: "Studi kasus: proses redesign" },
      {
        kind: "list",
        heading: "Langkah 1: cari masalahnya",
        items: ["Lihat funnel: di langkah mana orang paling banyak keluar", "Rekam atau amati sesi pengguna", "Wawancara 5 pengguna yang batal bayar"],
      },
      {
        kind: "point",
        heading: "Langkah 2: rumuskan hipotesis",
        body: "Ubah temuan jadi kalimat yang bisa diuji.",
        example: "\"Pengguna batal karena ongkir baru terlihat di langkah terakhir. Kalau ongkir ditampilkan lebih awal, lebih banyak yang menyelesaikan pembayaran.\"",
      },
      {
        kind: "list",
        heading: "Langkah 3–4: desain & uji",
        ordered: true,
        items: ["Sketsa beberapa alternatif, pilih yang paling sederhana", "Buat prototype yang bisa diklik", "Uji dengan 5 pengguna, catat di mana mereka bingung", "Perbaiki, lalu ukur lewat A/B test setelah rilis"],
      },
      {
        kind: "point",
        heading: "Yang ditulis di portofolio",
        body: "Masalah, proses, keputusan desain beserta alasannya, dan hasil. Recruiter ingin melihat cara berpikirmu, bukan hanya layar akhirnya.",
      },
      {
        kind: "quiz",
        question: "Apa langkah pertama yang paling tepat sebelum mendesain ulang checkout?",
        options: ["Langsung bikin UI baru yang lebih bagus", "Cari tahu di mana dan kenapa pengguna berhenti", "Ganti warna tombol bayar"],
        answer: 1,
        explain: "Tanpa memahami masalahnya, redesign hanya tebakan.",
      },
    ],
  },

  "ux-4": {
    slides: [
      { kind: "hook", text: "10 aturan yang dipakai desainer untuk mengecek usability.", sub: "Heuristik Nielsen" },
      {
        kind: "list",
        heading: "Heuristik 1–5",
        ordered: true,
        items: [
          "Visibility of system status: kasih tahu apa yang sedang terjadi",
          "Match with the real world: pakai bahasa pengguna",
          "User control & freedom: sediakan Batal dan Undo",
          "Consistency & standards: hal yang sama terlihat sama",
          "Error prevention: cegah kesalahan sebelum terjadi",
        ],
      },
      {
        kind: "list",
        heading: "Heuristik 6–10",
        ordered: true,
        items: [
          "Recognition over recall: tampilkan pilihan, jangan suruh menghafal",
          "Flexibility & efficiency: jalan pintas untuk pengguna mahir",
          "Aesthetic & minimalist design: buang yang tidak perlu",
          "Help users with errors: pesan error yang jelas dan memberi solusi",
          "Help & documentation: bantuan mudah ditemukan",
        ],
      },
      {
        kind: "point",
        heading: "Contoh di aplikasi",
        body: "Progress bar saat upload (heuristik 1), tombol Undo setelah menghapus pesan (3), dan pesan \"Password minimal 8 karakter\" sebelum submit (5).",
      },
      {
        kind: "quiz",
        question: "Aplikasi menampilkan \"Error 500\" tanpa penjelasan. Heuristik mana yang dilanggar?",
        options: ["Help users recognize, diagnose & recover from errors", "Flexibility & efficiency of use", "Aesthetic & minimalist design"],
        answer: 0,
        explain: "Pesan error harus memakai bahasa yang dimengerti dan memberi jalan keluar.",
      },
    ],
  },

  "ux-5": {
    slides: [
      { kind: "hook", text: "Kenapa tombol di aplikasi besar selalu terlihat sama?", sub: "Design system dari nol" },
      {
        kind: "list",
        heading: "3 lapisan design system",
        ordered: true,
        items: [
          "Design tokens: warna, spasi, radius, tipografi dalam bentuk variabel",
          "Komponen: tombol, input, kartu, dengan semua variannya",
          "Dokumentasi: kapan dan bagaimana memakainya",
        ],
      },
      {
        kind: "code",
        heading: "Contoh design token",
        code: "color.primary    = #FF4D1C\ncolor.text.muted = #999999\nspace.md         = 16px\nradius.lg        = 12px",
        caption: "Ganti satu token, semua komponen yang memakainya ikut berubah.",
      },
      {
        kind: "point",
        heading: "Mulai dari yang paling sering dipakai",
        body: "Audit layar yang sudah ada, kumpulkan tombol dan warna yang mirip-mirip, lalu satukan. Biasanya mulai dari warna, tipografi, tombol, dan input.",
      },
      {
        kind: "point",
        heading: "Jangan lupa state",
        body: "Setiap komponen punya default, hover, pressed, disabled, focus, dan error. State yang tidak didesain akan ditebak oleh developer.",
      },
      {
        kind: "quiz",
        question: "Warna utama brand berubah. Di design system yang baik, apa yang perlu diubah?",
        options: ["Setiap tombol satu per satu", "Satu design token warna", "Semua file desain dibuat ulang"],
        answer: 1,
        explain: "Token adalah satu sumber kebenaran: komponen mengambil nilainya dari situ.",
      },
    ],
  },

  "ux-6": {
    slides: [
      { kind: "hook", text: "Desain yang aksesibel memudahkan semua orang, bukan cuma sebagian.", sub: "Aksesibilitas sejak awal" },
      {
        kind: "list",
        heading: "4 cek dasar",
        items: [
          "Kontras teks minimal 4,5:1 (WCAG AA)",
          "Area sentuh minimal sekitar 44×44 px",
          "Jangan sampaikan info lewat warna saja",
          "Semua gambar penting punya teks alternatif",
        ],
      },
      {
        kind: "point",
        heading: "Pembaca layar",
        body: "Pengguna tunanetra mendengar urutan elemen. Tombol ikon tanpa label akan dibacakan sebagai \"tombol\" saja.",
        example: "Ikon 🔍 diberi label \"Cari\".",
      },
      {
        kind: "point",
        heading: "Ukuran teks & zoom",
        body: "Teks isi minimal 16px di mobile dan jangan kunci zoom. Banyak orang memperbesar tampilan, terutama pengguna lanjut usia.",
      },
      {
        kind: "quiz",
        question: "Form menandai kolom yang salah hanya dengan garis merah. Apa masalahnya?",
        options: ["Merah kurang menarik", "Pengguna buta warna mungkin tidak melihatnya", "Garisnya terlalu tipis untuk desktop"],
        answer: 1,
        explain: "Tambahkan ikon dan pesan teks seperti \"Email tidak valid\" supaya tidak bergantung pada warna.",
      },
    ],
  },

  "ux-7": {
    slides: [
      { kind: "hook", text: "Animasi kecil bisa bikin aplikasi terasa responsif.", sub: "Micro-interaction" },
      {
        kind: "point",
        heading: "Apa itu micro-interaction?",
        body: "Respons kecil atas aksi pengguna: tombol yang mengecil saat ditekan, ikon hati yang berdenyut saat disukai, atau switch yang meluncur.",
      },
      {
        kind: "list",
        heading: "Fungsinya",
        items: ["Memberi feedback: aksi berhasil diterima", "Menunjukkan status: loading, sukses, gagal", "Membantu memahami perubahan: elemen pindah ke mana"],
      },
      {
        kind: "list",
        heading: "Aturan praktis",
        items: [
          "Durasi 150–300 ms untuk interaksi kecil",
          "Pakai easing (ease-out), jangan gerak linear",
          "Setiap animasi harus punya tujuan",
          "Hormati setelan \"reduce motion\" di HP pengguna",
        ],
      },
      {
        kind: "quiz",
        question: "Animasi buka menu 1,2 detik terlihat keren di Dribbble. Di aplikasi nyata?",
        options: ["Bagus, makin lama makin halus", "Terlalu lama, bikin aplikasi terasa lambat", "Tidak masalah asalkan warnanya cerah"],
        answer: 1,
        explain: "Interaksi yang sering dipakai harus cepat. 150–300 ms biasanya cukup.",
      },
    ],
  },
}
