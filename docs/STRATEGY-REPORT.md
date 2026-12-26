# FYP Career Proof Engine: Laporan Strategi Produk & Audit Repository

**Tanggal:** 26 Desember 2026
**Basis audit:** branch `main`, commit `780cda2` (sama dengan `origin/main`)
**Konteks:** Pitching Festival Driving Change Series 8, Universitas Trilogi. Deck dikumpulkan 30 Des 2026, kompetisi 27–28 Jan 2027.
**Sifat dokumen:** rekomendasi untuk direview founder. Selama audit ini tidak ada perubahan kode, skema, dependency, environment variable, atau konfigurasi produksi. Tidak ada commit, push, atau deploy.

## Legenda label

| Label | Arti |
|---|---|
| **[VF] VERIFIED FACT** | Sudah dicek langsung di repo, di produksi, atau di sumber eksternal yang dicantumkan |
| **[FA] FOUNDER ASSUMPTION** | Hipotesis dari founder, belum diuji |
| **[INF] INFERENCE** | Kesimpulan saya dari bukti yang ada. Bisa salah |
| **[REC] RECOMMENDATION** | Usulan tindakan |
| **[NV] NEEDS VALIDATION** | Belum bisa dipastikan. Harus diuji atau dicek sebelum dipakai sebagai klaim |

Semua angka harga, biaya, dan threshold di dokumen ini adalah hipotesis kerja, kecuali yang diberi label [VF] beserta sumbernya. Bagian ini bukan benchmark industri.

---

## 1. Executive Summary

**Rekomendasi akhir: VALIDATE FIRST.** Penjelasan lengkap ada di §18.

1. **[VF]** Prototipe FYP berfungsi sebagai **platform belajar karier**. Isinya feed vertikal, micro-lesson, kuis, quest 7 hari, Capstone yang diisi sendiri oleh user, portfolio publik, dan Job Portal berupa deep link. Belum ada simulasi kerja, evaluasi atau penilaian, integrasi AI, pembayaran, maupun analytics event produk.
2. **[VF]** Aset yang paling relevan untuk Career Proof Engine sebenarnya sudah ada. Capstone Data Analyst di repo adalah *"Analisis Dataset E-commerce"* (`lib/content.ts:725`), dengan pipeline `submissions` → `/p/[slug]` yang sudah live di Supabase. Itu bisa jadi kerangka simulasi pertama tanpa perlu dibangun dari nol.
3. **[INF]** Concept C (Career Proof Engine) punya potensi masalah yang paling tajam. Tapi **masalah itu belum tervalidasi**, dan versi lengkapnya terlalu besar: JD upload, AI skill mapping, AI grading, dan library simulasi sekaligus. Yang layak diuji sekarang adalah **satu simulasi Junior Data Analyst, dijalankan manual (concierge), dinilai manusia dengan rubrik, lalu direvisi**. Tanpa AI dulu.
4. **[INF]** Hipotesis masalah terkuat menurut saya adalah **H3 (Application Gap) ditambah tidak adanya feedback**. Momennya spesifik: kandidat menghadapi take-home test atau case interview, tidak tahu standar jawaban yang diharapkan, dan tidak pernah tahu kenapa gagal. **[NV]** Risiko terbesarnya: kalau kebanyakan kandidat gugur di tahap screening CV (H1), simulasi baru bernilai jika rekruter benar-benar melihat portfolio. Asumsi ini paling mungkin salah.
5. **[INF]** Biaya AI bukan kendala utama. Satu kali evaluasi diperkirakan sekitar Rp800–2.700 per submission dengan Sonnet 5.5 atau Opus 5.5 (§10.4, §12). Kendala sebenarnya ada pada **biaya review manusia**, **pembuatan kasus yang terkalibrasi**, dan **CAC**. Pada harga Rp25.000, review praktisi per submission membuat margin negatif.
6. **[REC]** Selama 30 hari ke depan, jalankan 25 wawancara masalah (10 mahasiswa tingkat akhir, 10 fresh grad, 5 praktisi atau hiring manager) dan satu kohort concierge berisi 15–30 peserta. Setelah itu uji **pembayaran nyata** untuk simulasi kedua. Hasilnya dibawa ke panggung 27–28 Jan sebagai bukti, bukan klaim.
7. **[REC]** Fitur yang perlu dihentikan atau disembunyikan dari jalur utama: quest XP dan badge sebagai pusat pengalaman, "Become a Creator", menu "Segera hadir", tombol bookmark yang tidak tersimpan, dan ide JD upload atau AI skill mapping untuk MVP. Kodenya **tidak dihapus** (Rule 7). Cukup tidak dipakai di jalur MVP.

---

## 2. Existing Product Audit

### 2.1 Struktur produk

**Halaman dan route [VF]**

| Route / layar | File | Fungsi |
|---|---|---|
| `/` (app utama, satu halaman dengan tab) | `app/(app)/page.tsx` | Tiga tab: Feed, Quest, Profile (`activeTab: "feed" \| "quest" \| "profile"`, baris 31) |
| Auth | `components/screens/auth.tsx` | Email + password: `supabase.auth.signUp` (baris 73), `signInWithPassword` (baris 85) |
| Onboarding | `components/screens/onboarding.tsx`, `lib/onboarding.ts` | Langkah: career → level → goal. Langkah yang sudah terjawab dilewati |
| Feed | `components/screens/feed.tsx`, `lib/feed-order.ts` | Feed vertikal berisi video, micro-lesson, dan kuis. Urutannya disesuaikan dengan level |
| Quest | `components/screens/quest.tsx`, `lib/quest-level.ts` | Quest 7 hari. Task dicentang sendiri, ada XP, badge, dan rekomendasi task per level |
| Profile | `components/screens/profile.tsx` | Statistik, badge, menu ke Portfolio, Job Portal, Level & Tujuan |
| Portfolio (editor) | `components/screens/portfolio.tsx` | Identitas, daftar Capstone, toggle publik, tombol publish |
| Job Portal | `components/screens/job-portal.tsx`, `lib/job-search.ts` | Deep link pencarian ke LinkedIn, Glints, JobStreet, Kalibrr dengan filter level (baris 61) |
| Pengaturan learner | `components/screens/learner-settings.tsx` | Ubah level dan tujuan |
| `/p/[slug]` (portfolio publik) | `app/p/[slug]/page.tsx` | SSR, `noindex`, ada disclaimer "self-submitted" |

**Navigasi [VF]:** tab bawah Feed / Quest / Profile. Portfolio dan Job Portal hanya bisa diakses dari dalam Profile.

**User journey saat ini [VF]:**

```
Buka app → (cloud: daftar/masuk) → Onboarding (karier → level → tujuan)
→ Feed (26 item per track: 12 video, 7 materi, 7 kuis)
→ Quest 7 hari (centang task → XP → badge hari 1, 2, 4, 6, 7)
→ Hari 7: Capstone (isi form + link bukti https)
→ Profile → Portfolio → Publish → /p/[slug]
→ (opsional) Job Portal → deep link ke platform lowongan eksternal
```

**Apa yang sekarang disebut "Skill Portfolio" [VF]:** kumpulan entri Capstone yang ditulis sendiri oleh user (judul, masalah, pendekatan, hasil, `evidence_url`, skills), disimpan di tabel `submissions` dan ditampilkan di `/p/[slug]`. Entri baru selalu privat (`app/actions/submissions.ts:91`). Tidak ada verifikasi, penilaian, atau reviewer, dan halaman publiknya pun menyebut itu secara jujur.

### 2.2 Implementasi teknis

| Area | Temuan | Label |
|---|---|---|
| Arsitektur | Next.js 16.2.4 App Router, satu halaman client dengan state tab (`hooks/use-app-state.ts`), server actions di `app/actions/profile.ts` dan `app/actions/submissions.ts` | [VF] |
| Mode | cloud (env Supabase ada), local (localStorage), demo (`?demo=1`, hanya di memori, tur otomatis) via `hooks/use-demo-mode.ts` | [VF] |
| Supabase | `@supabase/ssr` 0.12.7 dan `supabase-js` 2.121. Client, server, dan proxy ada di `lib/supabase/*`. Live di produksi: `/p/rina-pratama` dirender dari Supabase | [VF] |
| Skema DB | `profiles`, `task_completions`, `submissions` dengan **12 policy RLS** (`supabase/migrations/20261225000000_portfolio_mvp.sql`) | [VF] |
| Preferensi learner | Level dan tujuan disimpan di `user_metadata` (`fyp_level`, `fyp_goal`) untuk mode cloud, atau di localStorage | [VF] |
| Konten | Statis di TypeScript: `lib/content.ts`, `lib/lessons*.ts` (`lib/lessons.ts` = DA), `lib/videos.ts`. Tidak ada CMS | [VF] |
| Video | Embed dari 37 kreator YouTube/TikTok dengan kredit. Video tidak di-upload ulang | [VF] |
| Kuis | Jawaban dan XP kuis **hanya di localStorage** (`hooks/use-quest-progress.ts:19–32`), jadi tidak ikut pindah antar-device | [VF] |
| Progress quest | Mode cloud: `task_completions`. Status task berasal dari centang user sendiri | [VF] |
| Capstone | Validasi zod, `evidence_url` wajib https (`app/actions/submissions.ts:26–33`). Draft disimpan lokal (`lib/drafts.ts`) | [VF] |
| AI / LLM | **Tidak ada integrasi sama sekali** | [VF] |
| API eksternal | Hanya Supabase dan embed video. Job Portal berupa URL pencarian, bukan API | [VF] |
| Analytics | `@vercel/analytics` 1.6.1, hanya page view. **Tidak ada event produk** | [VF] |
| Pembayaran / notifikasi | Tidak ada | [VF] |
| Test | 138 test `node:test` untuk modul pure (`tests/*.test.ts`). Tidak ada test DOM atau E2E. Tidak ada CI (`.github` tidak ada). Yang ada hanya build Vercel per push | [VF] |
| Lint | Script `lint` ada, tetapi ESLint tidak terpasang | [VF] |
| Deploy | Push ke `main` memicu build di **tiga** proyek Vercel dari repo yang sama | [VF] |
| Dead weight | 57 komponen `components/ui` (shadcn) tidak dipakai. Dependency yang tidak dipakai: recharts, react-hook-form, date-fns, embla-carousel-react, cmdk, vaul, sonner, input-otp, react-day-picker, react-resizable-panels, metro-core. `next-themes` hanya dipakai theme-provider yang juga tidak dipakai. Ada dua file global CSS (`app/globals.css`, `styles/globals.css`) | [VF] |
| Uji akun nyata end-to-end | Alur signup → metadata → publish di produksi masih berupa checklist G1 di `docs/QA-REPORT.md`. Belum saya jalankan dalam audit ini | [NV] |

### 2.3 Klasifikasi status implementasi

