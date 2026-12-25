# Laporan Implementasi: Onboarding & Pengalaman Belajar Personal

Tanggal: 25 Des 2026 · Status: **belum di-commit** (sesuai instruksi)

---

## A. Audit (kondisi sebelum perubahan)

| Area | Temuan |
|---|---|
| Tujuan (goal) | ID lama `kerja-pertama` / `upskill` / label "Dapat kerja pertama". ID ini **sudah tersimpan** di `user_metadata` akun production dari deploy sebelumnya, jadi butuh alias, bukan migrasi. |
| Data parsial | `parseLearnerPrefs` mewajibkan level **dan** goal valid. Akun dengan satu nilai valid akan ditanya ulang dua-duanya. |
| Urutan Feed | `dikit` = 2→3→1 (spec minta 2→1→3). Posisi kuis bergantung pada indeks array, tanpa relasi eksplisit. |
| A11y onboarding | Kartu karier memakai `<button aria-pressed>`, opsi level/goal memakai `<button role="radio">`. Belum ada radio native, navigasi panah, maupun focus ring. |
| Persistensi lokal | Key `fyp-learner-prefs` belum di-scope. Belum ada opsi skip. Simpan ke localStorage dianggap selalu berhasil. |
| Toast | Muncul di tengah layar selama 3,5 dtk, juga **saat demo dibuka** (= saat reload). |
| Profil (demo) | Level & Tujuan hanya bisa dibaca di mode demo. |
| Job Portal | Pilihan tunggal Entry/Magang, tanpa opsi multi-pilih. |
| Quest | Belum menyesuaikan level. |
| Tooling | Belum ada test runner atau file test. `npm run lint` memanggil `eslint`, padahal eslint **belum terpasang**. Node lokal v20.20.2, sedangkan `engines` minta ≥22. |

## B. Ringkasan implementasi

**Modul baru (pure, tanpa React, bisa dites):**
- `lib/feed-order.ts`: tabel tier, `TIER_ORDER`, `orderByLevel`, `buildFeedSequence` (anchor kuis eksplisit dan interleave video), `personalizeFeed`, `TIER_REVIEW`.
- `lib/learner-persistence.ts`: `saveAccountPrefs` (Supabase), klasifikasi error, helper localStorage ber-scope, flag skip.
- `lib/onboarding.ts`: `onboardingSteps` (hanya langkah yang belum terjawab).
- `lib/quest-level.ts`: panduan per level dan `recommendQuestTask`.
- `lib/job-search.ts`: mapping goal → level lowongan dan URL per platform.

**File yang diubah:**
- `lib/learner.ts`: ID goal baru (`mulai-karier`, `pindah-karier`, `kembang-karier`), alias (`kerja-pertama`, `upskill`, `naik-level`), tipe `PartialLearnerPrefs`, `missingPrefs`, `levelChangeNotice`. Validasi pakai own-property (bug `parseGoal("toString")` ketemu lewat test).
- `components/learner-options.tsx`: radio native (`sr-only` + kartu bergaya). Panah dan Space berfungsi, focus ring kuning, status terpilih ditandai border + ikon centang (tidak hanya warna). `name`/`id` unik per instance, karena layar dirender dua kali (frame desktop + mobile).
- `components/screens/onboarding.tsx`: copy baru, kartu karier 2×2 pakai radio native tanpa default. Langkah dikunci saat mount. Tombol Kembali tetap menyimpan jawaban. "Mulai Belajar" punya spinner, `aria-busy`, dan guard dobel-submit. Error memakai `role="alert"`. "Nanti saja" hanya untuk akun lama. Fokus pindah ke judul pertanyaan setiap ganti langkah.
- `hooks/use-learner-prefs.ts`: mode `cloud` / `local` / `off` (demo). Data bisa parsial. Ada salinan optimistis sampai sesi Supabase menyusul. Skip dan resume disimpan per scope.
- `hooks/use-demo-mode.ts`: `demoPrefsFromParams` (alias, default `nol` + `mulai-karier`) dan `setLearnerPrefs` yang hanya tersimpan di memori.
- `app/(app)/page.tsx`: hanya bertanya yang hilang, menghormati skip. Toast hanya muncul kalau level berubah dan sudah tersimpan (2,8 dtk di Feed). Toast saat demo dibuka dihapus. UI baru berpindah setelah simpan sukses.
- `components/screens/feed.tsx`: memakai `personalizeFeed`. Toast di bawah, `pointer-events: none`, dan live region `role="status"` tetap ter-mount.
- `components/screens/quest.tsx`: kartu "Mode terpandu/terapan/mandiri" + tugas yang disarankan + tips di tugas Praktik.
- `components/screens/job-portal.tsx`: checkbox native multi-pilih (Magang / Entry level / Berpengalaman) dan teks jujur soal filter.
- `components/screens/profile.tsx` + `learner-settings.tsx`: menampilkan kedua nilai. Simpan nonaktif kalau tidak ada perubahan. Di demo, perubahan berlaku tanpa disimpan. Ada pengingat "Lengkapi" setelah "Nanti saja". Job Portal di-remount saat goal berubah.
- `package.json`: script `test` (tanpa dependency baru). Ditambah `tests/` dan `scripts/run-tests.mjs`.

