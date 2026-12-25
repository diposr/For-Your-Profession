# FYP — Laporan Final QA & Stabilisasi Prototipe

Tanggal: 25 Des 2026. Basis: `main` @ `0202c0e` (sama dengan `origin/main`). Semua perbaikan di bawah **belum di-commit**.

## A. Ringkasan QA

Logika urutan Feed sekarang benar untuk 4 jalur × 3 level. Perjalanan utama (onboarding, ganti preferensi, pengguna lama, mode demo, fitur lama) lolos di browser (mode lokal). TypeScript, 138 tes otomatis, dan production build lolos di **Node 22.24.0**.

Yang belum terverifikasi:
- Penyimpanan ke Supabase dengan akun sungguhan (belum ada staging atau akun tes).
- ESLint belum terpasang dan butuh keputusan config.
- Produksi masih menjalankan kode sebelum perbaikan QA ini.

**Status: READY WITH DOCUMENTED LIMITATIONS** (lihat F).

## B. Masalah yang Ditemukan

| # | Severity | Komponen | Masalah | Akar masalah |
|---|---|---|---|---|
| 1 | **P0 / sedang** | `lib/feed-order.ts` (`buildFeedSequence`) | Setelah Feed diurutkan per level, kuis *n* bisa muncul **sebelum materi kanonik n+1**. Contoh: DA nol, Q2 sebelum M3; DA lumayan, Q5 sebelum M6. Kuis tidak pernah muncul sebelum materinya sendiri. | Patokan kuis adalah materi *berikutnya di urutan tampil*, bukan materi n+1 kanonik. |
| 2 | Sedang | `lib/learner-persistence.ts` (`classifySaveError`) | Sesi kedaluwarsa yang refresh token-nya sudah hilang menampilkan "Gagal menyimpan. Coba lagi.", bukan "Sesi berakhir. Silakan masuk lagi." | auth-js 2.121.0 mengembalikan `AuthApiError` 400 dengan kode `refresh_token_not_found`, dan kode itu belum dikenali. Terbukti lewat tes dengan klien auth-js asli. |
| 3 | Rendah | `components/lesson-player.tsx` | Slide akhir materi berbunyi "Kuis materi ini muncul di Feed setelah satu konten lagi". Itu tidak selalu benar setelah Feed diurutkan ulang (kadang langsung, kadang setelah 2 materi). | Copy lama mengasumsikan jarak tetap. |
| 4 | Rendah (tooling) | Lingkungan lokal | Node lokal 20.20.2, padahal `engines` meminta ≥22. Tidak ada version manager. | Node 22 belum terpasang. |
| 5 | Rendah (tooling) | `package.json` (`lint`) | `npm run lint` gagal karena `eslint` tidak terpasang dan tidak ada file config. | Script sisa template. Butuh keputusan config (lihat D). |
| 6 | Rendah (sudah ada sebelumnya) | `app/(app)/page.tsx` (`completeOnboarding`, mode cloud) | Jalur karier disimpan duluan (server action), lalu level dan tujuan. Kalau langkah kedua gagal, jalur sudah tersimpan. | Dua penyimpanan terpisah. Masih bisa dipulihkan: setelah reload hanya pertanyaan yang kurang yang ditanyakan. **Tidak diubah.** |
| 7 | Info | `app/layout.tsx` | Preload gambar loader tertulis dua kali di HTML produksi. | React ikut meng-hoist `<link>`. Kalau link manual dihapus, gambar loader justru tidak di-preload sama sekali (sudah dicek), jadi dibiarkan. Gambar tetap diunduh sekali. **Tidak diubah.** |
| 8 | Info (sudah ada sebelumnya) | Quest vs Profile | Header Quest menghitung XP tugas saja (mis. 50/1180), sedangkan Total XP di Profile ikut menghitung XP kuis (70). | Sinkronisasi XP kuis memang belum ada (butuh migrasi). **Tidak diubah.** |

## C. Perbaikan