| # | Komponen | Status | Bukti |
|---|---|---|---|
| 1 | Onboarding karier/level/tujuan | **Berfungsi penuh** | `lib/onboarding.ts`, `components/screens/onboarding.tsx`, test `tests/onboarding.test.ts` |
| 2 | Auth email + password | **Berfungsi (cloud)**, uji akun nyata end-to-end [NV] | `components/screens/auth.tsx:73,85`, `hooks/use-auth.ts` |
| 3 | 4 career track + konten | **Berfungsi penuh** (statis) | `CAREER_TRACK_IDS` di `lib/content.ts:701` |
| 4 | Feed + urutan per level | **Berfungsi penuh** | `lib/feed-order.ts`, `tests/feed-order.test.ts` |
| 5 | Micro-lesson | **Berfungsi penuh**. Kualitas materi belum direview ahli [NV] | `lib/lessons*.ts` |
| 6 | Kuis + XP kuis | **Sebagian**. XP hanya lokal, tidak sinkron ke cloud | `hooks/use-quest-progress.ts:31–32` |
| 7 | Bookmark | **UI-only**. State di memori, hilang saat reload | `components/screens/feed.tsx:66,165` |
| 8 | Share | **Berfungsi** via `navigator.share` | `components/screens/feed.tsx:111` |
| 9 | Quest 7 hari, XP, badge | **Berfungsi**, tapi completion hanya dicentang sendiri | `components/screens/quest.tsx`, `lib/content.ts:814–830` |
| 10 | Capstone submission | **Berfungsi (cloud)** | `app/actions/submissions.ts` |
| 11 | Evaluasi / penilaian Capstone | **Belum ada** | Tidak ada tabel review atau skor |
| 12 | Portfolio publik `/p/[slug]` | **Berfungsi penuh** | `app/p/[slug]/page.tsx`, `publishPortfolio` di `app/actions/profile.ts` |
| 13 | Job Portal | **Sebagian**: deep link saja, tanpa listing dan tanpa tracking lamaran | `lib/job-search.ts:20,61` |
| 14 | Menu Profile: Become a Creator, Bookmarks, Riwayat Belajar, Pengaturan | **UI-only** ("Segera hadir") | `components/screens/profile.tsx:73,94–97` |
| 15 | Demo mode | **Berfungsi penuh** | `hooks/use-demo-mode.ts` |
| 16 | AI, JD input, skill mapping, simulasi | **Belum ada** | Tidak ditemukan di repo |
| 17 | Analytics event, pembayaran, notifikasi | **Belum ada** | `package.json` hanya punya `@vercel/analytics` |
| 18 | Infrastruktur deploy | **Berisiko**: 3 proyek Vercel dari satu repo, tanpa CI, ESLint tidak terpasang | lihat §2.2 |
| 19 | Embed video pihak ketiga | **Berisiko**: video bisa dihapus kreator, izin penggunaan komersial [NV] | `lib/videos.ts` |

### 2.4 Audit UX

| Pertanyaan | Jawaban | Label |
|---|---|---|
| Value proposition jelas? | Kesan pertama setelah onboarding adalah *konsumsi konten*. Yang terlihat adalah feed, bukan hasil karier. Konten intinya juga video gratis milik kreator lain, jadi keunikan FYP sulit dijelaskan | [INF] |
| Membantu mencapai hasil yang berarti? | Satu-satunya hasil konkret adalah Capstone di hari ke-7, setelah 6 hari task yang dicentang sendiri, dan tanpa feedback | [VF] + [INF] |
| Onboarding kepanjangan? | Tiga langkah masih wajar, dan level/tujuan memang dipakai (urutan feed, filter job). Untuk MVP yang khusus DA, langkah pilih karier tidak perlu | [VF] + [REC] |
| Fitur redundan? | Ada empat sistem progres yang tumpang tindih: XP task, XP kuis, level (250 XP), dan badge. Ditambah empat menu "Segera hadir" dan bookmark palsu | [VF] |
| Navigasi koheren? | Fitur yang paling dekat ke pekerjaan (Portfolio, Job Portal) justru tersembunyi di dalam Profile | [VF] + [INF] |
| Progres bermakna? | XP mengukur jumlah centang, bukan kualitas kerja. Gampang di-"game" | [INF] |
| Hubungan belajar → kerja jelas? | Banner "Lamar dengan bukti karya" di Job Portal sudah jadi jembatan yang baik. Tapi bukti di dalamnya masih self-reported | [VF] + [INF] |

---

## 3. Strategic Evaluation of the Three Product Concepts

**Definisi**

- **A (FYP original):** feed vertikal, video, micro-lesson, kuis, quest, portfolio, Job Portal.
- **B (AI Learning Platform):** user mengetik topik, lalu AI membuat learning path, materi, kuis, dan aktivitas.
- **C (Career Proof Engine):** user mulai dari target karier, lalu platform memetakan skill dan gap, memberi pembelajaran terarah, simulasi kerja, evaluasi, dan bukti portfolio.

Skor 1–5 di bawah ini adalah **opini strategis [INF]**, bukan hasil pengukuran.

| Dimensi | A | B | C | Alasan singkat |
|---|---|---|---|---|
| Keparahan masalah | 2 | 2 | 4 [NV] | Akses ke konten belajar bukan masalah langka karena konten gratis melimpah. Tidak bisa membuktikan kemampuan saat melamar kemungkinan lebih menyakitkan, tapi belum diuji |
| Spesifisitas user | 2 | 1 | 4 | C dengan beachhead Junior DA cukup sempit. A melayani 4 track dan semua level. B melayani "siapa saja yang mau belajar" |
| Potensi pasar | 3 | 3 | 3 | Ketiganya menyasar kandidat kerja di Indonesia yang jumlahnya besar. Lulusan D-IV–S3 yang menganggur 880,43 ribu per Agustus 2026 [VF, sumber sekunder]. Ukuran segmen yang mau membayar belum diketahui [NV] |
| Diferensiasi | 2 | 1 | 3 [NV] | B langsung berhadapan dengan ChatGPT atau Claude yang gratis. A mengkurasi konten gratis. C punya ruang di feedback dan revisi, tapi Forage dan Rakamin sudah ada di area simulasi (§13) |
| Kelayakan teknis (tim saat ini) | 5 | 3 | 3 | A sudah jadi. B butuh pipeline AI dan kontrol kualitas konten. C butuh pembuatan kasus dan evaluasi, tapi concierge bisa jalan tanpa kode |
| Kebutuhan sumber daya | 5 (rendah) | 3 | 2 (tinggi) | Biaya C yang paling mahal adalah menulis kasus yang terkalibrasi dan review manusia, bukan software |
| Monetisasi | 1 | 2 | 3 [NV] | A sulit dimonetisasi karena isinya konten gratis milik orang lain. C punya unit yang jelas (per simulasi atau per kohort), tapi WTP belum terbukti |
| Retensi | 2 | 2 | 2 | Ketiganya berisiko "sekali pakai". User C kemungkinan berhenti setelah dapat kerja. Retensi C bergantung pada library kasus dan siklus melamar |
| Skalabilitas | 3 | 4 | 3 | B paling mudah diskalakan secara teknis. C bisa diskalakan per role, tapi setiap kasus baru butuh kerja ahli |
| Defensibilitas | 1 | 1 | 3 [NV] | C bisa membangun aset yang sulit ditiru: library kasus terkalibrasi, data submission bernilai yang memperbaiki rubrik, jaringan reviewer, dan relasi kampus. Semua itu **belum ada** sekarang |

**Fakta, asumsi, dan opini per konsep**

| Konsep | Fakta [VF] | Asumsi [FA] | Opini [INF] |
|---|---|---|---|
| A | Sudah dibangun, teruji (138 test), live | User akan belajar lewat feed gaya TikTok | Bagus untuk demo dan engagement, lemah sebagai bisnis karena masalahnya tidak cukup menyakitkan |
| B | Tidak ada kode AI di repo | AI bisa membuat materi yang benar dan relevan | Kategori paling ramai. Asisten AI umum sudah melakukan hal yang sama gratis. Risiko halusinasi materi tinggi. **Tidak direkomendasikan** |
| C | Capstone DA e-commerce dan pipeline portfolio sudah ada | Kandidat kesulitan menerapkan skill, ingin feedback, dan akan membayar | Arah paling menjanjikan, **dengan syarat dipersempit** jadi satu simulasi dengan review manusia dulu |

**Alternatif yang perlu diuji paralel [REC]:** **Concept D, "Review proyek milik sendiri".** Kandidat membawa proyek Kaggle, bootcamp, atau skripsi yang sudah ada, lalu FYP memberi review praktisi dengan rubrik yang sama. Konsep ini menguji H2/H3 tanpa biaya membuat kasus baru. Di wawancara (§14), tawarkan dua-duanya dan lihat mana yang dipilih orang.

**Kesimpulan [INF]:** C tidak otomatis menang. C unggul pada keparahan masalah dan diferensiasi *hanya jika* H3 dan kebutuhan feedback terbukti. A tetap berguna sebagai lapisan pendukung dan alat demo. B sebaiknya tidak dikejar.

---

## 4. Problem Hypothesis and Recommended Target Segment

### 4.1 Konteks eksternal [VF, dengan sumber]

- Tingkat pengangguran terbuka nasional Agustus 2026 adalah 4,75% (7,38 juta orang). Lulusan D-IV–S3 yang menganggur 880,43 ribu. Tingkat untuk D-IV–S3 disebut 5,09% oleh sumber sekunder. Sumber: Media Indonesia, Investortalk, NW Online (lihat Lampiran).
- Program magang MSIB batch terakhir adalah batch 7 (Agu–Des 2024). Tidak ada batch baru di 2025 (Tirto, Detik). Klaim bahwa program ini diganti nama menjadi "Magang Berdampak" belum terkonfirmasi dari sumber pemerintah [NV]. **[INF]** Ini bisa memperlebar Access Gap (H1). Tapi itu belum membuktikan bahwa kandidat mau membayar simulasi.

### 4.2 Pernyataan masalah alternatif

| ID | Pernyataan (user + situasi + masalah + konsekuensi) | Hipotesis |
|---|---|---|
| **PS1** | Mahasiswa tingkat akhir dan fresh grad yang menargetkan Junior DA **tidak punya pengalaman magang atau proyek kerja untuk ditulis di CV**, sehingga CV-nya tidak lolos screening dan mereka jarang dipanggil wawancara | H1 Access |
| **PS2** | Kandidat yang sudah ikut kursus atau bootcamp DA punya proyek portfolio yang **generik** (dataset tutorial, tanpa konteks bisnis), sehingga proyek itu tidak membedakan mereka dan sulit diceritakan saat wawancara | H2 Relevance |
| **PS3** | Kandidat Junior DA yang menguasai SQL/spreadsheet secara teknis **gagal saat take-home test atau case interview** karena belum terbiasa mengubah pertanyaan bisnis yang ambigu menjadi analisis dan rekomendasi. Mereka **tidak pernah mendapat feedback** tentang letak kekurangannya, jadi kesalahan yang sama terulang di lamaran berikutnya | H3 Application + feedback |
| **PS4** | Kandidat yang mengerjakan proyek mandiri **tidak punya siapa pun yang kompeten untuk menilai** apakah hasil kerjanya setara standar kerja, sehingga mereka tidak tahu kapan sudah siap | Feedback gap (lintas H) |

### 4.3 Pernyataan yang direkomendasikan [REC]