**Tidak diubah:** skema DB, tabel `profiles` (jalur karier tetap di sana), sistem Quest, dan konten.

## C. Algoritma Feed

1. Pelajaran dan video **diurutkan terpisah** menurut tier: `nol` 1→2→3, `dikit` **2→1→3**, `lumayan` 3→2→1. Urutan asli di dalam satu tier dipertahankan (stabil). Tanpa level, urutan default tidak berubah.
2. **Kuis**: kuis pelajaran *n* di-anchor ke pelajaran *n+1* (`afterLessonId`), sedangkan kuis terakhir ditaruh di akhir (`afterLessonId: null`). Polanya: M1 M2 Q1 M3 Q2 … M7 Q6 Q7.
3. **Video**: setelah kartu dasar ke-*i*, jumlah video = ⌈(i+1)·V/B⌉. Hasilnya: video pertama muncul tepat setelah pelajaran pertama, tidak pernah ada dua video berurutan, dan jarak antar-video selisihnya paling banyak 1.
4. Tidak ada konten yang disembunyikan, diduplikasi, atau dibuang (dicek otomatis untuk 4 jalur × 3 level).

Contoh Data Analyst (M = materi, Q = kuis, V = video, T = tier):
```
nol:     M:da-2(T1) V:da-v1 M:da-7(T1) V:da-v2 Q:da-2 V:da-v4 M:da-1(T2) V:da-v5 Q:da-7 …
dikit:   M:da-1(T2) V:da-v6 M:da-6(T2) V:da-v8 Q:da-1 V:da-v9 M:da-2(T1) V:da-v10 Q:da-6 …
lumayan: M:da-3(T3) V:da-v11 M:da-4(T3) V:da-v3 Q:da-3 V:da-v6 M:da-5(T3) V:da-v8 Q:da-4 …
```
Urutan pelajaran lengkap untuk 12 kombinasi ada di `tests/feed-order.test.ts` (`EXPECTED_LESSONS`).

## D. Quest & Job Portal

**Quest** tetap satu Quest 7 hari (task, XP, dan completion tidak berubah). Level hanya menambahkan dua hal:
- Panduan: `nol` = **Mode terpandu**, `dikit` = **Mode terapan** (skenario nyata), `lumayan` = **Mode mandiri**. Ada juga tips per level di tugas Praktik.
- Saran tugas: tugas Tonton/Baca pertama yang belum selesai dan link Feed-nya ada di tier awal level. Kalau tier itu habis, lanjut ke tier berikutnya (label "Berikutnya"). Tanpa level, tidak ada saran.

| Jalur | nol | dikit | lumayan |
|---|---|---|---|
| DA | Hari 1 · video Minggu Pertama | Hari 2 · SQL JOIN | Hari 3 · Data Pipeline |
| UX | Hari 3 · Auto Layout | Hari 1 · Studi kasus Checkout | Hari 5 · Design System |
| DM | Hari 3 · Hook Copywriting | Hari 1 · SEO | Hari 5 · GA4 |
| PM | Hari 1 · Product Discovery | Hari 2 · Story Mapping | Hari 6 · Bilang "Tidak" |

