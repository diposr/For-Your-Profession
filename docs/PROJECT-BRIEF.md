# FYP — For Your Profession · Project Brief

> **Scroll Smarter, Learn Faster.**
> Platform belajar karier berbentuk feed vertikal ala TikTok. Pengguna belajar lewat micro-lesson, kuis, dan video kreator Indonesia, lalu mengerjakan Quest 7 hari yang berakhir di proyek nyata (Capstone). Proyek itu masuk ke Skill Portfolio yang bisa dibagikan ke recruiter lewat satu link.

Versi: 25 Des 2026 · Basis kode: `main` @ `3c532bd` · Produksi: https://for-your-profession.vercel.app

---

## Daftar isi

1. [Ringkasan](#1-ringkasan)
2. [Konteks kompetisi & timeline](#2-konteks-kompetisi--timeline)
3. [Masalah, solusi, dan posisi produk](#3-masalah-solusi-dan-posisi-produk)
4. [Siapa penggunanya](#4-siapa-penggunanya)
5. [Perjalanan pengguna](#5-perjalanan-pengguna)
6. [Fitur](#6-fitur)
7. [Konten per jalur karier](#7-konten-per-jalur-karier)
8. [Personalisasi: cara Feed disusun](#8-personalisasi-cara-feed-disusun)
9. [Aturan gamifikasi](#9-aturan-gamifikasi)
10. [Arsitektur teknis](#10-arsitektur-teknis)
11. [Data, privasi, dan keamanan](#11-data-privasi-dan-keamanan)
12. [Kualitas & testing](#12-kualitas--testing)
13. [Status, batasan, dan roadmap](#13-status-batasan-dan-roadmap)
14. [Menjalankan project](#14-menjalankan-project)
15. [Demo untuk kompetisi](#15-demo-untuk-kompetisi)
16. [Riwayat pengembangan](#16-riwayat-pengembangan)
17. [Glosarium](#17-glosarium)

---

## 1. Ringkasan

| | |
|---|---|
| **Nama** | FYP — For Your Profession. Plesetan dari "For You Page", halaman utama TikTok. |
| **Tagline** | Scroll Smarter, Learn Faster |
| **Bentuk** | Web app mobile-first (PWA-ready). Di desktop tampil dalam bingkai ponsel 390×844. |
| **Bahasa produk** | Bahasa Indonesia santai |
| **Jalur karier** | Data Analyst, UI/UX Designer, Digital Marketing, Product Manager |
| **Inti produk** | Feed belajar (materi + kuis + video) → Quest 7 hari → Capstone → Skill Portfolio publik → Job Portal |
| **Personalisasi** | Level pengalaman (3 pilihan) mengatur urutan Feed dan panduan Quest. Tujuan karier (3 pilihan) mengatur filter awal Job Portal. |
| **Status** | Prototipe kompetisi yang sudah live dan dipakai untuk demo. Status QA: *Ready with documented limitations* (lihat [QA-REPORT.md](QA-REPORT.md)). |
| **Stack** | Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Supabase (Auth + Postgres + RLS), Vercel |

**Pitch satu kalimat:** FYP mengubah kebiasaan scroll jadi jalan menuju kerja. Pengguna belajar 1 menit per kartu, menyelesaikan quest seminggu, dan pulang dengan portofolio yang bisa dilihat recruiter, bukan cuma XP.

---

## 2. Konteks kompetisi & timeline

| Item | Detail |
|---|---|
| Kompetisi | Pitching Festival *Driving Change* Series 8, Universitas Trilogi |
| Tenggat deck | 30 Desember 2026 |
| Hari kompetisi | 27–28 Januari 2027 |
| Format | Pitch 5 menit, dengan live demo 20–30 detik di dalamnya |
| Alur demo utama | Quest → Capstone → Skill Portfolio → link publik (lihat [DEMO-CHECKLIST.md](DEMO-CHECKLIST.md)) |
| Demo cadangan / juri | Link `?demo=1` yang otomatis berputar Feed → Quest → Profile (lihat §6.13) |

---

## 3. Masalah, solusi, dan posisi produk

### Masalah yang dijawab

1. **Waktu layar habis untuk scroll hiburan.** Format video pendek sangat efektif menahan perhatian, tapi jarang menghasilkan skill yang bisa dibuktikan.
2. **Kursus online panjang mudah ditinggal.** Pemula butuh langkah kecil yang terasa selesai setiap hari.
3. **Sertifikat dan XP tidak meyakinkan recruiter.** Yang dicari recruiter adalah karya: query, desain, rencana kampanye, PRD.
4. **Pemula bingung mulai dari mana,** dan konten yang sama tidak cocok untuk yang masih nol maupun yang sudah lumayan.

> Data pasar (jumlah pencari kerja muda, tingkat penyelesaian kursus, dan sebagainya) **tidak ada di repo ini.** Kalau dipakai di deck, isi dari sumber yang bisa dikutip.

### Solusi FYP

| Masalah | Jawaban FYP |
|---|---|
| Scroll tanpa hasil | Feed vertikal full-screen dengan format yang sudah familier, berisi micro-lesson ±30–60 detik, kuis, dan video kreator. |
| Kursus panjang ditinggal | Quest 7 hari, 2–3 tugas per hari, dengan progres, XP, level, dan badge yang terlihat. |
| XP tidak dihargai recruiter | Hari 7 adalah **Capstone**: proyek nyata dengan link bukti, yang masuk ke **Skill Portfolio** dan bisa dipublikasikan di `/p/<slug>`. |
| Konten tidak sesuai level | Onboarding menanyakan level dan tujuan. Urutan Feed, panduan Quest, dan filter lowongan menyesuaikan jawabannya. |
| Sesudah belajar, lalu apa? | Job Portal membuka pencarian lowongan di LinkedIn, Glints, JobStreet, dan Kalibrr dengan filter level yang sesuai tujuan. |

### Prinsip produk (terlihat di kode dan copy)

- **Jujur.** XP, level, dan badge dihitung dari tugas yang benar-benar selesai, tanpa angka palsu. Halaman portofolio publik menyatakan karya **dikirim sendiri** oleh pengguna dan tidak dinilai FYP. Job Portal tidak mengklaim "rekomendasi personal".
- **Menghormati kreator.** Video kreator diputar lewat embed resmi platformnya (YouTube/TikTok), jadi view tetap tercatat untuk kreator. FYP tidak pernah meng-upload ulang videonya. Setiap kartu mencantumkan nama kreator dan link ke video aslinya.
- **Privat secara default.** Portofolio dan setiap karya tidak publik sampai pengguna sendiri yang mempublikasikannya.
- **Tidak ada yang disembunyikan.** Personalisasi hanya mengubah urutan. Semua konten tetap ada untuk semua level.

---

## 4. Siapa penggunanya

**Persona utama:** mahasiswa tingkat akhir, fresh graduate, atau pekerja muda Indonesia yang ingin masuk atau naik di salah satu dari empat bidang digital. Mereka terbiasa dengan TikTok, Reels, dan Shorts.

Onboarding membagi pengguna dengan dua pertanyaan.

**Level pengalaman** (`LearnerLevel`)

| ID | Label | Petunjuk di UI |
|---|---|---|
| `nol` | Masih nol | Belum pernah belajar sama sekali |
| `dikit` | Pernah coba dikit | Tahu dasarnya, belum praktik serius |
| `lumayan` | Udah lumayan | Pernah bikin project, mau naik level |

**Tujuan karier** (`LearnerGoal`)

| ID | Label | Petunjuk di UI |
|---|---|---|
| `mulai-karier` | Mulai karier | Mencari pengalaman pertama, melalui magang atau pekerjaan awal |
| `pindah-karier` | Pindah karier | Ingin masuk ke bidang baru dengan skill yang relevan |
| `kembang-karier` | Mengembangkan karier | Ingin meningkatkan skill untuk berkembang di pekerjaan |

ID lama tetap terbaca lewat alias, jadi tidak perlu migrasi data: `kerja-pertama` → `mulai-karier`; `upskill` dan `naik-level` → `kembang-karier`.

---

## 5. Perjalanan pengguna

```
Daftar / Masuk (Supabase Auth)
  → Onboarding: pilih jalur karier → level → tujuan → "Mulai Belajar"
    → FEED: materi, kuis, dan video, diurutkan sesuai level
    → QUEST: 7 hari, tugas Tonton / Kuis / Praktik / Bagikan
         · "Buka di Feed" melompat ke kartu terkait
         · Hari 7: Capstone → "Kirim Karya" (judul, masalah, pendekatan, hasil, link bukti, skill)
    → PROFILE: level, XP, badge, Level & Tujuan, Skill Portfolio, Job Portal, Keluar
         · Skill Portfolio: atur nama, headline, bio, dan slug, pilih karya yang tampil, publikasikan
         · Link publik /p/<slug>: halaman yang dibuka recruiter
         · Job Portal: link pencarian lowongan sesuai jalur dan tujuan
```

Navigasi bawah punya 3 tab berikon (Feed, Quest, Profile), ramping ala Instagram.

---

## 6. Fitur

### 6.1 Autentikasi
- Daftar dengan nama, email, dan password, lalu Masuk. Error dari Supabase diterjemahkan ke Bahasa Indonesia, misalnya "Email atau password salah." dan "Email ini sudah terdaftar. Silakan masuk."
- Nama tampilan disimpan saat daftar. Trigger database otomatis membuat baris `profiles`.
- Sesi dikelola `@supabase/ssr` (cookie). `proxy.ts` (middleware Next.js 16) menyegarkan sesi di setiap request.
- **Keluar** menghapus sesi, draf Capstone, dan state lokal.
- Tanpa env Supabase, app berjalan di **mode lokal** tanpa login (lihat §10.2).

### 6.2 Onboarding (`components/screens/onboarding.tsx`)
- **Pengguna baru:** 3 langkah, yaitu jalur karier (kartu 2×2), level, dan tujuan. Tidak ada pilihan default, jadi pengguna harus memilih sendiri.
- **Pengguna lama** yang mendaftar sebelum ada pertanyaan level dan tujuan hanya ditanya yang belum terjawab (1/2 atau 1/1), dengan catatan "Baru: …". Mereka bisa memilih **"Nanti saja"**, lalu Profile menampilkan pengingat "Lengkapi".
- Tombol Kembali tetap menyimpan jawaban. Tidak ada yang tersimpan sebelum "Mulai Belajar". Tombol itu punya spinner dan pencegah dobel-submit.
- Aksesibilitas: radio button native, navigasi panah dan Space, focus ring yang terlihat, status terpilih ditandai border dan ikon (bukan warna saja), dan fokus pindah ke judul setiap ganti langkah.

### 6.3 Feed (`components/screens/feed.tsx`)
- Scroll vertikal full-screen dengan snap per kartu. Setiap jalur punya **26 kartu**: 7 materi, 7 kuis, dan 12 video kreator.
- Urutannya disusun sesuai level (§8). Kalau level diganti, muncul toast "Feed disusun untuk level: …" selama ±2,8 detik, hanya setelah perubahan berhasil disimpan.
- Bisa menerima "fokus" dari Quest ("Buka di Feed") untuk langsung lompat ke kartu tertentu.

### 6.4 Micro-lesson (`components/lesson-player.tsx`, `lib/lessons*.ts`)
- Materi orisinal buatan FYP berbentuk slide cerita, berdurasi ±30–60 detik, diputar di dalam kartu Feed seperti video.
- Jenis slide: `hook`, `point`, `list`, `code`, dan `tables` (tabel dengan baris yang disorot atau diredupkan, misalnya untuk menjelaskan JOIN).
- Slide maju otomatis. Durasi tiap slide dihitung dari jumlah kata (4,5–12 detik). Ketuk untuk jeda atau lanjut, scroll menjauh untuk reset, dan di desktop panah keyboard memindah slide.
- Slide terakhir berisi ringkasan dan info bahwa kuisnya muncul nanti di Feed.

### 6.5 Kuis (`components/quiz-options.tsx`)
- Setiap materi punya 1 kuis pilihan ganda di kartu terpisah, lengkap dengan penjelasan jawabannya.
- Jawaban benar memberi **+20 XP** (`QUIZ_XP`). Jawaban disimpan per akun di localStorage.
- Posisi kuis n: setelah materi n **dan** setelah materi kanonik n+1, mana yang tampil belakangan. Kuis materi terakhir menutup Feed. Jadi kuis tidak pernah muncul sebelum materinya.

### 6.6 Video kreator (`components/feed-video.tsx`, `lib/videos.ts`)
- 12 video pendek berbahasa Indonesia per jalur (48 total) dari 37 kreator dan institusi, misalnya HaloTech Academy, Dicoding Indonesia, Purwadhika, BuildWithAngga, dan Dibimbing.
- Diputar lewat embed resmi: `youtube-nocookie.com` (autoplay muted, playsinline) atau pemutar TikTok. Yang dipilih hanya video yang kreatornya mengizinkan embed (dicek via YouTube oEmbed).
- Kartu menampilkan nama kreator dan tombol "Buka di YouTube/TikTok" ke video aslinya.

### 6.7 Quest 7 hari (`components/screens/quest.tsx`)
- Satu Quest per jalur, misalnya "Jadi Data Analyst Pemula dalam 7 Hari". Setiap hari punya judul dan 2–3 tugas.
- Ada 4 jenis tugas: **Tonton** (`watch`), **Kuis** (`quiz`), **Praktik** (`build`), dan **Bagikan** (`share`).
- Tugas yang terhubung ke Feed punya tombol "Buka di Feed" atau "Kerjakan di Feed". Tombol "Selesai" dan "Batal" menandai atau membatalkan tugas.
- Panduan sesuai level:
  - `nol` → **Mode terpandu**
  - `dikit` → **Mode terapan**
  - `lumayan` → **Mode mandiri**
  - Ada juga tips khusus di setiap tugas Praktik.
- **Saran tugas:** tugas Tonton/Baca pertama yang belum selesai dan berada di tier awal level pengguna. Contohnya DA level `dikit` → Hari 2 · SQL JOIN.
- Header menampilkan level, XP Quest (misalnya 50/1180), dan progres per hari.

### 6.8 Capstone (`components/capstone-sheet.tsx`)
- Tugas Hari 7 bertipe Praktik. Isinya brief, daftar deliverable, dan petunjuk jenis link bukti.
- Form **Kirim Karya** berisi:
  - Judul (3–120 karakter)
  - Masalah
  - Pendekatan
  - Hasil
  - **Link bukti** (wajib `https://`)
  - Skill (maksimal 10)
- Draf tersimpan otomatis di perangkat ("Draf tersimpan otomatis"). Karya yang sudah dikirim bisa diedit.
- Hanya tersedia untuk akun yang login. Di mode lokal, tombolnya berbunyi "Masuk untuk kirim".

### 6.9 Skill Portfolio (`components/screens/portfolio.tsx`, `components/portfolio-share.tsx`)
- Berisi daftar karya Capstone milik pengguna. Setiap karya punya toggle **Tampil di portofolio publik**.
- Identitas: nama, headline (≤140 karakter), dan bio (≤600 karakter).
- Bagikan:
  - Pilih slug. Saran slug dibuat otomatis dari nama. Slug divalidasi pola dan daftar kata terlarang (`admin`, `api`, `p`, dan lainnya).
  - Publikasikan profil, lalu salin link.

### 6.10 Portofolio publik `/p/[slug]` (`app/p/[slug]/page.tsx`)
- Di-render di server dan selalu memakai data terbaru (`force-dynamic`), jadi membatalkan publikasi langsung berlaku.
- Yang tampil: nama, headline, bio, jalur, dan karya publik (masalah, pendekatan, hasil, skill, tanggal, tombol **Lihat karya**).
- Halaman diberi `noindex` dan menampilkan catatan bahwa karya dikirim sendiri oleh pengguna.

### 6.11 Profile (`components/screens/profile.tsx`)
- Avatar inisial, nama, jalur, level XP dan progres ke level berikutnya, total XP, dan koleksi badge.
- Menu:
  - **Level & Tujuan**: ubah level dan tujuan. Tombol Simpan nonaktif selama tidak ada perubahan.
  - **Bagikan Portofolio**
  - **Badge Collection** (jumlah badge yang terbuka, misalnya 2/5)
  - **Job Portal**
  - **Keluar**
- Item yang belum dibangun tampil redup dengan label "Segera hadir": Become a Creator, Bookmarks, Riwayat Belajar, dan Pengaturan.

### 6.12 Job Portal (`components/screens/job-portal.tsx`, `lib/job-search.ts`)
- Berisi link ke halaman pencarian resmi **LinkedIn, Glints, JobStreet, dan Kalibrr**, dengan kata kunci sesuai jalur. FYP tidak melakukan scraping dan tidak bermitra dengan situs-situs ini.
- Pilihan level berupa checkbox (Magang / Entry level / Berpengalaman). Pilihan awalnya mengikuti tujuan:

| Tujuan | Pilihan awal | Filter LinkedIn `f_E` |
|---|---|---|
| Mulai karier | Magang + Entry level | `1,2` |
| Pindah karier | Entry level | `2` |
| Mengembangkan karier | Berpengalaman | `3,4` |
| Belum diatur | — | tanpa filter |

- Filter level hanya berlaku di LinkedIn. Situs lain memakai kata kunci saja, dan kalau yang dipilih hanya Magang, kata kuncinya ditambah "intern". UI menyatakan batasan ini dengan jelas.
- Link dibuka di tab baru (`target=_blank`, `rel="noopener noreferrer"`).

### 6.13 Demo mode `?demo=1` (`hooks/use-demo-mode.ts`)
- Untuk juri dan pengunjung. Tidak perlu login, dan tidak menulis apa pun ke localStorage maupun Supabase.
- Tab berputar otomatis: Feed (8 detik) → Quest (6 detik) → Profile (6 detik) → kembali ke Feed. Ada badge **DEMO MODE** dan progress bar di atas layar.
- Parameter URL:
  - `track=` untuk jalur (default `data-analyst`)
  - `level=` untuk level (default `nol`)
  - `goal=` untuk tujuan (default `mulai-karier`; alias lama diterima)
- Perubahan Level & Tujuan di Profile hanya berlaku di memori untuk kunjungan itu.
- Contoh: `https://for-your-profession.vercel.app/?demo=1&track=data-analyst&level=dikit&goal=pindah-karier`

### 6.14 Brand & loading
- Logo FYP (mark + wordmark). Semua layar loading memakai **logo mark animasi**: jalan tergambar, bendera berkilau, lalu mark membesar dan mengecil.
- Splash server-side tampil sejak paint pertama, lalu disembunyikan setelah hidrasi.
- Warna:
  - background `#0A0A0A`
  - primary oranye `#FF4D1C`
  - gradasi ke `#FF8C42`
  - aksen kuning `#FFD60A`
- Font: **Cabinet Grotesk** (Fontshare).
- Meta OG/Twitter dengan `og-image.png`, ikon PWA, dan `apple-mobile-web-app-capable` (full screen saat ditambahkan ke Home Screen iPhone).

---

## 7. Konten per jalur karier

| Jalur | Judul Quest | Tugas | XP Quest | Materi / Kuis / Video | Top skills |
|---|---|---|---|---|---|
| **Data Analyst** | Jadi Data Analyst Pemula dalam 7 Hari | 16 (8 Tonton, 2 Kuis, 5 Praktik, 1 Bagikan) | 1.180 | 7 / 7 / 12 | SQL, Python, Tableau, Statistics, Excel |
| **UI/UX Designer** | Desain Aplikasi Mobile Pertamamu dalam 7 Hari | 16 (6 Tonton, 1 Kuis, 7 Praktik, 2 Bagikan) | 1.140 | 7 / 7 / 12 | Figma, User Research, Prototyping, Design Systems, Accessibility |
| **Digital Marketing** | Luncurkan Kampanye Marketing Pertamamu dalam 7 Hari | 16 (5 Tonton, 2 Kuis, 8 Praktik, 1 Bagikan) | 1.120 | 7 / 7 / 12 | Google Ads, SEO, Content Strategy, Analytics, Social Media |
| **Product Manager** | Rilis Fitur Produk Pertamamu dalam 7 Hari | 17 (6 Tonton, 1 Kuis, 8 Praktik, 2 Bagikan) | 1.250 | 7 / 7 / 12 | Strategy, User Research, Analytics, Roadmapping, Stakeholder Management |

**Materi (micro-lesson) per jalur**

| # | Data Analyst | UI/UX Designer | Digital Marketing | Product Manager |
|---|---|---|---|---|
| 1 | SQL JOIN dalam 1 Menit | Figma Auto Layout dalam 1 Menit | Dasar Google Ads | Menulis PRD yang Jelas |
| 2 | 5 Prinsip Visualisasi Data | Teori Warna: Aturan 60-30-10 | 7 Pola Hook Copywriting | Prioritas: RICE, ICE, MoSCoW |
| 3 | Dari Klik ke Dashboard: Data Pipeline | Studi Kasus: Redesign Alur Checkout | Strategi Konten TikTok untuk Brand | Product Discovery: Uji Sebelum Bangun |
| 4 | A/B Testing 101 | 10 Heuristik Usability Nielsen | SEO untuk Pasar Indonesia | Cara Bilang "Tidak" ke Stakeholder |
| 5 | Pandas: groupby & merge | Design System dari Nol | Email Marketing yang Diklik | North Star Metric |
| 6 | Data Storytelling dalam 3 Slide | Aksesibilitas Sejak Awal | GA4 dalam 1 Menit | User Story Mapping |
| 7 | Dashboard Tableau Pertamamu | Micro-interaction yang Bermakna | Content Pillar & Topic Cluster | Go-to-Market B2B |

**Capstone per jalur** (task ID tersimpan di database, jadi jangan diganti nama)

| Jalur | Task ID | Capstone | Bukti yang disarankan |
|---|---|---|---|
| Data Analyst | `da-d7-t1` | Analisis Dataset E-commerce: 5 query SQL, ringkasan hasil, 3 insight + 1 rekomendasi | GitHub, Google Colab/Sheets, Tableau Public |
| UI/UX Designer | `ux-d7-t1` | Case Study Desain yang Diuji Pengguna: prototype, catatan usability test, case study | Figma prototype, Behance, Dribbble, Notion |
| Digital Marketing | `dm-d7-t1` | Rencana & Laporan Kampanye: persona, channel, materi iklan, KPI | Google Slides/Docs, Canva, Notion |
| Product Manager | `pm-d7-t2` | Product Case Study: masalah, PRD singkat, wireframe, metrik, retrospektif | Notion, Google Docs, Figma |

**Badge** (5 per jalur). Contoh Data Analyst: SQL Novice, Data Storyteller, Query Master, Insight Hunter, Pipeline Builder.

Sumber konten:
- `lib/content.ts`: Feed, Quest, badge, dan Capstone
- `lib/lessons.ts`, `lessons-ux.ts`, `lessons-dm.ts`, `lessons-pm.ts`: slide materi dan kuis
- `lib/videos.ts`: video kreator

---

## 8. Personalisasi: cara Feed disusun

Kodenya ada di `lib/feed-order.ts`, berupa fungsi murni (tanpa React) yang diuji untuk semua 12 kombinasi jalur × level.

1. **Tier.** Setiap materi dan video diberi tier oleh tim FYP:
   - 1 = pengenalan/orientasi
   - 2 = skill inti
   - 3 = lanjutan, portofolio, atau karier
2. **Urutan tier per level:**

   | Level | Urutan tier |
   |---|---|
   | Masih nol | 1 → 2 → 3 |
   | Pernah coba dikit | 2 → 1 → 3 (inti dulu, lalu penyegaran, lanjutan terakhir) |
   | Udah lumayan | 3 → 2 → 1 |

   Urutan asli di dalam satu tier dipertahankan.
3. **Kuis.** Kuis materi *n* ditaruh tepat setelah materi *n* atau materi kanonik *n+1*, mana yang tampil belakangan. Kuis materi terakhir menutup Feed.
4. **Video.** Video disebar merata di antara materi dan kuis. Video pertama muncul tepat setelah kartu pertama, dan tidak pernah ada dua video berurutan.
5. **Tidak ada yang disembunyikan atau diduplikasi.** Semua 26 kartu selalu ada.

Contoh Data Analyst, level *Pernah coba dikit* (video tidak ditampilkan):
```
SQL JOIN → Storytelling → Visualisasi → Kuis SQL JOIN → Tableau → Kuis Storytelling
→ Data Pipeline → Kuis Visualisasi → A/B Testing → Kuis Data Pipeline → Pandas
→ Kuis A/B → Kuis Pandas → Kuis Tableau
```

Level juga dipakai untuk panduan Quest (`lib/quest-level.ts`), sedangkan tujuan dipakai untuk filter awal Job Portal (`lib/job-search.ts`). Klasifikasi tier yang masih perlu dicek ahli tercatat di `TIER_REVIEW`.

---

## 9. Aturan gamifikasi

| Aturan | Nilai | Sumber |
|---|---|---|
| XP tugas Quest | Sesuai `xpReward` setiap tugas (40–150) | `lib/content.ts` |
| XP kuis Feed | +20 per kuis yang dijawab benar | `QUIZ_XP`, `lib/lessons.ts` |
| Level | Level 1 di 0 XP, +1 level setiap **250 XP** | `XP_PER_LEVEL` |
| Badge | Terbuka setelah menyelesaikan 1, 2, 4, 6, dan 7 hari Quest | `BADGE_DAY_THRESHOLDS` |
| Total XP di Profile | XP Quest + XP kuis | `useQuestProgress` |
| XP di header Quest | XP Quest saja (misalnya 50/1180) | `quest.tsx` |

Semua angka dihitung dari data yang benar-benar dikerjakan (`computeXP(completedTasks)`), tidak ada yang ditanam. Field lama `totalXP` dan `currentStreak` tidak dipakai lagi di UI.

---

## 10. Arsitektur teknis

### 10.1 Stack

| Lapisan | Teknologi |
|---|---|
| Framework | Next.js 16.2 (App Router, Turbopack), React 19 (bawaan Next) |
| Bahasa | TypeScript 5.7 (type-check aktif saat build) |
| UI | Tailwind CSS v4, komponen shadcn/ui (Radix), ikon lucide-react |
| Auth & DB | Supabase: Auth, Postgres, Row Level Security (`@supabase/ssr` 0.12, `@supabase/supabase-js` 2.121) |
| Hosting | Vercel. Deploy otomatis dari branch `main` di GitHub `diposr/For-Your-Profession`. |
| Analitik | `@vercel/analytics` |
| Runtime | Node.js ≥ 22 (`engines`) |
| Tes | `node:test` bawaan Node dengan loader TypeScript sendiri, tanpa dependency tambahan |

### 10.2 Tiga mode berjalan

| Mode | Kapan aktif | Login | Data disimpan di |
|---|---|---|---|
| **Cloud** | Env Supabase terisi dan bukan `?demo=1` | Wajib | Supabase. Level dan tujuan di `user_metadata`. |
| **Lokal** | Env Supabase kosong | Tidak ada | `localStorage` |
| **Demo** | URL berisi `?demo=1` | Tidak ada | Memori saja, tidak disimpan |

Komponen root `app/(app)/page.tsx` memilih mode lalu mengatur urutan: loader → Auth → Onboarding → Dashboard (Feed / Quest / Profile).

### 10.3 Peta penyimpanan data

| Data | Cloud | Lokal / Demo |
|---|---|---|
| Nama, headline, bio, jalur, slug, status publik | Tabel `profiles` | Jalur di localStorage (lokal) |
| Level & tujuan | `auth.users.user_metadata` (`fyp_level`, `fyp_goal`) | `fyp-learner-prefs:local` (lokal) / memori (demo) |
| Tugas Quest yang selesai | Tabel `task_completions` (optimistic update dengan rollback) | `fyp-quest-progress` |
| Karya Capstone | Tabel `submissions` | Tidak tersedia |
| Draf Capstone | localStorage per jalur | — |
| Jawaban kuis Feed | localStorage per akun (`fyp-quiz-answers:<id>`) | localStorage (`…:local`) |
| Flag "Nanti saja" | localStorage per akun | localStorage |

### 10.4 Skema database (`supabase/migrations/20261225000000_portfolio_mvp.sql`)

- **`profiles`**: satu baris per user. Kolomnya `display_name` (1–60), `headline` (≤140), `bio` (≤600), `career_track` (4 jalur), `slug` (unik, pola + kata terlarang), dan `is_public`. Constraint: profil hanya bisa publik kalau sudah punya slug. Dibuat otomatis oleh trigger `on_auth_user_created`.
- **`task_completions`**: `(user_id, task_id)` sebagai primary key. Format `task_id` divalidasi (`^[a-z]+-d[0-9]+-t[0-9]+$`). Tidak pernah publik.
- **`submissions`**: karya Capstone, unik per `(user_id, task_id)`. Kolom `evidence_url` wajib `https://` (≤500 karakter), `skills` maksimal 10, dan ada `is_public` per karya.
- **RLS**: pemilik hanya bisa membaca dan menulis datanya sendiri. Anonim hanya bisa membaca profil publik dan karya publik dari profil publik. Hak tabel di-`revoke` lalu di-`grant` seperlunya.

Konten Quest (jalur, hari, tugas) tetap statis di kode. Database hanya merujuknya lewat ID string yang stabil.

### 10.5 Server actions (`app/actions/`)

| Action | Fungsi |
|---|---|
| `updateCareerTrack` | Simpan jalur karier ke `profiles` |
| `getMyPortfolioProfile` / `updatePortfolioIdentity` | Baca dan ubah nama, headline, dan bio |
| `publishPortfolio` | Atur slug dan status publik |
| `submitCapstone` / `getMySubmission` / `listMySubmissions` | Kirim, baca, dan daftar karya |
| `setSubmissionVisibility` | Tampilkan atau sembunyikan karya di portofolio publik |

### 10.6 Struktur repo

```
app/
  (app)/page.tsx         root app: mode, alur, tab
  (app)/loading.tsx      loader
  p/[slug]/page.tsx      portofolio publik (SSR)
  actions/               server actions (profile, submissions)
  layout.tsx             metadata, preload loader, splash, analytics
  error.tsx, not-found.tsx, manifest.ts
components/
  screens/               auth, onboarding, feed, quest, profile, portfolio, job-portal, learner-settings
  lesson-player, feed-video, quiz-options, capstone-sheet, portfolio-share,
  learner-options, bottom-nav, logo-loader, brand-logo, landing-splash(-controller)
  ui/                    komponen shadcn/ui
hooks/                   use-auth, use-app-state, use-demo-mode, use-learner-prefs, use-quest-progress, …
lib/
  content.ts             konten Feed, Quest, badge, Capstone, XP/level
  lessons*.ts            micro-lesson + kuis per jalur
  videos.ts              katalog video kreator + URL embed
  feed-order.ts          tier dan susunan Feed
  learner.ts             level/tujuan, alias, validasi
  learner-persistence.ts simpan/baca level & tujuan + klasifikasi error
  onboarding.ts, quest-level.ts, job-search.ts, slug.ts, drafts.ts
  supabase/              client, server, public, proxy, config
supabase/migrations/     skema + RLS
scripts/                 run-tests, seed-demo, generate-og-image
tests/                   138 unit test (node:test)
docs/                    PROJECT-BRIEF, QA-REPORT, ONBOARDING-REPORT, DEMO-CHECKLIST
proxy.ts                 middleware penyegar sesi Supabase
```

---

## 11. Data, privasi, dan keamanan

- **Privat secara default.** `profiles.is_public` dan `submissions.is_public` bernilai `false` sampai pengguna mengubahnya.
- **Tabel publik tidak menyimpan data sensitif.** Email hanya ada di `auth.users`, tidak pernah di `profiles`.
- **Dua lapis perlindungan di halaman publik:** RLS di database, ditambah filter dan daftar kolom eksplisit di query.
- **Link bukti dibatasi `https://`**, sehingga `javascript:`, `data:`, dan `http` polos ditolak di level database.
- **Kunci:** browser hanya memakai *publishable/anon key*. Service-role key tidak boleh diberi prefix `NEXT_PUBLIC_`. `.env.local` (berisi kunci dan password akun demo) tidak boleh di-commit.
- **Level dan tujuan** dikirim hanya sebagai `{ fyp_level, fyp_goal }`, dan Supabase menggabungkannya ke metadata yang sudah ada. Field lain seperti `display_name` tidak tertimpa. Ini sudah diuji dengan klien auth-js asli, tapi belum diverifikasi di akun live.
- **Pesan error yang bisa ditindaklanjuti:** "Gagal menyimpan. Cek koneksi kamu.", "Sesi berakhir. Silakan masuk lagi.", "Gagal menyimpan. Coba lagi."
- **Halaman publik `noindex`**, jadi tidak diindeks mesin pencari.

---

## 12. Kualitas & testing

| Cek | Status (25 Des 2026) |
|---|---|
| Unit test | **138/138 lolos** di Node 20 dan Node 22 |
| TypeScript (`tsc --noEmit`) | Lolos. Type-check juga aktif saat build. |
| Production build | Lolos |
| Regresi browser (5 skenario: user baru, ganti preferensi, user lama, demo, fitur lama) | Lolos di build lokal, ukuran 375×667 |
| Smoke test produksi (demo mode) | Lolos. Urutan Feed baru terverifikasi di produksi. |
| ESLint | Belum terpasang. Butuh keputusan config (25 error dengan config standar Next). |
| Supabase live (akun tes) | **Belum dilakukan.** Checklist ada di QA-REPORT §G1. |
| iPhone / Safari asli | Belum dilakukan |

Cakupan test:
- urutan Feed untuk 4 jalur × 3 level (termasuk layout acuan materi + kuis)
- posisi kuis
- penyebaran video
- alias dan validasi level/tujuan
- parameter demo
- penyimpanan akun (fake auth dan klien `@supabase/auth-js` asli dengan fetch palsu)
- klasifikasi error
- localStorage ber-scope
- langkah onboarding
- markup SSR onboarding
- panduan Quest
- URL Job Portal

Laporan detail:
- [QA-REPORT.md](QA-REPORT.md): QA final, risiko, dan checklist manual
- [ONBOARDING-REPORT.md](ONBOARDING-REPORT.md): implementasi onboarding dan personalisasi

---

## 13. Status, batasan, dan roadmap

### Sudah jalan
Auth, onboarding personal, Feed 26 kartu per jalur (materi, kuis, video), Quest 7 hari dengan sinkronisasi cloud, Capstone, Skill Portfolio, portofolio publik, Job Portal, demo mode, loader animasi, dan PWA meta.

### Batasan yang diketahui
1. XP kuis Feed belum tersinkron ke server (masih localStorage per perangkat). Butuh tabel atau migrasi baru.
2. Karya Capstone **dikirim sendiri dan tidak dinilai.** FYP mencatat tanggal, tapi tidak memverifikasi isinya. Ini dinyatakan di halaman publik.
3. Onboarding mode cloud menyimpan jalur dan level/tujuan dalam dua langkah. Kalau langkah kedua gagal, jalur sudah tersimpan, tapi kondisi ini bisa dipulihkan.
4. Flag "Nanti saja" berlaku per perangkat.
5. Filter level Job Portal hanya berlaku di LinkedIn.
6. Klasifikasi tier konten belum divalidasi dengan learner atau ahli (`TIER_REVIEW`).
7. Menu yang masih berlabel "Segera hadir": Become a Creator, Bookmarks, Riwayat Belajar, Pengaturan.
8. ESLint belum ada. Node 22 belum terpasang di mesin pengembangan utama.

### Arah pengembangan (ide, belum dibangun)
- **Become a Creator:** kreator dan praktisi mengunggah micro-lesson sendiri.
- **Verifikasi atau review karya** oleh mentor atau komunitas, supaya portofolio lebih kredibel di mata recruiter.
- **Sinkronisasi XP kuis, streak harian, bookmark, dan riwayat belajar.**
- **Jalur karier tambahan** dan Quest lanjutan setelah 7 hari pertama.
- **Kemitraan dengan perusahaan, kampus, atau platform lowongan** untuk lowongan yang lebih tertarget.
- **Validasi tier konten** lewat data perilaku (skip, selesai, jawaban kuis).

---

## 14. Menjalankan project

Prasyarat: Node.js 22+ dan npm 10.

```powershell
npm install
```

```powershell
npm run dev
```

Tanpa `.env.local`, app berjalan di **mode lokal** (tanpa login, data di localStorage). Untuk mode cloud, salin `.env.example` ke `.env.local`, lalu isi:

| Variabel | Isi |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (`sb_publishable_…`) atau anon key lama |
| `DEMO_EMAIL`, `DEMO_PASSWORD` | Hanya untuk `npm run seed:demo` |

Perintah lain:

```powershell
npm run test
```

```powershell
npm run build
```

```powershell
npm run seed:demo
```

`seed:demo` menyiapkan akun demo:
- profil dipublikasikan di `/p/rina-pratama`
- Hari 1–6 selesai
- Capstone Hari 7 belum dikirim, siap dikirim live

Tambahkan `-- --with-capstone` untuk akun cadangan dengan Capstone yang sudah publik.

Setup Supabase: jalankan migration di `supabase/migrations/`, lalu matikan *Confirm email* di Authentication → Email supaya demo daftar langsung jalan. Deploy: push ke `main`, dan Vercel otomatis build serta deploy.

---

## 15. Demo untuk kompetisi

| Kebutuhan | Link / cara |
|---|---|
| Demo live 25 detik (Quest → Capstone → Portfolio → link publik) | Ikuti [DEMO-CHECKLIST.md](DEMO-CHECKLIST.md). Jalankan `npm run seed:demo` sebelum setiap gladi. |
| Tur otomatis untuk juri | `https://for-your-profession.vercel.app/?demo=1&track=data-analyst&level=dikit&goal=pindah-karier` |
| Jalur lain | Ganti `track=` dengan `ui-ux-designer`, `digital-marketing`, atau `product-manager` |
| Portofolio publik demo | `/p/rina-pratama` (setelah seed) |
| Cadangan kalau jaringan atau Supabase bermasalah | Link akun cadangan yang sudah publik (dalam bentuk QR di slide), hotspot ponsel, dan rekaman layar 25 detik |

**Framing jujur untuk sesi tanya-jawab:**
- Karya dikirim sendiri oleh pengguna dan belum dinilai.
- XP dihitung dari tugas yang benar-benar selesai.
- Portofolio privat secara default, dan halaman publik `noindex`.
- Video milik kreator diputar lewat embed resmi.

---

## 16. Riwayat pengembangan

| Tanggal | Tonggak |
|---|---|
| 20 Mar 2026 | Push pertama |
| 3 Jun 2026 | Konten per jalur, progres Quest, swipe ala TikTok di Feed, splash, OG image, halaman error/404, demo mode `?demo=1` |
| 25 Des 2026 | Skill Portfolio berbasis Supabase (Quest → Capstone → link publik), tooling demo, perbaikan UX mobile dan logo baru, perbaikan iPhone/Safari |
| 25 Des 2026 | Micro-lesson yang bisa diputar (4 jalur), kartu Kuis terpisah, video kreator via embed resmi, Feed campuran dengan autoplay dan tap-to-pause |
| 25 Des 2026 | Quest berbahasa Indonesia dan terhubung ke Feed, Job Portal, 12 video per jalur, bottom nav ramping |
| 25 Des 2026 | Onboarding level & tujuan, personalisasi Feed/Quest/Job Portal, loader logo animasi |
| 25 Des 2026 | QA final: posisi kuis diperbaiki, error sesi diperjelas, laporan QA (`3c532bd`) |

Total 25 commit di `main`.

---

## 17. Glosarium

| Istilah | Arti |
|---|---|
| **Feed** | Tab utama berisi kartu full-screen yang di-scroll vertikal |
| **Materi / micro-lesson** | Pelajaran singkat buatan FYP berbentuk slide yang maju otomatis |
| **Kuis** | Satu pertanyaan pilihan ganda per materi, di kartu Feed terpisah |
| **Video kreator** | Video pendek milik kreator lain yang diputar lewat embed resmi |
| **Quest** | Program 7 hari per jalur berisi tugas harian |
| **Capstone** | Proyek akhir di Hari 7 yang menjadi entri portofolio |
| **Skill Portfolio** | Kumpulan karya Capstone milik pengguna |
| **Slug** | Bagian unik URL portofolio publik, misalnya `rina-pratama` di `/p/rina-pratama` |
| **Tier** | Tingkat kesulitan konten (1 pengenalan, 2 inti, 3 lanjutan/karier) |
| **Level** | Pengalaman pengguna (Masih nol / Pernah coba dikit / Udah lumayan). Berbeda dengan *level XP* (naik setiap 250 XP). |
| **Tujuan** | Mulai karier / Pindah karier / Mengembangkan karier |
| **Mode cloud / lokal / demo** | Cara app menyimpan data (§10.2) |
| **RLS** | Row Level Security: aturan di Postgres yang menentukan siapa boleh membaca atau menulis baris mana |