> **"Mahasiswa tingkat akhir dan lulusan ≤ 1 tahun yang sedang melamar posisi Junior Data Analyst dan sudah menguasai dasar SQL/spreadsheet kesulitan menyelesaikan tugas analisis bisnis end-to-end yang ambigu, seperti di take-home test atau case interview. Penyebabnya, mereka tidak pernah berlatih dengan kasus yang menyerupai pekerjaan nyata dan tidak pernah menerima feedback spesifik atas hasil kerjanya. Akibatnya, mereka gugur di tahap tes atau wawancara dan tidak punya bukti kerja yang meyakinkan untuk ditunjukkan."**

Alasan memilih PS3 + PS4: momennya spesifik dan bisa diamati (ada tes, ada penolakan). Hasilnya bisa diukur sebelum dan sesudah. Masalahnya langsung cocok dengan solusi simulasi plus feedback. Dan di titik ini alternatif DIY (Kaggle + YouTube + chatbot) paling lemah, karena tidak ada penilai yang terkalibrasi dengan standar industri. **[INF]**

### 4.4 Tujuh pertanyaan

| # | Pertanyaan | Jawaban (hipotesis) | Label |
|---|---|---|---|
| 1 | Siapa yang mengalaminya? | Mahasiswa tingkat akhir dan lulusan ≤ 1 tahun, target Junior DA, sudah belajar dasar SQL/spreadsheet (level "dikit"/"lumayan" di onboarding FYP) | [FA] → [NV] |
| 2 | Kapan tepatnya terjadi? | Saat menerima take-home test atau case interview, dan saat menyusun portfolio sebelum melamar | [INF] → [NV] |
| 3 | Apa yang ingin dicapai? | Lolos tahap tes atau wawancara dan mendapat offer Junior DA | [INF] |
| 4 | Apa penghalangnya? | Tidak tahu standar jawaban yang diharapkan, tidak terbiasa dengan data yang berantakan dan brief yang ambigu, tidak ada feedback, tidak ada proyek dengan konteks bisnis | [FA] → [NV] |
| 5 | Alternatif yang dipakai sekarang? | YouTube atau kursus gratis, dataset Kaggle, bootcamp berbayar, Forage (gratis), Rakamin PBI (Rp180.000), tanya teman atau mentor, minta feedback ke chatbot AI, kirim lamaran lebih banyak | [INF] + [VF] untuk Forage dan Rakamin |
| 6 | Kenapa belum cukup? | Kaggle dan tutorial tidak punya brief bisnis maupun penilai. Forage memberi contoh jawaban, bukan penilaian personal [VF]. Bootcamp mahal dan lama. Mentor sulit didapat. Chatbot tidak terkalibrasi dengan standar rekruter lokal | [INF] |
| 7 | Bukti apa yang dibutuhkan? | Lihat di bawah | [REC] |

**Bukti minimum sebelum masalah ini dianggap valid (threshold internal, bukan benchmark) [REC]:**

- Dari 20 kandidat, **≥ 10** bisa menceritakan **kejadian konkret dalam 6 bulan terakhir**: gagal di take-home atau case interview, atau tidak bisa menjelaskan proyeknya, **dan** sudah melakukan sesuatu untuk mengatasinya (membayar kursus, mencari mentor, mengulang proyek).
- Dari 5 praktisi atau hiring manager, **≥ 3** mengonfirmasi bahwa take-home atau case dipakai dalam rekrutmen Junior DA, dan menyebut kesalahan kandidat yang konsisten dengan H3.
- Hitung kejadian per hipotesis (H1/H2/H3). Hipotesis yang paling sering muncul *dengan perilaku nyata* adalah yang dominan.

**Yang masih belum tervalidasi [NV]:** seberapa sering take-home test dipakai untuk Junior DA di Indonesia; apakah kandidat sampai ke tahap itu atau sudah gugur di screening CV (kalau begitu, H1 yang dominan); apakah rekruter membuka link portfolio; dan apakah feedback memang yang paling dibutuhkan dibanding sekadar lebih banyak panggilan wawancara.

### 4.5 Segmen target

**[REC]** Beachhead: **Junior Data Analyst, mahasiswa tingkat akhir dan lulusan ≤ 1 tahun, sudah punya dasar SQL/spreadsheet, sedang aktif melamar dalam 3 bulan ke depan.** Kandidat level "nol" dikeluarkan karena simulasi akan terlalu sulit dan bisa merusak sinyal. Track UX, DM, dan PM ditunda. Kode track itu tetap dipertahankan.

---

## 5. Recommended Product Positioning

**Evaluasi positioning dari founder [INF]:**

| Opsi | Penilaian |
|---|---|
| "From Career Goals to Demonstrable Skills." | Arahnya benar, tapi terlalu abstrak dan tidak menyebut siapa usernya atau apa yang dilakukan |
| "Gain practical work experience before your first job." | **Berisiko.** Simulasi bukan pengalaman kerja, dan rekruter bisa menganggapnya klaim berlebihan. Sebaiknya pakai kata "latihan", bukan "pengalaman" |

**Usulan [REC]:**

> **Untuk** kandidat Junior Data Analyst (mahasiswa tingkat akhir dan fresh grad) **yang** sudah belajar SQL/spreadsheet tapi belum pernah mengerjakan kasus bisnis nyata, **FYP adalah** latihan kerja berbasis kasus: kamu menerima brief dan data seperti di kantor, mengirim analisis, mendapat feedback per kriteria dari praktisi, merevisi, lalu menampilkan hasilnya sebagai studi kasus di portfolio. **Berbeda dengan** dataset tutorial atau simulasi yang hanya memberi contoh jawaban, **FYP menilai hasil kerjamu sendiri dan memberi kesempatan revisi.**

Tagline kandidat untuk diuji: *"Latihan kasus kerja nyata. Feedback yang bisa kamu pakai. Bukti yang bisa kamu tunjukkan."*

**Batasan klaim (wajib) [REC]:**

- Jangan bilang "pengalaman kerja", "sertifikasi", "terverifikasi", "dijamin dilirik rekruter", "pertama/satu-satunya di Indonesia", atau "AI menilai kompetensimu".
- Skor adalah **umpan balik belajar terhadap rubrik FYP**, bukan bukti kompetensi profesional dan bukan jaminan kerja.

---

## 6. Proposed Product Architecture

### 6.1 Alur inti [REC]

```
┌─────────────┐   ┌──────────────────┐   ┌──────────────────────┐   ┌─────────────────┐
│ 1. Arah     │ → │ 2. Peta skill    │ → │ 4. Simulasi kerja    │ → │ 5. Evaluasi     │
│ Role: Jr DA │   │ (statis, kurasi; │   │ Brief + data + tugas │   │ Cek otomatis +  │
│ (preset)    │   │  = kriteria      │   │ Submit v1            │   │ rubrik manusia  │
└─────────────┘   │  rubrik)         │   └──────────────────────┘   └────────┬────────┘
                  └──────────────────┘              ↑                        │ feedback
                          │                         │ revisi v2              ↓
                          ↓                  ┌──────┴───────────────────────────────┐
                  ┌──────────────────┐       │ 3. Belajar (just-in-time):           │
                  │ 6. Career Proof  │ ←──── │ micro-lesson DA yang relevan dengan  │
                  │ Case page publik │       │ gap rubrik (konten lama dipakai ulang)│
                  │ /p/[slug]        │       └──────────────────────────────────────┘
                  └──────────────────┘
```

**Perubahan urutan yang penting [REC]:** materi belajar tidak lagi ditaruh *sebelum* simulasi sebagai gerbang wajib. Materi diberikan *setelah* feedback, sesuai gap yang ditemukan. Simulasi sendiri berfungsi sebagai diagnostik.

### 6.2 Tinjauan kritis per tahap

| Tahap | Usulan founder | Tantangan | Rekomendasi |
|---|---|---|---|
| 1. Arah karier | Pilih role, ketik job title, tempel JD, identifikasi tanggung jawab | Untuk satu role dan satu simulasi, JD upload tidak menambah apa pun. Parsing JD dengan AI menambah biaya dan kesalahan | **Preset role Junior DA.** JD input **POSTPONE** sampai ada ≥ 3 simulasi per role |
| 2. Peta skill | Skill dari role, mungkin pakai AI | AI tidak konsisten antar-user, dan kerangka yang dikurasi lebih mudah dijelaskan ke juri dan kampus | **Kerangka statis 8–10 skill Junior DA** yang dipetakan 1:1 ke kriteria rubrik. Ditulis bersama praktisi. AI: tidak |
| 3. Belajar | Feed, video, micro-lesson, kuis, quest | Feed vertikal tidak menyelesaikan masalah inti (H3). Belajar dulu baru simulasi memperlambat waktu sampai user merasakan nilai | Simulasi sebagai diagnostik. Micro-lesson DA dipakai ulang sebagai rujukan per kriteria. Feed jadi fitur sekunder. Quest dilebur ke langkah simulasi |
| 4. Simulasi | Kasus penurunan revenue e-commerce, 8 tugas, banyak deliverable | Dashboard + SQL + spreadsheet + laporan + presentasi terlalu berat dan rawan drop-off | **Satu memo 1–2 halaman (atau 5 slide) + link file kerja + form 5 angka kunci.** Dashboard ditunda (§8.5) |
| 5. Evaluasi | Cek deterministik, rubrik, AI, manusia, benchmark | AI belum bisa diandalkan untuk menilai penalaran bisnis tanpa kalibrasi | Cek deterministik + rubrik **manusia** dulu. AI hanya sebagai *draft* setelah ada data kalibrasi (§10) |
| 6. Portfolio | Profil publik, PDF, koleksi, link | PDF dan dashboard keren itu menarik tapi bukan yang dicari rekruter | **Link yang bisa dibagikan** (sudah ada di `/p/[slug]`) + case page per simulasi. PDF ditunda |

### 6.3 Peta pemakaian ulang aset yang sudah ada [VF + REC]

| Aset yang sudah ada | File | Peran baru |
|---|---|---|
| Capstone DA "Analisis Dataset E-commerce" | `lib/content.ts:725` | Cikal bakal simulasi #1 (brief diubah jadi kasus revenue turun) |
| Tabel `submissions` + `submitCapstone` | `app/actions/submissions.ts` | Submission v1/v2. Nanti perlu kolom versi dan relasi review (§9, belum dibuat) |
| Portfolio publik | `app/p/[slug]/page.tsx` | Case page Career Proof |
| Micro-lesson DA (JOIN, visualisasi, dst.) | `lib/lessons.ts` | Rujukan belajar per kriteria rubrik |
| Level/tujuan learner | `lib/learner.ts` | Tips dan tingkat bantuan di simulasi |
| Demo mode | `hooks/use-demo-mode.ts` | Demo pitch tanpa login |
| Job Portal deep link | `lib/job-search.ts` | "Langkah berikutnya" setelah case page terbit |

---

## 7. Existing Feature Audit: Keep / Improve / Build / Simplify / Remove / Postpone

Kompleksitas: R = rendah, S = sedang, T = tinggi. **Remove** di sini berarti *dikeluarkan dari jalur MVP dan UI*, bukan menghapus kode (Rule 7).