**Job Portal**: pilihan awal mengikuti goal dan bisa diubah. Teksnya "Pilihan awal untuk tujuan …", tanpa klaim rekomendasi personal.

| Goal | Pilihan awal | LinkedIn `f_E` | Glints / JobStreet / Kalibrr |
|---|---|---|---|
| Mulai karier | Magang + Entry level | `1,2` | kata kunci posisi saja (netral) |
| Pindah karier | Entry level | `2` | netral |
| Mengembangkan karier | Berpengalaman | `3,4` | netral (filternya tidak didukung) |
| (belum diatur) | tidak ada | tanpa filter | netral |

Kalau hanya Magang yang dipilih, situs selain LinkedIn mencari "‹posisi› intern" (sama seperti perilaku lama).

## E. Hasil testing (otomatis dan manual dipisah)

**Otomatis**
| Cek | Hasil |
|---|---|
| `npm run test` (node:test + loader TS) | **116 lulus, 0 gagal** |
| Mutation check: urutan `dikit` dikembalikan ke 2→3→1 | 9 test gagal (test benar-benar menangkap regresi), lalu dipulihkan |
| `npx tsc --noEmit` | lulus (exit 0) |
| `npx next build` (env asli) | lulus |
| `npm run lint` | **GAGAL**: `eslint` tidak terpasang (sudah begitu sebelum perubahan ini, tidak saya tambahkan) |

Cakupan test: urutan Feed untuk 4 jalur × 3 level, anchor kuis, interleave video, determinisme, kasus pinggir, alias dan validasi, parameter demo, persistensi akun (fake auth yang me-merge metadata), klasifikasi error, localStorage ber-scope dan legacy key, skip, langkah onboarding, markup SSR (radio native, tanpa default, copy, 1/1 untuk data parsial), layar Level & Tujuan, Quest per level, dan URL Job Portal.

Belum ada test interaksi berbasis DOM (tidak ada jsdom/RTL dan saya tidak menambah dependency). Interaksi dicek manual:

**Manual di browser (build mode lokal tanpa Supabase + mode demo, viewport 375×667)**
- User baru: kartu karier tanpa default. Tab → Space → panah memindahkan pilihan dan focus ring terlihat. Kembali tetap menyimpan jawaban. Tidak ada yang tersimpan sebelum "Mulai Belajar". Toast muncul di bawah tanpa mencuri fokus, lalu hilang. Reload tidak memunculkan toast.
- Feed `dikit` mulai dari SQL JOIN, `lumayan` mulai dari Data Pipeline.
- Quest "Mode terapan" + saran Hari 2. "Buka di Feed" membuka kartu yang benar.
- Profil menampilkan dua nilai. Ganti goal saja tidak memunculkan toast. Ganti level memunculkan toast dan Feed berubah urutan.
- Job Portal: Pindah karier = Entry level, `f_E=2`. Toggle Magang menghasilkan `f_E=1%2C2`.
- Akun lama tanpa preferensi: 2 langkah + "Nanti saja". Skip tidak menulis preferensi, bertahan setelah reload, dan memunculkan pengingat di Profil. "Lengkapi" membuka langkah yang hilang.
- Data parsial (level ada, goal tidak valid): hanya langkah goal (1/1), tanpa toast.
- Key lama `fyp-learner-prefs` dengan `kerja-pertama` terbaca sebagai "Mulai karier", tanpa onboarding.
- Demo `?level=dikit&goal=naik-level`: tidak ada toast saat dibuka, Quest "Mode terapan", goal "Mengembangkan karier". Edit di Profil memunculkan toast 2,8 dtk dan Feed berubah, sementara **localStorage tidak berubah**.
- Nama radio unik antar dua salinan layar dan tidak ada id ganda.

**Tidak diuji (jangan dianggap lulus):**
- Simpan ke **Supabase dengan akun asli** (updateUser, sesi kedaluwarsa, error jaringan sungguhan). Ini hanya dites dengan fake.
- HP asli, screen reader asli (yang dicek baru semantik DOM-nya), dan tampilan frame desktop secara visual.

## F. Sisa isu & klasifikasi yang perlu direview