| File | Perubahan |
|---|---|
| `lib/feed-order.ts` | `buildFeedSequence(lessons, videos, hasQuiz, canonicalLessons = lessons)`. Kuis *n* ditaruh tepat setelah materi *n* atau materi kanonik *n+1*, **mana yang tampil belakangan**. Kuis materi kanonik terakhir (Q7) menutup Feed, tanpa bergantung pada "materi 8". Kuis dengan patokan yang sama tetap urut kanonik. `personalizeFeed` mengirim urutan kanonik. Tanpa level, hasilnya identik dengan sebelumnya (`M1 M2 Q1 … M7 Q6 Q7`). Tier konten **tidak** diubah. |
| `lib/learner-persistence.ts` | `SESSION_ERROR_CODES`: `session_not_found`, `session_expired`, `bad_jwt`, `no_authorization`, `refresh_token_not_found`, `refresh_token_already_used`, `user_not_found`. Ditambah pola pesan `refresh token`. |
| `components/lesson-player.tsx` | Copy diganti jadi "Kuis materi ini muncul nanti di Feed. Jawab benar untuk dapat XP." |
| `components/screens/feed.tsx` | Komentar disesuaikan dengan aturan kuis yang baru (tanpa perubahan logika). |
| `tests/feed-order.test.ts` | Aturan kuis baru diuji untuk 12 kombinasi, ditambah layout acuan materi+kuis untuk 12 kombinasi (DA lumayan dicek manual) dan 2 kasus pinggir. |
| `tests/supabase-auth-client.test.ts` (baru) | 8 tes `saveAccountPrefs` yang memakai **GoTrueClient asli** (`@supabase/auth-js` 2.121.0) dengan `fetch` palsu dan storage di memori. |

Hasil urutan lesson+kuis setelah perbaikan (video tidak ditampilkan):

```
DA  nol      M2 M7 M1 Q1 M6 Q6 M3 Q2 M4 Q3 M5 Q4 Q5 Q7
DA  dikit    M1 M6 M2 Q1 M7 Q6 M3 Q2 M4 Q3 M5 Q4 Q5 Q7
DA  lumayan  M3 M4 Q3 M5 Q4 M1 M6 Q5 M2 Q1 Q2 M7 Q6 Q7
```
Ke-12 kombinasi lengkap ada di `EXPECTED_LAYOUT` (`tests/feed-order.test.ts`).

## D. Hasil Tes

| Area | Jenis | Hasil |
|---|---|---|
| Unit test (semua) | Otomatis, `node:test` | **138/138 lolos** (sebelumnya 116), di Node 20.20.2 dan Node 22.24.0. |
| Urutan Feed (4 jalur × 3 level + tanpa level) | Otomatis | Lolos. Setiap materi, kuis, dan video muncul tepat sekali. Kunci Feed tidak ada yang dobel. Urutan tier dan urutan di dalam tier stabil. Deterministik. Jarak antar-video rata. |
| Posisi kuis | Otomatis | Lolos. Kuis selalu setelah materinya dan setelah materi kanonik n+1, tepat setelah patokannya, dan Q7 selalu terakhir. **Mutation check:** dengan logika lama, 24 tes gagal. |
| Persistensi akun (logika) | Mock (fake auth) | Lolos (tes yang sudah ada). |
| Klien Supabase asli | Mock (auth-js 2.121.0 asli + fetch palsu) | Lolos. Diuji: satu `PUT /user` berisi hanya `fyp_level`/`fyp_goal` dengan token sesi; `session.user` diperbarui dan `USER_UPDATED` dikirim; alias goal lama terbaca; tanpa sesi → "Sesi berakhir" tanpa request; refresh token hilang → "Sesi berakhir" tanpa menulis data; 401 `bad_jwt` → "Sesi berakhir"; jaringan putus → "Cek koneksi" dan data sesi tidak berubah; 500 → pesan umum, tanpa `USER_UPDATED`. Merge metadata di sisi server **disimulasikan**, bukan diuji. |
| TypeScript | `tsc --noEmit` (Node 22) | Lolos. |
| ESLint | — | **Belum ada di project.** Percobaan di folder temp di luar repo (eslint 9.39.5 + `eslint-config-next` 16.2.4, core-web-vitals + typescript): **25 error, 7 warning** di 127 file. Rinciannya: `react-hooks/set-state-in-effect` 17 (pola baca localStorage di `useEffect`), `react-hooks/refs` 3, `react-hooks/purity` 1 (`components/ui/sidebar.tsx`), `@next/next/no-html-link-for-pages` 2 (`app/p/[slug]/page.tsx`), `no-explicit-any` 2, unused vars 6, exhaustive-deps 1. Tidak ada yang berupa crash. Belum dipasang, karena butuh keputusan (lihat G). |
| Production build | `next build` (Node 22) | Lolos (mode Supabase dan mode lokal). |
| Supabase live | Live | **TIDAK DILAKUKAN.** Tidak ada staging atau akun tes khusus, dan data produksi tidak boleh diubah tanpa izin. Checklist ada di G. |
| Regresi browser | Manual lokal (build mode lokal, Node 22, 375×667) | Skenario A–E lolos (rincian di bawah). |
| Smoke test produksi | Browser produksi (`for-your-profession.vercel.app`, 375×667) | Lolos untuk yang bisa diakses: halaman Daftar/Masuk tampil; demo DA dikit menampilkan Feed 26 kartu, Quest "Mode terapan", Profile "Pernah coba dikit · Pindah karier", Job Portal Entry level (`f_E=2`); console tanpa error; tidak ada request gagal; aset loader 200. Produksi menjalankan `0202c0e`, jadi **urutan kuis di produksi masih yang lama**. Onboarding di produksi tidak dicek karena butuh akun. |