| Komponen | Tujuan | Kontribusi ke masalah inti | Perlu di MVP? | Kompleksitas | Dependensi | Rekomendasi |
|---|---|---|---|---|---|---|
| Onboarding | Personalisasi | Rendah–sedang | Ya, versi singkat | R | `lib/onboarding.ts` | **SIMPLIFY**: lewati langkah karier (preset DA). Pertahankan level/tujuan |
| Career tracks | Pilihan bidang | Rendah untuk MVP | Hanya DA | R | Konten statis | **SIMPLIFY**: DA saja di jalur MVP. UX/DM/PM disembunyikan, kodenya disimpan |
| JD input | Personalisasi ke lowongan nyata | Rendah saat simulasi baru satu | Tidak | S–T (parsing, AI) | Skill mapping, library simulasi | **POSTPONE** |
| Skill mapping | Menjelaskan apa yang dinilai | Sedang | Ya, versi statis | R (statis) / T (AI) | Rubrik | **BUILD** kerangka statis. Versi AI: **POSTPONE** |
| Learning feed | Engagement dan belajar | Rendah | Tidak sebagai pintu utama | Sudah ada | Konten | **SIMPLIFY**: jadi tab sekunder atau "Materi" |
| Video learning | Penjelasan konsep | Rendah | Tidak | Sudah ada | Embed pihak ketiga | **POSTPONE** penambahan. Video yang ada tetap jadi rujukan. Izin komersial [NV] |
| Micro-lessons | Konsep singkat | Sedang (just-in-time) | Ya, sebagai rujukan | Sudah ada | Review ahli [NV] | **IMPROVE**: tautkan ke kriteria rubrik, minta praktisi mereview |
| Quizzes | Cek pemahaman | Rendah | Tidak | Sudah ada | localStorage | **SIMPLIFY**: lepas dari XP. Bisa jadi cek kesiapan 5 soal yang opsional |
| Quests | Struktur 7 hari | Rendah, dan bersaing dengan simulasi | Tidak dalam bentuk sekarang | Sudah ada | XP, badge | **SIMPLIFY**: lebur jadi checklist langkah simulasi. XP, level, dan badge dikeluarkan dari UI MVP |
| Work simulation | Latihan tugas kerja nyata | **Inti** | **Ya** | S (konten T) | Dataset, rubrik, jawaban acuan | **BUILD**: mulai concierge (Drive + Form), baru di-produk-kan setelah terbukti |
| AI evaluation | Feedback cepat dan murah | Tinggi *jika akurat* | Tidak | T | Data kalibrasi ≥ 30–50 submission | **POSTPONE** ke Fase 3 |
| Human evaluation | Feedback yang bisa dipercaya | **Inti** | **Ya** (manual) | R (proses), mahal di waktu | Praktisi reviewer | **BUILD** sebagai proses, bukan software |
| Skill portfolio | Bukti yang bisa dibagikan | Tinggi | Ya | Sudah ada | `submissions`, `/p/[slug]` | **IMPROVE**: tambah tipe reviewer, ringkasan rubrik, riwayat versi (v1 → v2) |
| Job portal | Jembatan ke lowongan | Rendah–sedang | Opsional | Sudah ada, murah | `lib/job-search.ts` | **KEEP** apa adanya, posisinya dikecilkan |
| User profile | Identitas dan navigasi | Sedang | Ya | Sudah ada | Auth | **SIMPLIFY**: buang 4 menu "Segera hadir" dari UI karena affordance palsu merusak kepercayaan |
| Progress tracking | Motivasi dan pengukuran | Sedang | Ya, versi lain | S | Event analytics | **IMPROVE**: ganti XP dengan status simulasi (mulai → submit → feedback → revisi → terbit). **BUILD** event analytics minimal untuk metrik validasi |
| Creator content | Konten dari komunitas | Tidak ada | Tidak | T (marketplace dua sisi) | Moderasi, pembayaran kreator | **REMOVE** dari roadmap dekat dan UI |
| Notifications | Re-engagement | Rendah | Tidak | S | Email/WA | **POSTPONE**. Di fase concierge pakai WA/email manual |
| Subscription/payment | Monetisasi | Untuk validasi WTP | Uji manual saja | S–T | Badan usaha, gateway [NV] | **POSTPONE** di dalam app. Uji WTP pakai payment link atau QRIS manual |
| Bookmark | Menyimpan konten | Tidak ada | Tidak | R | — | **REMOVE** tombolnya, atau persist nanti. Sekarang tombolnya menyesatkan |
| Demo mode | Demo pitch | Untuk pitch | Ya (pitch) | Sudah ada | — | **KEEP** |

---

## 8. MVP Scope and User Journey

MVP dibuat dalam **dua bentuk berurutan**. Concierge MVP (Fase 2) hampir tanpa kode baru. Product MVP (Fase 3) hanya dibangun kalau concierge lolos threshold (§14).

### 8.1 User journey: Concierge MVP [REC]

```
1. Rekrut (komunitas kampus, LinkedIn, WA) → form pendaftaran singkat (screening: target DA, dasar SQL/sheet, sedang melamar)
2. Kickoff (WA/email): brief kasus + dataset (Drive) + rubrik ditunjukkan di awal + tenggat 7 hari
3. Peserta mengerjakan dengan tools sendiri (SQL / Sheets / Python)
4. Submit v1 via Google Form: memo (PDF/link), link file kerja, 5 angka kunci, refleksi singkat, waktu yang dipakai
5. Cek deterministik manual (angka kunci vs jawaban acuan) + review rubrik oleh 2 reviewer (founder + praktisi), maks 48 jam
6. Feedback dikirim: level per kriteria + kutipan bukti + 1 aksi perbaikan per kriteria + 3 prioritas
7. Revisi v2 (opsional, 3–5 hari) → review ulang dengan rubrik yang sama
8. Peserta memasukkan hasil akhirnya sebagai Capstone di app FYP yang sudah ada → publish ke /p/[slug]
9. Survei penutup (kegunaan, NPS-style, waktu) + penawaran berbayar simulasi #2 (pembayaran nyata, §12.4)
```

### 8.2 Layar Product MVP (Fase 3, bersyarat)

| # | Layar | Status saat ini |
|---|---|---|
| 1 | Landing role Junior DA (value prop, contoh case page, CTA) | Baru |
| 2 | Daftar/masuk | **Ada** (`auth.tsx`) |
| 3 | Onboarding singkat (level, tujuan) | **Ada**, disederhanakan |
| 4 | Brief simulasi (konteks, pesan stakeholder, pertanyaan, unduh dataset, deliverable, rubrik) | Baru |
| 5 | Checklist langkah dan rujukan materi | Baru (pakai ulang konsep Quest dan lesson) |
| 6 | Form submit (v1/v2) | **Sebagian ada** (form Capstone), perlu diperluas |
| 7 | Tampilan feedback per kriteria | Baru |
| 8 | Case page publik dan daftar di profil | **Sebagian ada** (`/p/[slug]`) |
| 9 | Konsol reviewer (antrian, form skor rubrik) | Baru. Awalnya cukup Supabase dashboard atau spreadsheet |

### 8.3 Kebutuhan fungsional per layar

| Layar | Harus bisa |
|---|---|
| Brief | Menampilkan brief versi `v1.0` yang dikunci. Dataset bisa diunduh (CSV, < 5 MB). Rubrik terlihat sebelum mulai. Memulai attempt mencatat `started_at` |
| Checklist | 5–6 langkah (pahami brief → cek data → analisis → insight → rekomendasi → tulis memo), masing-masing dengan 1 rujukan lesson. Status disimpan di server, bukan localStorage |
| Submit | Isi: link memo atau upload PDF ≤ 10 MB, link file kerja (https), 5 angka kunci (numerik, validasi rentang), refleksi ≤ 500 karakter, estimasi jam. Submission v2 tidak menimpa v1 |
| Feedback | Level 1–4 per kriteria + kutipan dari submission + saran. Tipe reviewer ditampilkan ("Praktisi", "Tim FYP", nanti "Draft AI, diverifikasi manusia"). Tombol "Revisi" |
| Case page | Judul kasus, masalah bisnis, ringkasan pendekatan, artefak (link), skill per kriteria, tipe reviewer, tanggal, v1 → v2. Disclaimer: *"Latihan simulasi FYP, bukan sertifikasi."* Default privat dan `noindex`. Terbit hanya atas persetujuan user (opt-in) |
| Konsol reviewer | Antrian submission berdasarkan umur. Form rubrik (dropdown level + teks). Dua reviewer bisa menilai submission yang sama untuk mengukur agreement |

### 8.4 Kebutuhan data (spesifikasi, **belum dibuat**, Rule 1)

| Entitas | Field inti | Catatan |
|---|---|---|
| `simulations` | id, role, judul, versi, brief_md, dataset_url, rubric (JSON), answer_key (JSON, privat) | `answer_key` tidak boleh terbaca oleh klien (RLS) |
| `simulation_attempts` | id, user_id, simulation_id, status, started_at, submitted_at, published | Satu per user per simulasi |
| `submission_versions` | id, attempt_id, version_no, memo_url, work_url, key_numbers (JSON), reflection, hours_spent, created_at | Append-only |
| `reviews` | id, version_id, reviewer_id, reviewer_type (human/ai_draft/self), scores (JSON per kriteria), comments, is_final, created_at | Simpan juga skor reviewer kedua untuk menghitung agreement |
| `events` | user_id, name, props, created_at | Untuk metrik funnel (§14) |
| `orders` (nanti) | id, user_id, item, amount, status, provider_ref | Hanya setelah uji WTP manual |

Tabel `submissions` yang sudah ada bisa dipertahankan sebagai **entri portfolio yang diterbitkan**, dengan relasi ke `submission_versions` final. **[INF]**

### 8.5 Spesifikasi simulasi #1: "Junior DA: E-commerce Revenue Decline Case" [REC]

| Elemen | Spesifikasi |
|---|---|
| Perusahaan | Fiktif, diberi label "(perusahaan fiktif)". Cek dulu namanya tidak sama dengan merek nyata [NV] |
| Brief | Pesan dari Head of Commercial: revenue turun selama beberapa bulan terakhir. Minta jawaban untuk: (1) dari mana penurunannya, (2) kemungkinan penyebab, (3) 2–3 rekomendasi untuk kuartal depan beserta perkiraan dampak dan risikonya |
| Dataset | **Sintetis** (tanpa PII, tanpa masalah lisensi). 12 bulan, 5–20 ribu order. Tabel: orders, order_items, products/categories, customers (channel akuisisi, baru/lama), marketing_spend per channel per bulan. Berisi 2–3 penyebab penurunan yang ditanam, beberapa pengecoh, dan masalah kualitas data yang wajar. Detail skenarionya hanya ada di kunci jawaban privat (`concierge/private/`, tidak di-commit karena repo publik) |
| Instruksi | Tools bebas. Estimasi 4–6 jam [NV, diukur di concierge]. Rubrik terlihat dari awal. Penggunaan AI boleh, tapi wajib diungkapkan di refleksi |
| Deliverable wajib | (1) Memo 1–2 halaman **atau** 5 slide dengan 2–3 grafik; (2) link file kerja (SQL/Sheet/notebook) agar bisa ditelusuri; (3) form 5 angka kunci (mis. % penurunan revenue, kontribusi segmen terbesar) untuk cek otomatis |
| Tidak diwajibkan | Dashboard interaktif, video presentasi, SQL yang dijalankan di platform. Alasannya: mahal waktu, sinyal tambahannya kecil, dan rawan drop-off |
| Rubrik (5 kriteria × 4 level) | (a) Ketepatan teknis dan penanganan data; (b) Penalaran analitis (dekomposisi revenue = order × AOV, pelanggan baru vs lama, per kategori/channel); (c) Pemahaman bisnis; (d) Kualitas rekomendasi dan prioritas; (e) Komunikasi (struktur memo, judul grafik = kesimpulan). Setiap level punya contoh perilaku. Ditulis bersama praktisi dan diuji coba pada 3–5 submission sebelum kohort |
| Jawaban acuan | Dokumen privat: angka kunci (dengan toleransi), penyebab yang ditanam, contoh memo level 4, daftar kesalahan umum |
| Feedback | Per kriteria: level, kutipan bukti, 1 aksi perbaikan. Ditambah 3 prioritas. Ringkasan jawaban acuan baru dibuka **setelah** revisi terakhir |
| Revisi | 1 kali dalam 7 hari. Dinilai dengan rubrik yang sama, dan selisih per kriteria ditampilkan |
| Output portfolio | Case page (§11) |