**Klasifikasi tier (belum divalidasi dengan learner atau ahli; ada di `TIER_REVIEW`):**
| ID | Konten | Keputusan |
|---|---|---|
| da-7 | Dashboard Tableau Pertamamu | Tetap T1 (walkthrough pemula), tapi bisa juga T2 karena praktik tool |
| dm-1 | Dasar Google Ads | **Dipindah T1→T2**: isinya match type, Quality Score, Ad Rank |
| dm-v10 | 3 Kesalahan Pemula dalam Beriklan Meta Ads | **Dipindah T3→T2** (dinilai dari judul saja) |
| dm-v3 | Jangan Mulai dari Iklan! Pahami Ini Dulu | Tetap T3, tapi judulnya terdengar seperti orientasi (T1?). Dinilai dari judul saja |
| da-v11 | 5 Project DA untuk Portfolio dari Nol | Tetap T3 (portfolio), walau judulnya "dari Nol" |

**Risiko / batasan:**
1. Untuk user baru di mode akun, jalur karier (`profiles`) disimpan **sebelum** level/goal (`user_metadata`). Kalau langkah kedua gagal, jalur sudah tersimpan. UI tidak lanjut dan retry aman (idempoten). Setelah reload, user diperlakukan sebagai akun lama yang tinggal menjawab level/goal.
2. Flag "Nanti saja" disimpan per perangkat (localStorage ber-scope user id), tidak ikut sinkron ke perangkat lain.
3. Asumsi "Supabase me-merge `data`" sesuai perilaku GoTrue. Di kode hanya dua key yang dikirim, tapi ini belum diverifikasi dengan akun live.
4. "Berpengalaman" hanya berfungsi sebagai filter di LinkedIn. Situs lain tetap netral (ditulis jelas di UI).
5. Saran Quest bergantung pada tier di atas, jadi kualitasnya mengikuti kualitas klasifikasi.
6. ESLint belum terpasang. Node lokal v20 (Supabase memberi peringatan deprecation).

## G. Langkah testing manual (8 skenario)

1. **User baru (lokal)**: buka app dengan localStorage kosong. Pilih karier pakai keyboard (Tab, Space, panah), lalu Lanjut, Kembali (jawaban tetap ada), Lanjut, pilih goal, Mulai Belajar. Harapan: Feed mulai dari tier level, toast di bawah sekitar 3 dtk, dan reload tidak memunculkan toast.
2. **User baru (akun Supabase asli)**: daftar, lalu jalankan onboarding. Cek `user_metadata` berisi `fyp_level`/`fyp_goal` dan `display_name` tetap ada. Logout lalu login lagi: tidak ada onboarding ulang.
3. **Akun lama tanpa level/goal**: muncul 2 langkah (1/2, 2/2) + catatan "Baru: …". Jawaban tetap ada saat Kembali.
4. **Akun lama parsial** (hanya level): hanya langkah goal (1/1). Setelah simpan, tidak ada toast.
5. **Nanti saja**: Feed memakai urutan default dan Quest tanpa panduan. Reload tidak memunculkan onboarding. Profil menampilkan pengingat dan badge "Belum diatur". "Lengkapi" hanya membuka langkah yang hilang.
6. **Edit di Profil**: ganti goal saja (tidak ada toast, Job Portal berubah pilihan awal), lalu ganti level (toast + Feed dan Quest berubah). Jalur karier tidak berubah. Simpan nonaktif selama tidak ada perubahan.
7. **Demo**: `?demo=1&track=digital-marketing&level=dikit&goal=naik-level`. Tidak ada toast saat dibuka. Edit level di Profil: berubah di sesi ini saja, localStorage tidak berubah, dan reload kembali ke nilai dari URL. Link lama `goal=kerja-pertama` / `upskill` tetap jalan.
8. **Error**: matikan jaringan (DevTools Offline), lalu simpan. Harapan: "Gagal menyimpan. Cek koneksi kamu." Hapus cookie sesi Supabase lewat DevTools (Application → Cookies) tanpa reload, lalu simpan. Harapan: "Sesi berakhir. Silakan masuk lagi." Dalam kedua kasus UI tidak berpindah dan tombol tidak bisa dobel-submit.