**Rincian regresi lokal**

- **A. Pengguna baru** (DA → dikit → pindah-karier)
  - Tidak ada data tersimpan sebelum "Mulai Belajar". Tombol Kembali tetap menyimpan pilihan.
  - Tersimpan `{dikit, pindah-karier}`.
  - Feed mulai dari T2: SQL JOIN, lalu Storytelling, lalu Visualisasi, lalu Q1. Video pertama juga T2.
  - Quest: "Mode terapan", saran Hari 2 · SQL JOIN.
  - Job Portal: Entry level tercentang (`f_E=2`).
  - Profile: "Pernah coba dikit · Tujuan: Pindah karier".
- **B. Ganti preferensi**
  - Level diganti ke lumayan: toast "Feed disusun untuk level: Udah lumayan" baru muncul setelah simpan, terlihat ±2,8 detik.
  - Feed langsung mulai dari T3 (Data Pipeline, A/B, Q3). Quest jadi "Mode mandiri", saran Hari 3 · Data Pipeline.
  - Tujuan saja diganti ke Mulai karier: tidak ada toast. Job Portal jadi Magang + Entry (`f_E=1,2`).
  - Simpan gagal (localStorage dipaksa error): muncul alert "Gagal menyimpan. Coba lagi.", data dan tampilan tidak berubah, tanpa toast.
- **C. Pengguna lama**
  - Hanya 2 pertanyaan (1/2), dengan catatan "Baru: …". Tombol Kembali menyimpan pilihan.
  - "Nanti saja": Feed tetap bisa dibuka dengan urutan default, tidak ada preferensi yang dikarang (hanya flag skip). Setelah reload, onboarding tidak muncul lagi.
  - Profile menampilkan "Belum diatur" dan tombol "Lengkapi". "Lengkapi" membuka lagi langkah yang kurang, dan setelah diisi data tersimpan dan flag skip terhapus.
  - Preferensi parsial: 1/1.
  - Key lama `fyp-learner-prefs` dengan `kerja-pertama` terbaca sebagai "Mulai karier".
- **D. Demo** `?demo=1&track=data-analyst&level=dikit&goal=pindah-karier`
  - Nilai URL menang atas data lokal (lumayan).
  - Edit level di Profile hanya di memori. localStorage identik sebelum dan sesudah.
  - Reload mengembalikan nilai URL. `goal=upskill` terbaca sebagai "Mengembangkan karier".
- **E. Fitur lama**
  - Embed YouTube (`youtube-nocookie`, autoplay muted) termuat dan frame video tampil.
  - Feed 26 kartu bisa di-scroll (snap).
  - Slide materi maju otomatis. Ketuk untuk jeda dan lanjut berfungsi.
  - Kuis: "Benar!" dan +20 XP.
  - Tugas Quest ditandai "Selesai": Hari 1 1/3, +50 XP. Total XP di Profile 70.
  - "Buka di Feed" melompat ke kartu yang tepat.
  - Link Job Portal: `target=_blank` dengan `rel="noopener noreferrer"`. Centang Berpengalaman mengubah `f_E` jadi `1,2,3,4`.
  - Navigasi Profile (Level & Tujuan, Job Portal, kembali) berfungsi.
  - **Login/logout tidak diuji**, karena mode lokal tidak memakai auth dan tidak ada akun tes.
  - Console lokal: hanya 404 `/_vercel/insights/script.js`, dan itu normal di luar Vercel.