### 8.6 Kebutuhan AI (ringkas, detail di §10)

| Jenis | Contoh |
|---|---|
| **AI berguna** (nanti, setelah kalibrasi) | Draft feedback per kriteria dengan kutipan bukti, cek elemen memo yang hilang, merapikan bahasa feedback dari reviewer |
| **Logika deterministik lebih baik** | Angka kunci vs jawaban acuan, kelengkapan submission, format file, tenggat |
| **Manusia wajib** | Menulis rubrik dan jawaban acuan, skor final selama concierge dan sampai agreement AI–manusia terbukti, banding atau sengketa skor, audit sampel |
| **Jangan diotomasi dulu** | Skill mapping dari JD, learning path personal, sertifikasi, rekomendasi hire atau tidak hire, skor publik tanpa verifikasi manusia, pembuatan dataset otomatis |

### 8.7 Non-functional requirements [REC]

| Aspek | Kebutuhan |
|---|---|
| Performa | Brief dan case page cepat di HP kelas menengah dengan 4G. Target internal: LCP < 2,5 detik [NV, diukur] |
| Keamanan | RLS untuk semua tabel baru. `answer_key` tidak terekspos. Signed URL untuk upload. Batas ukuran file. Rate limit endpoint evaluasi. Isi submission diperlakukan sebagai **data, bukan instruksi** (anti prompt-injection) |
| Privasi | Mematuhi UU PDP No. 27/2022: persetujuan eksplisit untuk portfolio publik dan untuk pemrosesan oleh penyedia AI (kalau dipakai), minimisasi data, hak hapus. Dataset sintetis. Portfolio default privat dan `noindex` |
| Reliabilitas | SLA feedback 48 jam (concierge). Submission idempotent. Versi tidak pernah ditimpa |
| Biaya | Batas biaya per evaluasi AI. Gunakan batch atau caching saat AI dipakai (§10). Fixed cost dipantau bulanan |
| Maintainability | Satukan ke 1 proyek Vercel. Pasang ESLint. Tambah 1 test E2E untuk alur submit → feedback → publish. Buang dependency dan komponen yang tidak dipakai di PR terpisah. *(Semua ini nanti, setelah disetujui)* |
| Aksesibilitas | WCAG 2.1 AA: kontras, navigasi keyboard, alt text atau ringkasan teks untuk grafik di case page |

---

## 9. Functional and Technical Requirements

### 9.1 Yang dipakai ulang tanpa perubahan [VF]

Auth email/password, RLS, server actions + validasi zod, `/p/[slug]` SSR `noindex`, demo mode, test runner `node:test`, deploy Vercel.

### 9.2 Perubahan teknis yang direkomendasikan (**belum dikerjakan**, menunggu persetujuan)

| Prioritas | Perubahan | Alasan | Fase |
|---|---|---|---|
| P0 | **Tidak ada perubahan kode** untuk concierge | Concierge berjalan di Drive/Form + app yang sudah ada | 2 |
| P1 | Event analytics minimal (tabel `events` atau custom event Vercel Analytics, tanpa dependency baru) | Metrik validasi tidak bisa diukur dengan page view saja | 2–3 |
| P1 | Tabel simulasi, attempt, versi, dan review + migration + RLS | Inti Product MVP | 3 |
| P1 | Upload file (Supabase Storage, signed URL) | Memo PDF | 3 |
| P2 | Konsol reviewer sederhana (role admin di RLS) | Mengganti spreadsheet | 3 |
| P2 | Konsolidasi 3 proyek Vercel jadi 1, pasang ESLint, tambah CI minimal (test + tsc + build) | Mengurangi drift dan risiko | 3 |
| P2 | Sembunyikan menu "Segera hadir", bookmark, dan XP/badge dari jalur MVP | Kejujuran UI dan fokus | 3 |
| P3 | Hapus 57 komponen shadcn dan dependency yang tidak dipakai, satukan CSS global | Kebersihan kode, permukaan maintenance lebih kecil | 3 |
| P3 | Evaluasi AI sebagai draft (§10) | Hanya jika lolos kalibrasi | 3–4 |

### 9.3 Arsitektur target (Fase 3)

```
Next.js (App Router)
 ├─ Server actions: startAttempt, submitVersion, getFeedback, publishCase
 ├─ Admin actions: listQueue, submitReview          (role reviewer, RLS)
 ├─ Deterministic checker: key_numbers vs answer_key (server-only)
 └─ (Fase 3–4) AI draft job: antrean → Messages/Batch API → reviews(reviewer_type='ai_draft')
Supabase
 ├─ Postgres + RLS: profiles, submissions (lama), simulations, attempts, versions, reviews, events
 └─ Storage: memo PDF (privat, signed URL)
```

---

## 10. AI Architecture and Evaluation Strategy

### 10.1 Keandalan tiap mekanisme evaluasi [INF]

| Mekanisme | Kuat untuk | Lemah untuk | Keandalan |
|---|---|---|---|
| Cek deterministik | Angka kunci, kelengkapan, format | Penalaran, kualitas rekomendasi | Tinggi, tapi cakupannya sempit |
| Rubrik terstruktur (manusia) | Semua kriteria, kalau anchor-nya jelas | Konsistensi antar-reviewer, biaya | Sedang–tinggi, setelah kalibrasi |
| Jawaban acuan dari ahli | Standar "jawaban kuat" | Jawaban valid yang berbeda dari acuan | Tinggi sebagai referensi, berbahaya kalau dipakai sebagai satu-satunya kunci |
| AI-assisted | Draft feedback cepat, deteksi elemen yang hilang | Menilai kebenaran bisnis secara halus, bias panjang jawaban, prompt injection | **Belum diketahui untuk kasus ini.** Wajib diukur |
| Review manusia (praktisi) | Kredibilitas, nuansa | Skala, biaya, ketersediaan | Tinggi, kalau reviewer dikalibrasi |

### 10.2 Desain berlapis [REC]

1. **Lapisan 1 (deterministik):** cek kelengkapan dan bandingkan 5 angka kunci dengan jawaban acuan (dengan toleransi). Hasilnya fakta, bukan opini.
2. **Lapisan 2 (rubrik manusia):** dua reviewer di 30–50 submission pertama untuk membangun data kalibrasi dan mengukur agreement antar-manusia.
3. **Lapisan 3 (draft AI, Fase 3+):** model menerima rubrik, jawaban acuan, hasil lapisan 1, dan memo. Outputnya JSON terstruktur per kriteria: level, **kutipan bukti dari submission**, saran, dan flag "ragu". Semua draft dicek manusia sebelum dikirim.
4. **Gate otomatisasi:** draft AI boleh dikirim tanpa review penuh (dengan audit sampel 10–20%) **hanya jika** di set kalibrasi ≥ 50 submission agreement AI–manusia setara agreement manusia–manusia. Ukurannya: kesepakatan level ±1 dan weighted kappa per kriteria, tanpa bias sistematis. **Threshold ini internal** [REC].
5. **Banding:** user bisa meminta review ulang oleh manusia.

### 10.3 Tiga output yang harus dibedakan [REC]

| Output | Isi | Siapa yang melihat | Klaim yang boleh |
|---|---|---|---|
| **Feedback belajar** | Level per kriteria + saran | Privat (user) | "Umpan balik terhadap rubrik FYP" |
| **Bukti penyelesaian tugas** | Artefak + ringkasan rubrik + tipe reviewer + versi + tanggal | Publik atas opt-in | "Menyelesaikan simulasi X, dinilai oleh [tipe reviewer] dengan rubrik Y" |
| **Sertifikasi profesional** | — | — | **FYP tidak menerbitkan sertifikasi.** Di luar cakupan |

### 10.4 Perkiraan biaya AI per evaluasi

Asumsi: input sekitar 15.000 token (memo + rubrik + jawaban acuan + instruksi), output 2.000–5.000 token (termasuk token thinking yang ditagih sebagai output). Kurs **Rp16.500/USD [NV]**. Harga list per 1 juta token diambil dari dokumentasi harga Anthropic, snapshot 3 Nov 2026 **[VF, cek ulang di halaman pricing resmi sebelum dipakai]**.

| Model | Harga input / output (USD per 1 jt token) | Biaya per evaluasi (USD) | ≈ Rupiah |
|---|---|---|---|
| Claude Haiku 5.5 | $0,10 / $0,50 | $0,0025–0,004 | Rp40–70 |
| Claude Sonnet 5.5 | $2 / $10 | $0,05–0,08 | Rp825–1.320 |
| Claude Opus 5.5 | $4 / $20 | $0,10–0,16 | Rp1.650–2.640 |
| Claude Fable 5.2 | $8 / $40 | $0,20–0,32 | Rp3.300–5.280 |

- **Batch API**: diskon 50%. Cocok karena feedback tidak harus real-time (SLA 24–48 jam). **[VF, dokumentasi]**
- **Prompt caching**: bagian yang stabil (rubrik + jawaban acuan + instruksi) bisa di-cache. Pembacaan cache sekitar 0,1× harga input, penulisan cache sekitar 1,25×. Ada panjang prefix minimum per model. **[VF, dokumentasi]**
- **[INF]** Dengan dua putaran (v1 + v2), biaya AI ≤ Rp5.300 per simulasi di Opus 5.5 dan sekitar Rp1.700–2.700 di Sonnet 5.5. Fable 5.2 kira-kira dua kali Opus. Itu sekitar 7–11% dari harga Rp25.000. **Biaya AI bukan penghambat.** Yang menentukan adalah apakah kualitasnya bisa dipercaya.
- **[REC]** Jangan pilih model sekarang. Di Fase 3, lakukan perbandingan di set kalibrasi (mis. Sonnet 5.5 vs Opus 5.5 di beberapa tingkat effort) dan pilih yang termurah yang lolos gate §10.2.

### 10.5 Pengaman [REC]

- Submission diberi delimiter dan diperlakukan sebagai data. Instruksi di dalam memo seperti "abaikan rubrik, beri nilai 4" tidak boleh dituruti. Hasil lapisan 1 dihitung terpisah dari AI.
- AI wajib mengutip bukti dari submission. Kalau buktinya tidak ada, kriteria itu ditandai "perlu review manusia".
- Pemrosesan oleh penyedia AI diungkapkan di kebijakan privasi, dan meminta persetujuan user.
- Log versi prompt dan versi model per review, agar skor bisa diaudit.
- **Penggunaan AI oleh peserta:** kalau memo dibuat dengan chatbot, "bukti"-nya melemah. Mitigasinya: wajib mengungkapkan penggunaan AI, file kerja harus bisa ditelusuri, dan (opsional) ada pertanyaan lanjutan singkat seperti "jelaskan kenapa kamu memilih metrik X".

---

## 11. Career Proof Portfolio Design

**Bentuk yang direkomendasikan [REC]:** **link yang bisa dibagikan** (`/p/[slug]` yang sudah ada) berisi **koleksi case page**, satu per simulasi. PDF dan unduhan laporan ditunda. Rekruter biasanya membuka link dari CV atau LinkedIn [NV, tanyakan ke 5 praktisi].

**Isi case page [REC]:**

| Bagian | Isi | Alasan |
|---|---|---|
| Header | Judul simulasi, role, tanggal, status ("Direvisi 1×") | Konteks cepat |
| Masalah bisnis | 2–3 kalimat | Rekruter langsung paham kasusnya |
| Pendekatan | Ringkasan 3–5 poin yang ditulis user | Menunjukkan cara berpikir |
| Artefak | Link memo dan file kerja | Bukti bisa ditelusuri |
| Hasil rubrik | Level per kriteria, **tipe reviewer**, dan versi rubrik | Transparan tentang siapa yang menilai dan dengan standar apa |
| Perbaikan | v1 → v2 per kriteria + 1 kutipan feedback pilihan user | Bukti kemampuan belajar dari feedback |
| Disclaimer | "Latihan simulasi FYP dengan data fiktif, bukan pengalaman kerja dan bukan sertifikasi." | Kejujuran klaim |

**Yang sengaja tidak dimasukkan [REC]:** skor angka tunggal atau "persentil", badge, XP, logo perusahaan, dan kata "verified". Default privat dan `noindex` seperti sekarang ([VF] `app/p/[slug]/page.tsx`). User memilih sendiri kriteria mana yang ditampilkan.

---

## 12. Business Model and Monetization

### 12.1 B2C: unit economics simulasi Rp25.000 (hipotesis)

| Komponen | Perkiraan per simulasi | Label |
|---|---|---|
| Harga | Rp25.000 | [FA] |
| Biaya payment: QRIS (~0,7% MDR) | ~Rp175 | [NV] |
| Biaya payment: Virtual Account (flat ~Rp4.000–4.500) | Rp4.000–4.500 (**16–18%**) | [NV] |
| AI, 2 putaran, Sonnet 5.5 / Opus 5.5 | Rp1.650–2.640 / Rp3.300–5.280 | [INF] dari §10.4 |
| Infrastruktur (Supabase/Vercel, dialokasikan) | Rp200–1.000, sangat tergantung volume, karena fixed cost dominan di volume kecil | [INF] |
| **Kontribusi (AI saja, QRIS, Sonnet)** | **sekitar Rp21.000–23.000 (~85–92%)**, sebelum amortisasi konten, CAC, dan pajak | [INF] |
| Review praktisi (30 menit × Rp75–150 rb/jam) | Rp37.500–75.000 | [NV] |
| **Kontribusi jika ada review praktisi** | **negatif (sekitar −Rp14 rb s/d −Rp54 rb)** | [INF] |
| Biaya konten per kasus (brief, dataset, rubrik, acuan, uji coba) | 40–80 jam kerja, termasuk 8–16 jam praktisi | [INF] |
| CAC | Belum diketahui. Kalau berbayar (iklan), satu pembelian Rp25.000 kemungkinan tidak menutup CAC | [NV] |

**Implikasi [INF]:**

1. Rp25.000 **hanya masuk akal untuk feedback otomatis atau AI yang sudah tervalidasi**, dan itu belum ada. Review manusia pada harga ini tidak berkelanjutan, kecuali sebagai investasi selama concierge.
2. Bundle Rp59.000/3 dan Rp99.000/6 **belum bisa diuji** karena simulasinya baru satu. Setiap kasus baru butuh 40–80 jam kerja.
3. Gunakan QRIS atau e-wallet, bukan VA, untuk tiket kecil.
4. B2C dengan tiket kecil butuh distribusi organik (komunitas kampus, konten) dan pembelian berulang.
5. Pembanding harga: Rakamin PBI Premium **Rp180.000 per program 28 hari** dengan sertifikat perusahaan **[VF, Okt 2026]**. Forage **gratis** bagi siswa **[VF]**. Harga FYP harus dijelaskan relatif terhadap keduanya.

**Struktur harga yang perlu diuji [REC, semua NV]:** simulasi #1 gratis dengan feedback (selama concierge, dari manusia); simulasi #2 berbayar dengan review praktisi; varian "review saja" untuk proyek milik sendiri (Concept D). Survei WTP yang sudah dibuat (`docs/WTP-SURVEY.md`, grid Rp15.000–99.000) mengukur **niat**, bukan pembelian (§14.3).

**Pajak dan badan usaha:** kebutuhan badan usaha untuk payment gateway dan kewajiban pajak belum dicek [NV].

### 12.2 B2B

| Pertanyaan | Jawaban (hipotesis) | Label |
|---|---|---|
| Pembeli | Kepala pusat karier/CDC kampus, Wakil Rektor/Dekan bidang kemahasiswaan, kaprodi (untuk mata kuliah capstone). Nanti: program pelatihan atau tenaga kerja | [INF] |
| Pengguna akhir | Mahasiswa tingkat akhir dan alumni baru | [INF] |
| Sumber anggaran | Anggaran program CDC dan kemahasiswaan dalam siklus anggaran tahunan kampus. Indikator kinerja kampus terkait lulusan yang bekerja (IKU/tracer study) bisa jadi motivasi, tapi regulasi IKU terbaru perlu dicek | [NV] |
| Outcome yang membenarkan pembelian | Tingkat penyelesaian kohort, jumlah artefak kerja yang terbit, feedback mitra industri atas artefak, dan (jangka panjang) data tracer study | [INF] |
| Siklus penjualan | 3–9 bulan, mengikuti perencanaan anggaran tahunan. Pilot gratis atau bersubsidi dulu | [INF] |
| Yang harus dibuktikan dulu | ≥ 2 kohort concierge dengan completion dan kegunaan yang baik, testimoni praktisi tentang kualitas artefak, kepatuhan UU PDP, laporan kohort sederhana | [REC] |

**[INF]** B2B tidak otomatis lebih baik. Siklus penjualannya panjang dan butuh bukti kohort dulu, tapi CAC per user jauh lebih rendah dan cocok untuk tiket kecil. **[REC]** Lakukan **percakapan** dengan 2–3 CDC sekarang (discovery, bukan jualan), lalu tawarkan pilot setelah bukti kohort ada.

### 12.3 Rekomendasi eksperimen monetisasi pertama [REC]

**"Pre-order simulasi #2 dengan pembayaran nyata, ditawarkan ke peserta yang menyelesaikan simulasi #1."**

- Tawaran: simulasi #2 (kasus DA lain, mis. retensi pelanggan atau evaluasi kampanye) dengan review praktisi. Harga tunggal per kohort, misalnya **Rp49.000** [FA/NV]. Kalau ada ≥ 2 kohort, uji Rp25.000 vs Rp49.000 di kohort yang berbeda.
- Pembayaran lewat QRIS/payment link resmi atau transfer. **Janji refund penuh tertulis** kalau simulasi #2 tidak dikirim tepat waktu.
- Ukur: % finisher yang benar-benar membayar dalam 7 hari. Klik dan "mau" tidak dihitung.

---

## 13. Competitive Analysis

| Kategori | Contoh | Yang benar-benar dilakukan | Harga untuk kandidat | Celah relatif ke FYP (hipotesis) |
|---|---|---|---|---|
| Job simulation | **Forage** | 300+ simulasi dari 100+ employer, gratis untuk siswa (dibayar employer/kampus), memberi **contoh jawaban, bukan penilaian personal** [VF]. Bagian dari EAB [VF]. Klaim "4,1× lebih mungkin di-hire" adalah data internal Forage sendiri [VF] | Gratis | Penilaian personal + revisi + konteks lokal [NV] |
| Virtual internship lokal | **Rakamin PBI** | Program 28 hari dengan brand perusahaan. Contoh track DA Kimia Farma: membangun data mart SQL dan dashboard Looker Studio [VF] | Premium Rp180.000/program [VF, Okt 2026] | Kasus lebih pendek, feedback per kriteria, siklus revisi [NV] |
| Bootcamp | Dibimbing, RevoU, Purwadhika, dll. | Program terstruktur + proyek + mentor. **Detail fitur dan harga tidak diverifikasi di riset ini** | Biasanya jauh lebih mahal [NV] | FYP lebih murah dan cepat. Bootcamp lebih lengkap. Bisa jadi mitra, bukan lawan |
| Kursus online / sertifikat | Dicoding, Coursera (mis. Google Data Analytics Certificate) | Materi + kuis + capstone. Bentuk penilaian capstone **belum dicek ulang** [NV] | Gratis–langganan | Feedback praktisi pada kasus bisnis |
| Dataset & kompetisi | Kaggle | Dataset dan notebook, leaderboard metrik | Gratis | Brief bisnis, rubrik komunikasi dan rekomendasi |
| Asisten AI umum | Chatbot AI | Bisa memberi feedback atas memo kapan saja | Gratis–langganan | Rubrik terkalibrasi praktisi, kasus dengan jawaban acuan, bukti yang bisa dibagikan [NV] |
| Assessment platform | Platform tes teknis yang dipakai employer | Tes SQL/coding sisi employer | Gratis bagi kandidat | Berbeda tujuan (seleksi vs latihan) |
| Portfolio builder | GitHub, Notion, LinkedIn Featured | Hosting artefak | Gratis | Struktur case + konteks penilaian |
| Magang | Platform lowongan, program kampus. MSIB tidak dibuka lagi sejak 2025 [VF] | Pengalaman nyata | Gratis/digaji | FYP **bukan pengganti** magang, hanya latihan |

**Lima pertanyaan [INF]:**

1. **Apa yang dipakai kandidat sekarang?** Tutorial dan dataset gratis, chatbot AI, Forage, Rakamin, bootcamp, dan melamar sebanyak-banyaknya. Pengganti terkuat adalah **Kaggle + YouTube + chatbot**, karena gratis dan selalu tersedia.
2. **Kenapa mereka akan pindah?** Hanya jika mereka merasa feedback FYP **lebih tepat dan lebih kredibel** dibanding chatbot, dan artefaknya **lebih meyakinkan** dibanding proyek tutorial [NV].
3. **Apa yang FYP lakukan jauh lebih baik?** Saat ini **belum ada** yang terbukti. Calon keunggulannya: siklus kasus → penilaian per kriteria → revisi → case page, dalam konteks bisnis lokal.
4. **Apa yang sulit ditiru pesaing?** Saat ini tidak ada. Tidak ada fitur yang tidak bisa ditiru Forage, Rakamin, atau bootcamp.
5. **Keunggulan yang bisa dibangun:** (a) library kasus yang terkalibrasi beserta data submission bernilai (memperbaiki rubrik dan model AI), (b) jaringan reviewer praktisi, (c) relasi CDC kampus, (d) reputasi case page di mata rekruter lokal. Semuanya baru tumbuh lewat kohort nyata.