**Audit kode Supabase** (tanpa akun live)
1. **Klien:** `createBrowserClient` (`@supabase/ssr` 0.12.7). Singleton yang sama dipakai `useAuth`.
2. **Metadata lain:** yang dikirim hanya `data: { fyp_level, fyp_goal }`. Merge dilakukan server GoTrue, dan perilaku itu belum dicek live.
3. **Sesi kedaluwarsa:** ditangani dan dipetakan ke "Sesi berakhir" (setelah perbaikan #2).
4. **Request gagal:** `save()` mengembalikan error tanpa `setSaved` atau toast.
5. **Sinkronisasi:** nilai yang dikembalikan server dipakai dulu, lalu `USER_UPDATED` memperbarui `useAuth`.
6. **Logout/login:** preferensi dibaca dari `user.user_metadata` (`getUser()` saat load dan sesi saat `SIGNED_IN`). Salinan optimistik dikunci per `user.id`.
7. **Alias lama:** tetap kompatibel.

## E. Risiko yang Tersisa

1. **Supabase live belum diuji:** merge `user_metadata` di server, logout lalu login, reload, dan sesi kedaluwarsa sungguhan.
2. **Perbaikan QA belum di-commit dan belum di-deploy.** Produksi masih memakai posisi kuis lama.
3. **ESLint belum ada.** Kalau dipasang dengan config standar, ada 25 error yang harus diperbaiki atau aturannya diturunkan dulu.
4. **Node 22 belum terpasang di sistem.** Verifikasi memakai Node 22.24.0 portable resmi di `%TEMP%\fyp-node22`.
5. **Belum dites di Safari/iPhone** (loader SVG, autoplay video).
6. Simpan parsial saat onboarding cloud (masalah #6).
7. Tier konten di `TIER_REVIEW` masih perlu dicek ahli.

## F. Rekomendasi

**READY WITH DOCUMENTED LIMITATIONS.**

Logika inti sudah benar dan teruji otomatis. Semua perjalanan utama lolos di browser, dan mode demo (jalur paling aman untuk presentasi) terisolasi dan berjalan di produksi tanpa error. Status ini belum "READY" penuh karena penyimpanan Supabase belum diverifikasi dengan akun sungguhan, dan perbaikan hari ini belum di-deploy. Saran untuk hari-H: pakai link mode demo. Kalau mau demo login sungguhan, jalankan checklist G1 dulu.

## G. Checklist Manual

**G1. Supabase live** (pakai akun tes khusus, mis. `qa+fyp@<domainmu>`, jangan akun asli)
1. Buka produksi atau preview, Daftar dengan nama "QA FYP", lalu konfirmasi email kalau diminta.
2. Onboarding: Data Analyst → Pernah coba dikit → Pindah karier → Mulai Belajar. Feed harus mulai dari SQL JOIN.
3. Supabase Dashboard → Authentication → Users → akun tes → *Raw user meta data*: harus ada `fyp_level: "dikit"`, `fyp_goal: "pindah-karier"`, **dan `display_name` tetap "QA FYP"**.
4. Profile → Keluar → Masuk lagi: onboarding **tidak** muncul, dan Profile menampilkan "Pernah coba dikit · Pindah karier".
5. Profile → Level & Tujuan → ganti ke Udah lumayan + Mengembangkan karier → Simpan. Buka Feed: toast muncul. Reload: nilai tetap.
6. Ulangi langkah 3: metadata ikut berubah, dan `display_name` masih ada.
7. **Jaringan putus:** DevTools → Network → Offline → ganti level → Simpan. Harus muncul "Gagal menyimpan. Cek koneksi kamu.", tanpa toast, dan nilai tidak berubah.
8. **Sesi hilang:** DevTools → Application → Cookies → hapus cookie `sb-…-auth-token` → ganti level → Simpan. Harus muncul "Sesi berakhir. Silakan masuk lagi." atau pindah ke halaman masuk.
9. Hapus akun tes setelah selesai.

**G2. Deploy perbaikan:** review diff, commit (tanpa `.claude/` dan `tsconfig.tsbuildinfo`), lalu push. Setelah Vercel selesai, buka `?demo=1&track=data-analyst&level=dikit` dan cek urutan Feed: SQL JOIN → Storytelling → Visualisasi → kuis SQL JOIN.

**G3. Perangkat:** buka produksi di iPhone (Safari) dan Android (Chrome). Cek animasi loader, onboarding, autoplay video (muted), dan scroll Feed.

**G4. Node:** pasang Node 22 LTS di sistem (installer resmi nodejs.org atau nvm-windows). Setelah itu, folder `%TEMP%\fyp-node22` dan `%TEMP%\fyp-lint` boleh dihapus.

**G5. Keputusan ESLint:**
- (a) Pasang `eslint@9` + `eslint-config-next@16.2.4` dengan `eslint.config.mjs` (core-web-vitals + typescript), lalu perbaiki 25 error atau turunkan aturan React Compiler jadi warning.
- (b) Hapus script `lint` sampai sesudah kompetisi.