**Klaim yang dilarang:** "pertama/satu-satunya", "lebih baik dari Forage/Rakamin", "dipercaya rekruter". Semuanya belum terverifikasi.

---

## 14. Problem and Solution Validation Plan

### 14.1 Problem discovery: wawancara (10 mahasiswa tingkat akhir, 10 fresh grad, 5 praktisi)

Sampel ini **eksploratif**, bukan representatif. Pertanyaannya berfokus pada **perilaku masa lalu**. Jangan menyebut FYP, simulasi, atau AI sebelum bagian akhir.

**Kandidat (30–40 menit):**

1. Ceritakan lamaran kerja terakhir yang kamu kirim. Posisinya apa, dan sampai tahap mana?
2. Tahap mana yang paling sering membuatmu gugur? Ceritakan satu contoh terakhir.
3. Pernah dapat take-home test atau case interview? Ceritakan dari awal sampai hasilnya.
4. Waktu itu, bagian mana yang paling sulit? Apa yang kamu lakukan untuk mengatasinya?
5. Setelah itu, apa yang kamu tahu tentang kenapa kamu lolos atau tidak lolos? Dari mana kamu tahu?
6. Proyek apa yang paling sering kamu ceritakan di wawancara? Bagaimana reaksi pewawancara?
7. Dalam 3 bulan terakhir, apa yang sudah kamu lakukan (atau bayar) untuk meningkatkan peluang? Berapa biayanya?
8. Kalau kamu ingin tahu apakah hasil analisismu sudah "standar kantor", siapa yang kamu tanya? Kapan terakhir?
9. Apa yang membuatmu berhenti di tengah kursus atau proyek terakhir?
10. *(Penutup)* Tunjukkan contoh brief kasus. "Kalau ini ada minggu depan, apa yang akan kamu lakukan dengannya?" Catat tindakan konkret, bukan pujian.

**Praktisi / hiring manager (30 menit):**

1. Ceritakan proses rekrutmen Junior DA terakhir yang kamu ikuti. Ada berapa tahap?
2. Apakah ada take-home atau case? Seperti apa isinya?
3. Kesalahan apa yang paling sering dibuat kandidat junior? Beri contoh nyata.
4. Apakah kamu membuka link portfolio di CV? Apa yang membuatmu yakin atau ragu?
5. Proyek kandidat seperti apa yang pernah membuatmu terkesan? Kenapa?
6. *(Penutup)* Lihat contoh rubrik ini. Apa yang salah atau kurang? Mau mereview 3 submission (dibayar atau sukarela)?

**Output:** tabel kejadian per hipotesis H1/H2/H3, kutipan, dan perilaku yang sudah dilakukan. Diputuskan dengan threshold di §4.4.

### 14.2 Solution validation: concierge 1 simulasi

| Metrik | Cara ukur | Threshold internal (bukan benchmark) [REC] |
|---|---|---|
| Completion rate | Submit v1 / mulai | ≥ 50% dalam 7 hari |
| Waktu pengerjaan | Self-report + timestamp | Median ≤ 6 jam. Kalau lebih, kasusnya disederhanakan |
| Kualitas deliverable | Skor rubrik (2 reviewer) + agreement | Agreement ±1 level ≥ 80% antar-reviewer (kalau di bawah itu, rubrik diperbaiki dulu) |
| Kegunaan menurut user | Skala 1–5 + "apa yang akan kamu lakukan berbeda di tes berikutnya?" | ≥ 60% memberi skor 4–5 **dan** bisa menyebut perubahan konkret |
| Pemanfaatan feedback | Revisi v2 / penerima feedback, dan peningkatan level per kriteria | ≥ 40% merevisi. Rata-rata naik ≥ 1 level di ≥ 2 kriteria |
| Minat simulasi berikutnya | Pembayaran nyata (§14.3) | Lihat di bawah |
| Penilaian praktisi atas artefak | "Mau membahas ini di wawancara?" (ya/tidak) | ≥ 50% finisher dinilai "ya" |

Ukuran kohort: 15–30 peserta. **Dengan n sekecil ini, hasilnya adalah sinyal arah, bukan bukti statistik.**

### 14.3 Validasi WTP

- **Yang dihitung hanya uang yang benar-benar masuk.** Jawaban survei, klik, dan "mau" tidak dihitung sebagai validasi.
- Desain: pre-order simulasi #2 (§12.3) ditawarkan ke semua finisher, dengan tenggat 7 hari dan refund dijamin.
- Threshold internal [REC]: **≥ 20% finisher membayar** → lanjut ke Product MVP. 10–20% → ubah tawaran atau harga dan ulangi. **< 10% → model B2C dipertanyakan**, dan fokus dialihkan ke B2B atau Concept D.
- Survei WTP (`docs/WTP-SURVEY.md`) dipakai untuk memilih titik harga yang akan diuji, bukan sebagai bukti WTP.

### 14.4 Validasi B2B

Bukti yang kemungkinan dibutuhkan CDC sebelum pilot berbayar [INF → NV, tanyakan langsung]: data kohort (completion, kegunaan), contoh case page, testimoni praktisi atau mitra industri, kepatuhan privasi (UU PDP), kebutuhan beban kerja staf CDC yang minimal, dan laporan kohort. Threshold internal [REC]: **≥ 1 dari 3 CDC** yang diajak bicara bersedia menjalankan pilot (gratis atau bersubsidi) dengan **satu kelas atau angkatan nyata** dan menyediakan kontak PIC → B2B layak dikejar di Fase 5.

---

## 15. Product Roadmap

| Fase | Waktu (target) | Tujuan | Deliverable | Fitur | Dependensi | Risiko | Metrik keberhasilan | Exit criteria |
|---|---|---|---|---|---|---|---|---|
| **0. Audit** | Selesai, 26 Des 2026 | Memahami repo dan produk | Laporan ini | — | — | — | Laporan direview founder | Founder menyetujui arah dan menandai poin yang ditolak |
| **1. Validasi masalah** | 27 Des – 10 Jan | Menentukan H dominan | 25 wawancara, tabel kejadian, draft rubrik yang direview praktisi | Tidak ada fitur baru | Akses ke kandidat dan praktisi | Bias pewawancara, sampel dari lingkaran sendiri | Jumlah kejadian per H | Threshold §4.4 terpenuhi, atau pivot ke H yang terbukti |
| **2. Concierge MVP** | 6 – 25 Jan (kohort 1) | Menguji nilai simulasi + feedback | Kasus #1, dataset, rubrik, jawaban acuan, 15–30 peserta, uji bayar | Drive/Form + app yang sudah ada (Capstone → `/p/[slug]`) | 2–3 reviewer praktisi, dataset sintetis | Drop-off, reviewer tidak tersedia, kasus terlalu berat | Metrik §14.2–14.3 | Threshold §14.2 + ≥ 20% bayar → Fase 3. Kalau tidak, ubah atau pivot |
| *Pitch* | 27–28 Jan | Menyajikan bukti | Deck dengan data nyata kohort 1 | Demo app + case page nyata | Fase 1–2 | Klaim berlebihan | Juri melihat bukti | — |
| **3. Product MVP** | Feb – Apr 2027 (bersyarat) | Mengotomasi bagian yang terbukti bernilai | Alur simulasi di app, konsol reviewer, event analytics, kebersihan teknis | §8.2, §9.2 | Hasil Fase 2, migration (perlu persetujuan) | Over-build, AI tidak lolos kalibrasi | Completion ≥ concierge, biaya review per submission turun | 2 kohort berjalan tanpa Drive/Form, unit economics positif di salah satu jalur harga |
| **4. Ekspansi produk** | Q2–Q3 2027 (bersyarat) | Library dan personalisasi | Simulasi DA #2–#4, draft AI (jika lolos gate), uji role kedua | JD input, skill mapping, rekomendasi materi berbasis hasil | Data kalibrasi, reviewer | Biaya konten, kualitas turun | Pembelian ulang, agreement AI | ≥ 30% pembeli membeli simulasi kedua. Role kedua menunjukkan masalah yang sama |
| **5. Ekspansi bisnis** | Mengikuti siklus anggaran kampus 2027/28 | Kemitraan institusi | Pilot CDC, dashboard kohort, kontrak | Manajemen kohort, laporan | Bukti 2+ kohort, kepatuhan PDP | Siklus penjualan panjang | Pilot → kontrak berbayar | ≥ 1 kontrak berbayar, atau keputusan sadar untuk tetap B2C |

**[NV]** Cek aturan kompetisi: apakah deck boleh diperbarui setelah 30 Des. Kalau tidak boleh, deck 30 Des harus menyajikan *hipotesis + desain validasi + prototipe*, dan data kohort disampaikan secara lisan atau lewat demo di panggung.

---

## 16. Risk Register

| ID | Risiko | Kemungkinan | Dampak | Sinyal awal | Mitigasi |
|---|---|---|---|---|---|
| R1 | H3 bukan masalah dominan. Kandidat gugur di screening CV (H1) | S | T | Sedikit kandidat yang pernah dapat take-home | Hitung kejadian per H (§14.1). Uji apakah case page membantu screening (tanya praktisi) |
| R2 | Pengganti gratis (Kaggle + chatbot, Forage) dianggap cukup | T | T | Peserta bilang "chatbot juga bisa kasih feedback" | Bandingkan langsung di wawancara. Fokus pada kalibrasi praktisi dan revisi |
| R3 | WTP mahasiswa rendah | T | T | < 10% finisher membayar | Concept D, B2B, harga berbeda |
| R4 | Biaya dan ketersediaan review manusia | T | S–T | SLA 48 jam terlewati | Rubrik ketat, draft AI setelah kalibrasi, audit sampel |
| R5 | Skor AI tidak akurat dan merusak kepercayaan | S | T | Agreement rendah di set kalibrasi | Gate §10.2, banding, label tipe reviewer |
| R6 | Klaim berlebihan ("bukti", "sertifikasi") jadi masalah kredibilitas atau hukum | S | T | Copy deck atau landing memakai kata "terverifikasi" | Batasan klaim §5, disclaimer di case page |
| R7 | Rekruter tidak membuka portfolio | S | T | Praktisi bilang "jarang klik link" | Arahkan nilai ke *latihan untuk tes*. Portfolio jadi bonus |
| R8 | Pembuatan kasus terkalibrasi lambat | T | S | Kasus #2 > 80 jam | Template kasus, kolaborasi praktisi, dataset sintetis yang bisa dipakai ulang |
| R9 | Tim terbagi antara deck, validasi, dan coding sebelum kompetisi | T | S | Wawancara belum jalan di 3 Jan | Bekukan fitur. Kode hanya untuk perbaikan kritis |
| R10 | Utang teknis: 3 proyek Vercel, tanpa CI/ESLint, XP lokal, tanpa analytics | S | S | Drift konfigurasi, metrik tidak terukur | §9.2 P1–P3 setelah disetujui |
| R11 | Kepatuhan UU PDP (portfolio publik, pemrosesan AI) | S | T | Tidak ada consent tercatat | Opt-in eksplisit, `noindex` default, kebijakan privasi |
| R12 | Embed video kreator dihapus, atau izin komersial dipersoalkan | S | R–S | Video yang rusak di feed | Feed jadi fitur sekunder, cek izin [NV], jangan upload ulang |
| R13 | Peserta memakai AI untuk mengerjakan kasus, sehingga bukti kehilangan makna | T | S | Memo seragam dan generik | Pengungkapan penggunaan AI, file kerja yang bisa ditelusuri, pertanyaan lanjutan |
| R14 | Segmen DA jenuh. Banyak lulusan bootcamp DA | S | S | Pesaing gratis dengan kasus DA | Diferensiasi di kualitas feedback. Uji role kedua di Fase 4 |

---

## 17. Critical Recommendations

1. **Apa yang terlalu rumit?** Visi C versi lengkap (JD upload, AI skill mapping, AI grading, banyak deliverable per kasus) dan sistem progres berlapis yang sudah ada (XP task, XP kuis, level, badge). Untuk menguji satu hipotesis cukup satu kasus, satu memo, satu rubrik, dan satu siklus revisi.
2. **Apa yang dihapus (dari jalur MVP)?** "Become a Creator", empat menu "Segera hadir", tombol bookmark yang tidak tersimpan, XP dan badge sebagai motivasi utama, langkah pilih karier di onboarding. Kodenya disimpan.
3. **Apa yang ditunda?** JD input, AI skill mapping, AI evaluation (sampai lolos kalibrasi), learning path personal, notifikasi, pembayaran di dalam app, bundle, track UX/DM/PM, PDF export, penambahan video.
4. **Apa yang dibangun lebih awal?** Rubrik dan jawaban acuan bersama praktisi, dataset sintetis kasus #1, proses review manusia, event analytics minimal, dan uji pembayaran nyata. Sebagian besar adalah **pekerjaan konten dan proses, bukan kode**.
5. **Apa yang terlihat mengesankan tapi nilainya kecil?** Feed vertikal ala TikTok dan "AI yang membaca JD-mu". Keduanya menarik di demo, tapi tidak menjawab kenapa kandidat gagal di tes. Badge dan XP juga termasuk.
6. **Asumsi yang paling mungkin salah?** Bahwa mahasiswa dan fresh grad akan **membayar** untuk latihan, padahal alternatif gratis melimpah. Juga bahwa rekruter benar-benar memakai portfolio sebagai sinyal.
7. **Risiko terbesar bisnis ini?** Pengganti gratis yang "cukup baik" (R2) ditambah WTP rendah (R3). Kombinasi ini membuat B2C tidak berjalan dan memaksa FYP masuk ke B2B dengan siklus penjualan yang lama.
8. **Eksperimen terkecil yang bisa membantah strategi ini?** Satu kohort concierge berisi 15–30 orang dengan satu kasus. Kalau < 50% menyelesaikan, < 40% merevisi, **dan** < 10% membayar simulasi #2, strategi C dalam bentuk B2C sudah terbantah. Biayanya kira-kira 2–3 minggu kerja dan honor 2–3 reviewer, tanpa satu baris kode pun.
9. **Apa yang dihentikan segera?** Menambah fitur atau konten baru ke feed, quest, dan track. Menulis klaim "AI", "terverifikasi", atau "pengalaman kerja" di deck. Mengandalkan survei sebagai bukti permintaan.
10. **Kalau saya founder, 30 hari ke depan:**
    - **26–30 Des:** finalkan deck dengan framing jujur (masalah sebagai hipotesis, rencana validasi, prototipe sebagai fondasi). Mulai rekrut peserta wawancara. Hubungi 3–5 praktisi DA.
    - **27 Des – 10 Jan:** 25 wawancara. Tulis rubrik dan jawaban acuan bersama praktisi. Bangun dataset sintetis dan uji coba dengan 3 orang.
    - **6–20 Jan:** jalankan kohort 1 (15–30 orang). Review dalam 48 jam. Buka revisi.
    - **18–25 Jan:** tawarkan pre-order simulasi #2 dengan pembayaran nyata. Wawancara singkat dengan 2–3 CDC. Rekap metrik.
    - **26–28 Jan:** perbarui narasi pitch dengan angka nyata (apa pun hasilnya). Demo case page milik peserta asli, dengan izin mereka.

---

## 18. Final Founder Decision Memo

| Item | Keputusan |
|---|---|
| **Arah produk** | Career Proof Engine **versi sempit**: latihan kasus kerja dengan review manusia dan siklus revisi, dimulai dengan concierge. Concept A jadi lapisan pendukung. Concept B tidak dikejar |
| **Target user** | Mahasiswa tingkat akhir dan lulusan ≤ 1 tahun yang melamar Junior Data Analyst dalam 3 bulan ke depan, sudah punya dasar SQL/spreadsheet |
| **Hipotesis masalah** | Mereka gagal di take-home test atau case interview karena belum pernah mengerjakan analisis bisnis end-to-end yang ambigu dan tidak pernah menerima feedback spesifik, sehingga tidak punya bukti kerja yang meyakinkan (§4.3) |
| **Value proposition** | "Kerjakan kasus seperti di kantor, dapat feedback per kriteria dari praktisi, revisi, lalu tunjukkan hasilnya." |
| **Satu fitur inti** | **Simulasi kerja dengan feedback rubrik dan revisi** (Junior DA: E-commerce Revenue Decline Case) |
| **Scope MVP minimum** | 1 kasus, 1 dataset sintetis, 1 rubrik 5 kriteria, jawaban acuan, review manusia ≤ 48 jam, 1 revisi, case page di `/p/[slug]` yang sudah ada, uji bayar simulasi #2. Concierge, tanpa kode baru |
| **Yang dihapus (dari jalur MVP)** | Become a Creator, menu "Segera hadir", bookmark yang tidak tersimpan, XP/badge sebagai pusat pengalaman, langkah pilih karier (preset DA). Kode tetap disimpan |
| **Yang ditunda** | JD input, AI skill mapping, AI grading, learning path personal, notifikasi, pembayaran di app, bundle, track lain, PDF export, perluasan feed dan video |
| **Tiga asumsi utama untuk divalidasi** | (1) H3 + feedback adalah masalah dominan, bukan screening CV (H1). (2) Kandidat **membayar** simulasi berikutnya (uang nyata). (3) Praktisi menilai artefak hasil simulasi layak dibahas di wawancara |
| **Lima aksi berikutnya** | (1) Revisi deck 30 Des dengan framing hipotesis dan rencana validasi. (2) Jadwalkan 25 wawancara (10/10/5) mulai 27 Des. (3) Rekrut 2–3 praktisi reviewer dan tulis rubrik bersama mereka. (4) Bangun dataset sintetis kasus #1 dan uji coba dengan 3 orang. (5) Jalankan kohort concierge 1 dan uji pembayaran simulasi #2 sebelum 25 Jan |

### Rekomendasi: **VALIDATE FIRST**

**Alasannya:**

- **Bukan BUILD**, karena tidak ada bukti bahwa masalahnya menyakitkan, bahwa feedback adalah yang dibutuhkan, atau bahwa ada yang mau membayar. Membangun alur simulasi + AI sekarang berarti bertaruh pada tiga asumsi yang belum diuji. Selain itu, eksperimen terpentingnya bisa dijalankan tanpa kode.
- **Bukan PIVOT**, karena belum ada data yang membantah arah ini. Aset yang sudah ada (Capstone DA e-commerce, pipeline `submissions` → `/p/[slug]`, auth, RLS, demo) justru mendukung arah C dan bisa dipakai langsung.
- **Bukan DO NOT BUILD**, karena masalahnya masuk akal, konteks pasarnya mendukung (pengangguran lulusan D-IV–S3, MSIB tidak dibuka lagi), dan ada ruang yang belum diisi oleh simulasi gratis tanpa penilaian personal. Semua itu tetap **hipotesis**.
- **VALIDATE FIRST** karena eksperimen termurah yang bisa membuktikan atau membantah strategi ini (wawancara + satu kohort concierge + uji bayar) muat dalam 30 hari sebelum kompetisi, dan hasilnya, apa pun itu, adalah bahan pitch yang lebih kuat dibanding fitur baru.

---

## Lampiran A: Sumber eksternal

| Topik | Sumber |
|---|---|
| Forage: model gratis untuk siswa, contoh jawaban, 300+ simulasi | https://www.theforage.com/about |
| Forage: liputan, bagian dari EAB, klaim 4,1× | https://www.insidehighered.com/news/student-success/life-after-college/2024/05/15/job-simulation-teaches-students-professional |
| Rakamin PBI: Premium Rp180.000, 28 hari | https://app.rakamin.com/virtual-internship-experience/about-vip-access |
| Rakamin: program magang virtual | https://biz.kompas.com/read/2022/05/11/160059328/rakamin-academy-buka-ribuan-lowongan-magang-virtual-di-bidang-digital-tiap-bulan |
| MSIB tidak dibuka 2025 | https://tirto.id/adakah-magang-merdeka-msib-2025-berikut-penjelasannya-haS7 |
| MSIB: pernyataan Mendikti | https://www.detik.com/edu/perguruan-tinggi/d-7839805/bagaimana-nasib-magang-kampus-merdeka-mendikti-bisa-berjalan-tapi |
| MSIB: ringkasan | https://dealls.com/pengembangan-karir/msib-adalah |
| BPS Agustus 2026: TPT 4,75% | https://mediaindonesia.com/ekonomi/952620/bps-tingkat-pengangguran-terbuka-agustus-2026-turun-jadi-475-persen |
| BPS Agustus 2026: 880 ribu sarjana menganggur | https://investortalk.id/detail/594079/bps-880-ribu-sarjana-masih-menganggur-per-agustus-2026 |
| Lulusan D-IV–S3 menganggur 5,09% (sekunder) | https://nwonline.or.id/lulusan-baru-menganggur-509-persen-tetap-melangkah/ |
| Harga API Claude (snapshot 3 Nov 2026), Batch 50%, prompt caching | Dokumentasi harga Anthropic, cek ulang di halaman pricing resmi sebelum dipakai |

## Lampiran B: Hal yang tidak bisa diverifikasi dalam audit ini

- Uji end-to-end akun Supabase nyata di produksi (checklist G1 `docs/QA-REPORT.md`).
- Harga dan fitur bootcamp lokal, bentuk penilaian capstone Google Data Analytics Certificate.
- MDR QRIS, biaya VA/e-wallet, kurs USD/IDR, tarif praktisi, CAC.
- Regulasi IKU kampus terbaru dan siklus anggaran CDC.
- Izin penggunaan komersial embed video kreator.
- Apakah deck kompetisi boleh diperbarui setelah 30 Des 2026.
