# Laporan Transformasi FYP: Job-Based Personalized Learning & Job Discovery

Tanggal: 26 Desember 2026 · Branch: `feat/job-based-learning` · Beachhead: Junior Data Analyst

Penanda status di dokumen ini:

- **[Terverifikasi]**: dijalankan dan lulus di mesin pengembang (tes otomatis, type-check, build).
- **[Sebagian]**: berfungsi dengan batasan yang disebutkan.
- **[Contoh]**: memakai data contoh atau demo, bukan data nyata.
- **[Butuh kredensial]**: butuh migrasi, env, atau akun eksternal yang belum diterapkan.
- **[Butuh uji nyata]**: perlu diuji dengan pengguna atau di perangkat sungguhan.

---

## A. Transformasi Produk

### 1. Ringkasan eksekutif

FYP berubah dari "feed belajar per jalur karier" menjadi alur **pekerjaan dulu**: pengguna mengetik pekerjaan yang diincar (boleh menempel deskripsi lowongan). FYP lalu menampilkan peta skill posisi itu, menyusun Feed dari skill tersebut, dan menyelipkan lowongan, tips karier, serta satu tantangan kerja mini. Lamar selalu gratis dan diarahkan ke halaman resmi.

Fondasi bisnis juga sudah dipasang:

- struktur akses gratis / Job Ready Pack / akses kampus beserta audit;
- kode undangan kampus;
- 23 event analytics dengan atribusi sumber;
- query metrik.

Pembayaran sengaja **tidak** dibuat. Data lowongan masih **contoh berlabel** karena belum ada sumber lowongan nyata yang sah.

Bukti teknis:

- 271 tes otomatis lulus (sebelumnya 140);
- type-check bersih;
- `next build` produksi sukses.

Verifikasi di browser untuk putaran ini **belum** dilakukan (lihat D.30).

### 2. Struktur produk sebelumnya

- **Onboarding:** pilih 1 dari 4 jalur karier (Data Analyst, UI/UX, Digital Marketing, Product Manager), lalu level dan tujuan.
- **Tab Feed:** materi singkat, kuis, dan video kreator, diurutkan menurut level.
- **Tab Quest:** rencana belajar 7 hari.
- **Tab Profile:** level dan tujuan, portofolio publik (`/p/[slug]`), badge, serta **Job Portal**. Job Portal berupa halaman terpisah berisi link pencarian ke situs lowongan. Ada juga beberapa menu "Segera hadir" (Become a Creator, Bookmarks, Riwayat Belajar, Pengaturan).
- Belum ada target pekerjaan, peta skill, lowongan di dalam Feed, simpan konten, struktur akses berbayar, maupun analytics.

### 3. Struktur produk baru

**Navigasi bawah (3 tab)**

| Tab | Isi |
|---|---|
| **Untukmu** | Layar search skill (sapaan, satu search bar, level opsional yang dilipat, "Lanjutkan", "Lagi tren"; lihat 14b) atau Feed yang sedang dibuka, dengan tombol Kembali di kiri atas (lihat 14c). Feed punya 4 kategori kartu: Belajar, Latihan, Lowongan, Tips Karier. |
| **Progres** | Kartu target; ringkasan materi, kuis, latihan, dan skill; peta skill dengan status per kompetensi; tantangan kerja; Rencana 7 Hari (Quest lama); Job Ready Pack; kode kampus. |
| **Profil** | Nama, level, dan target; Skill Portfolio; satu baris statistik (Total XP, Hari quest, Badge); Skill Badges; lalu dua menu: **Belajar & karier** (Tersimpan, Target pekerjaan, Level & Tujuan, Lowongan) dan **Akun** (Ajak teman, Keluar). |

**Layar overlay:** Tersimpan, detail lowongan, daftar lowongan, tantangan kerja, Job Ready Pack, ubah target.

Tab "quest" yang tersimpan dari versi lama otomatis dibuka sebagai Progres, dan tab "saved" sebagai Profil.

### 4. Alur pengguna sekarang

Sejak 14a, pengguna baru mulai dari layar search skill. Alur di bawah adalah alur target pekerjaan, yang dibuka lewat Profil > Target pekerjaan, tombol "Lengkapi", atau Feed jalur.

1. **Atur target pekerjaan.**
   - "Pekerjaan apa yang kamu incar?": teks bebas dengan saran.
   - Deskripsi lowongan opsional; preferensi lokasi, mode kerja, dan tipe kerja juga opsional.
   - Judul yang tidak dikenali minta pilih jalur terdekat.
2. **Level → Tujuan.**
3. **Peta skill.** Skill dari lowongan yang ditempel ditandai "Dari lowongan". Skill di luar peta FYP disebut, tidak disembunyikan. Ada pernyataan bahwa menyelesaikan materi bukan bukti siap kerja.
4. **Feed.** Materi diurutkan menurut level, lalu skill dari lowongan, lalu materi yang sudah selesai dipindah ke belakang. Di sela-selanya:
   - kartu lowongan, mulai setelah 3 materi, lalu tiap 6;
   - tantangan kerja setelah 5 materi;
   - tips tiap 8 materi;
   - kartu "Cari di situs lowongan" saat lowongan habis.

   Kartu sisipan tidak pernah diletakkan tepat sebelum kuis.
5. **Detail lowongan.**
   - Isinya: syarat, skill, lokasi, tipe, pengalaman, pendidikan, gaji ("Tidak dicantumkan" bila kosong), sumber, tanggal terbit, batas waktu, dan status (Aktif / Segera ditutup / Mungkin sudah tidak aktif / Sudah ditutup).
   - Kecocokan skill ditulis "X dari Y skill sudah kamu pelajari di FYP", lengkap dengan alasan lowongan itu muncul. Tidak pernah ditampilkan sebagai peluang diterima.
   - Lamar membuka halaman resmi di tab baru. Untuk lowongan contoh, tombolnya nonaktif dan diganti "Cari lowongan nyata".
6. **Simpan dan lanjutkan.** Simpan lowongan atau konten, lalu buka lagi dari Profil > Tersimpan. Kunjungan berikutnya dibuka di layar search, dan Feed terakhir ada paling atas di "Lanjutkan" (satu ketukan), tanpa onboarding ulang. Mode demo tetap langsung membuka Feed.
7. **Progres dan tantangan kerja mini.** Tantangan Data Analyst berisi data penjualan 6 bulan sebuah toko fiktif: baca tren, hitung nilai rata-rata pesanan, tafsirkan grafik, lalu tulis rekomendasi.

### 5. Fitur yang dipertahankan

- Materi singkat, kuis, video kreator (embed resmi), dan pengurutan per level.
- Rencana 7 Hari (Quest), portofolio publik, badge, auth Supabase.
- Mode lokal tanpa akun dan mode demo (`?demo=1`).
- Branding FYP: logo, warna, font Cabinet Grotesk.

### 6. Fitur yang ditingkatkan

- **Onboarding:** dari pilih jalur menjadi input pekerjaan dengan resolver judul. Contohnya "Magang BI Analyst" → Data Analyst, intern, dan "Business Analyst" → jalur Data Analyst dengan catatan.
- **Feed:**
  - prioritas skill dari lowongan;
  - materi selesai dipindah ke belakang;
  - urutan dibekukan saat Feed dibuka supaya kartu tidak melompat;
  - state kosong dengan tombol "Ubah target";
  - kategori dan metadata per kartu.
- **Job Portal:** dilebur ke Feed, Lowongan, dan kartu pencarian. Pilihan level dan jalur di link pencarian dipertahankan.
- **Profil:** menu "Segera hadir" yang tidak berfungsi dihapus. Diganti menu yang berfungsi: Tersimpan, Progres, Ajak teman.
- **Layout:** sebelumnya pohon desktop dan mobile di-mount dua kali. Sekarang satu pohon responsif, sehingga video dan analytics tidak terduplikasi.

### 7. Fitur baru

- Target pekerjaan yang tersimpan dan bisa diubah: `user_metadata.fyp_job` untuk akun, localStorage untuk mode lokal. Teks deskripsi lowongan tidak pernah disimpan.
- Model kompetensi Data Analyst (13 skill dalam 3 kelompok), plus model lebih kecil untuk UI/UX, Digital Marketing, dan PM.
- Ekstraksi skill dari deskripsi lowongan (rule-based, di perangkat).
- Peta skill yang memisahkan status: dibutuhkan / sudah dipelajari / lulus kuis / sudah dilatih / terbukti di kerja. Status "terbukti di kerja" belum pernah diisi oleh FYP.
- Kartu lowongan, detail lowongan, daftar lowongan, kartu pencarian situs lowongan.
- Simpan konten dan lowongan; layar Tersimpan.
- Tantangan kerja mini Data Analyst, dengan penilaian otomatis untuk soal pilihan dan angka.
- Tips karier per jalur.
- Layar Progres dengan peta skill.
- Job Ready Pack (sebagai pertanyaan minat), kode kampus, entitlement dengan audit.
- 23 event analytics, atribusi UTM/referral/kampus, tombol "Ajak teman", query metrik.

### 8. Ditunda atau dihapus

| Item | Keputusan | Alasan |
|---|---|---|
| Pembayaran / checkout | Ditunda | Validasi WTP dulu lewat concierge. Checkout palsu dilarang. |
| Isi Job Ready Pack (paket tantangan, review praktisi, review CV, rencana 14 hari) | Ditunda, ditandai "Belum tersedia" | Belum dibangun. Tidak boleh terlihat berfungsi. |
| Lowongan nyata | Ditunda; dipakai 10 lowongan **contoh** berlabel "CONTOH" | Belum ada sumber resmi atau mitra. Scraping dilarang. |
| Inferensi AI untuk analisis lowongan | Ditunda; ada antarmuka dan fallback rule-based | Teks lowongan tidak dikirim ke AI. (Feed skill memakai AI: bagian 14a.) |
| Sinkron aktivitas antar perangkat | Ditunda | Simpanan dan progres hanya di perangkat ini, dan aplikasi mengatakannya. |
| Halaman Job Portal | Dihapus (dilebur) | Fungsinya pindah ke Feed, Lowongan, dan kartu pencarian. |
| Menu "Segera hadir" di Profil | Dihapus | Tidak berfungsi. Bookmarks digantikan Tersimpan. |
| Tab Quest | Dipindah ke dalam Progres | Navigasi lebih sederhana; isinya tetap. |
| Tantangan kerja untuk UI/UX, DM, PM | Ditunda | Fokus beachhead Data Analyst. Layar Progres jalur lain menulis "sedang disiapkan". |

---

## B. Implementasi Teknis

### 9. Arsitektur yang diperiksa

- Next.js 16 App Router, React 19, TypeScript, Tailwind v4, Supabase (`@supabase/ssr`) dengan RLS.
- Konten statis di `lib/content.ts` dan `lib/lessons*.ts`.
- State UI di `hooks/use-app-state.ts`; preferensi belajar di `hooks/use-learner-prefs.ts`.
- Tes `node:test`.
- Vercel men-deploy `main` otomatis.

### 10. Arsitektur implementasi

Modul murni tanpa React di `lib/`, jadi bisa diuji:

- `competencies.ts`: model skill, ekstraksi dari deskripsi lowongan, prioritas.
- `roles.ts`: resolver judul pekerjaan.
- `job-goal.ts`: target, draf, validasi, penyimpanan.
- `catalog.ts`: metadata konten.
- `feed-builder.ts`: urutan dan sisipan Feed.
- `jobs.ts`: skema lowongan, status, ranking, kecocokan skill.
- `job-listings.ts`: data contoh.
- `activity.ts`: simpanan, materi selesai, tantangan, milestone.
- `skill-progress.ts`: progres per kompetensi.
- `challenge.ts`: tantangan dan penilaian.
- `career-tips.ts`.
- `billing.ts`: produk, entitlement, kode kohort.
- `analytics.ts`: daftar event, sanitasi, atribusi.
- `tabs.ts`.

Provider React: `ActivityProvider` (`hooks/use-activity.tsx`) dan `TargetProvider` (`hooks/use-target.tsx`) melayani semua layar dari satu sumber. `app/(app)/page.tsx` merangkai tab, overlay, dan provider.

### 11. Komponen yang diubah

- **Diubah:** `app/(app)/page.tsx`, `components/screens/feed.tsx`, `components/screens/onboarding.tsx`, `components/screens/profile.tsx`, `components/screens/auth.tsx`, `components/bottom-nav.tsx`, `components/lesson-player.tsx`.
- **Baru:**
  - Layar: `job-detail`, `jobs`, `saved`, `progress`, `challenge`, `job-ready-pack`, `target-settings`.
  - Komponen: `job-goal-form`, `skill-map`, `feed-cards`, `screen-header`, `campus-code`.
- **Dihapus:** `components/screens/job-portal.tsx`.

### 12. Perubahan API dan layanan

- `POST /api/events` (`app/api/events/route.ts`):
  - batas 16 KB dan 20 event per request;
  - validasi nama, props, dan `anonId`;
  - insert dengan sesi pengguna.
  - Bila Supabase mati atau tabel belum ada, balasannya `202 stored: 0`.
- Server action `app/actions/entitlements.ts`:
  - `getMyAccess()` membaca akses dengan sesi pengguna dan RLS;
  - `joinCohort(code)` memanggil RPC `join_cohort`.
- `lib/analytics-client.ts` mengirim event berkelompok dengan `sendBeacon`.

### 13. Database dan migrasi

`supabase/migrations/20261226000000_job_discovery_mvp.sql` (**belum diterapkan**):

- **Tabel:**
  - `cohorts`, `cohort_members`;
  - `entitlements`, berisi tipe, status, sumber, masa berlaku, dan kohort;
  - `entitlement_audit`, diisi trigger;
  - `analytics_events`.
- **Fungsi:**
  - `grant_entitlement` / `revoke_entitlement` hanya untuk admin dan `service_role`;
  - `join_cohort(code)` (SECURITY DEFINER) memvalidasi kode, kuota (dengan row lock), dan masa akses.
- **RLS dan grant kolom:**
  - kode kohort tidak bisa dibaca;
  - catatan admin tidak bisa dibaca pengguna;
  - analytics hanya bisa di-insert.
- **Skrip cek keamanan:** `supabase/tests/job_discovery_mvp_check.sql`. Skrip ini berjalan dalam satu transaksi yang di-ROLLBACK di akhir. **Belum dijalankan**, karena tidak ada database lokal di mesin ini.
- **Query metrik:** `supabase/reports/metrics.sql`.

### 14. Status integrasi AI

> Diperbarui 26 Des 2026: lihat bagian 14a (search skill + feed AI).

- **Analisis deskripsi lowongan: tetap tanpa AI.** `lib/ai/job-analyzer.ts` mendefinisikan antarmuka `JobAnalyzer`. Satu-satunya implementasinya `ruleBasedAnalyzer` (`usesAI: false`), yang mencocokkan kata kunci dengan batas kata di perangkat pengguna. Teks lowongan tidak dikirim ke mana pun.
- **Feed skill: memakai AI (Claude Haiku 5.5)**, hanya bila `ANTHROPIC_API_KEY` dipasang di server. Tanpa key, aplikasi jatuh ke materi kurasi FYP.

### 14a. Search skill sebagai layar pertama, feed dibuat AI

**Alur.** Pengguna baru langsung melihat layar "Mau belajar skill apa hari ini?" (`components/screens/skill-search.tsx`). Setelah mengetik skill:

1. Pengunjung yang belum login diminta masuk atau daftar. Skill yang diketik disimpan di `sessionStorage` dan otomatis diproses setelah login.
2. Browser memanggil `POST /api/skills/generate` (`app/api/skills/generate/route.ts`).
3. Server memeriksa: input valid, AI terpasang, user login, satu proses per user, batas harian per user (`FYP_AI_DAILY_LIMIT`, default 5) dan total aplikasi (`FYP_AI_GLOBAL_DAILY_LIMIT`, default 300).
4. Claude Haiku 5.5 (`claude-haiku-5-5`, structured output) menyusun 4 materi pendek, masing-masing dengan 1 kuis. Teks pengguna dikirim sebagai data di dalam tag `<skill>`, sudah dibersihkan.
5. Server mencari maksimal 3 video lewat YouTube Data API resmi (`YOUTUBE_API_KEY`, opsional) dengan `safeSearch=strict` dan `videoEmbeddable=true`. Video diputar lewat embed resmi YouTube.
6. Hasil model divalidasi dan dipotong sesuai batas (`normalizeGeneratedPack` di `lib/skill-pack.ts`). Browser memvalidasi ulang sebelum menyimpan.
7. Feed tampil: kartu pembuka → materi → kuis → video, berulang. Bila skill termasuk jalur target pengguna, kartu lowongan dan tips ikut diselipkan. Di akhir ada kartu "Cari skill lain".

**Fallback tanpa AI.** Bila AI tidak terpasang, batas harian habis, AI sibuk/gagal, atau mode demo, skill yang termasuk salah satu jalur FYP (contoh: Excel, SQL, Figma, SEO, Product roadmap) dibuka dengan materi kurasi FYP, berlabel "KURASI". Skill lain mendapat pesan yang jelas. Mode demo (`?demo=1`) tidak pernah memanggil AI.

**Yang berubah dari alur sebelumnya.**

- Onboarding target pekerjaan tidak lagi dipaksa. Pengguna lama yang sudah punya target tetap membuka Feed jalurnya. Target pekerjaan, peta skill, dan lowongan tetap ada lewat Profil ("Lengkapi"), Progres, dan tombol target di Feed jalur.
- Header Feed punya tombol Kembali di kiri atas, yang membawa ke layar search (menggantikan ikon search, lihat 14c).
- Kuis AI ikut menambah XP (`lib/quiz-registry.ts`).
- Kartu AI tidak bisa disimpan ke Tersimpan, karena Tersimpan hanya mengenal katalog FYP.

**Data dan privasi.**

- Pack disimpan di perangkat (`localStorage fyp-skill-packs:<akun>`), maksimal 12, tidak disinkronkan antar perangkat.
- Database hanya mencatat **jumlah** generasi per user per hari (`ai_generations`: user, jenis, hasil, waktu), tanpa teks skill dan tanpa isi pack.
- Analytics tidak menerima teks yang diketik. `content_id` berisi id pack (hash 8 karakter), bukan teks pencarian.
- Teks skill dikirim ke Anthropic (dan kata kunci video ke Google/YouTube) untuk membuat feed. Ini perlu disebut di kebijakan privasi sebelum dibuka untuk umum. **[Butuh keputusan]**

**Status verifikasi.**

- **[Teruji]** Unit test: validasi pack, deteksi jalur, fallback kurasi, urutan feed, batas harian, penanganan refusal/max_tokens/error API, parsing YouTube, validasi respons di browser, render layar search. Model dan YouTube **dipalsukan** di tes; tidak ada panggilan API sungguhan.
- **[Belum diuji]** Panggilan nyata ke Claude dan YouTube. Kualitas dan akurasi materi buatan AI belum dinilai manusia.
- **[Belum diuji]** Migrasi `20261227000000_ai_generations.sql` belum diterapkan; skrip cek `supabase/tests/ai_generations_check.sql` belum dijalankan. Sampai diterapkan, batas harian dihitung per instance server (lunak, hilang saat restart).
- **[Butuh uji nyata]** Waktu tunggu generasi (target di bawah 30 detik) dan batas durasi fungsi Vercel (`maxDuration = 60`).

### 14b. Layar search: dirapikan

Versi pertama (commit `23e9eee`) mengikuti referensi aplikasi travel dari tim: avatar, tombol filter, 8 skill tren, dan carousel rekomendasi. Hasilnya terlalu ramai, jadi layar ini dirapikan berdasarkan pola aplikasi sejenis (lihat "Referensi UI" di 14c). Tema gelap dan oranye FYP tetap.

Urutan dari atas:

- **Sapaan:** "Selamat pagi/siang/sore/malam" menurut jam WIB, plus nama depan dari profil (bila login). Pengunjung yang belum login melihat tombol "Masuk".
- **Judul dan satu search bar putih,** elemen paling menonjol di layar. Tombol kirim oranye baru muncul setelah ada teks.
- **Level (opsional), dilipat:** "Atur level (opsional)" membuka pilihan level. Setelah dipilih, tertulis "Level: …".
- **"Lanjutkan":** Feed yang pernah dibuka (Feed jalur dan pack skill), yang terakhir dibuka paling atas. Tiga tampil dulu, sisanya lewat "Lihat semua (N)". Tombol hapus baru muncul setelah "Kelola".
- **"Lagi tren":** 6 skill dari `TRENDING_SKILLS` di `lib/skill-discovery.ts` (sebelumnya 8; panduan pencarian menyarankan 6–8 saran sebelum mengetik): Prompt AI, Analisis Data, Keamanan Siber, Public Speaking, Otomasi Kerja, Social Branding. Tombol "Sumber" menampilkan link laporan dan alasan tiap skill. Sumber, dicek 26 Des 2026:
  - WEF Future of Jobs Report 2025: AI & big data (#1 skill yang naik), networks & cybersecurity (#2), analytical thinking (skill inti paling dicari);
  - LinkedIn Skills on the Rise 2026, **edisi AS**: AI engineering & implementation (termasuk prompt engineering), workflow automation, executive & stakeholder communications; daftar marketing: social media branding. Edisi Indonesia untuk daftar skill belum ditemukan;
  - LinkedIn Jobs on the Rise 2025 Indonesia: cyber security engineer dan SOC analyst.
- **Skill kurasi FYP** (materinya jalan tanpa AI) tidak lagi tampil sebagai carousel. Skill ini muncul saat AI tidak bisa membantu: di bawah pesan error (skill jalur pengguna, atau satu skill awal per jalur) dan di mode demo. Diuji: `detectTrack` tiap skill kurasi = jalurnya.
- **Mode demo:** "Coba skill ini" berisi maksimal 6 skill yang punya materi kurasi (skill tren yang termasuk jalur FYP, lalu skill kurasi). Tidak ada panggilan AI.
- **Catatan AI** ("Materi disusun AI (Claude) dan bisa saja keliru…", batas harian) dipindah ke layar saat feed sedang disusun.
- **Ikon:** chip memakai ikon lucide, bukan foto stok, supaya tidak ada urusan lisensi.

Daftar tren ditulis manual di kode. Belum ada pembaruan otomatis dari data pencarian pengguna. **[Butuh keputusan]**: siapa yang memperbarui daftar ini dan seberapa sering.

### 14c. Navigasi Kembali dan perapian UI

**Masalah.** Setelah memilih skill atau jalur (mis. Data Analyst), pengguna tidak bisa kembali ke layar sebelumnya:

- header Feed tidak punya tombol Kembali, hanya ikon search;
- pertanyaan pertama setup target tidak punya tombol Kembali di atas;
- tombol atau gestur Back di ponsel dan browser tidak ditangani.

**Perbaikan.**

- Semua layar penuh memakai tombol Kembali yang sama: panah di kiri atas, label aksesibel "Kembali".
  - Feed → layar search.
  - Pertanyaan pertama setup → keluar dari setup, tanpa menyimpan.
  - Pertanyaan berikutnya → pertanyaan sebelumnya.
- Back di ponsel/browser menutup layer teratas:
  - Feed di atas layar search;
  - overlay (Tersimpan, detail lowongan, daftar lowongan, tantangan, Job Ready Pack, ubah target);
  - setup target dan tiap langkahnya;
  - sub-layar Profil, Rencana 7 Hari, sheet Capstone, ajakan login;
  - proses penyusunan feed AI (Back membatalkan).
- Mengetuk tab Untukmu saat sedang di Feed juga kembali ke layar search.
- Implementasi: `lib/back-stack.ts` (logika murni, diuji) dan `hooks/use-back-layer.ts`.
  - Selama ada layer terbuka, aplikasi menyimpan **satu** entri history penjaga. State Next.js (`__NA`) ikut disalin, supaya router Next 16 tidak me-reload halaman.
  - Back menutup layer teratas. Bila masih ada layer lain, penjaga dipasang lagi.
  - Menutup layer dari dalam aplikasi ikut mengambil kembali penjaganya.
  - `history.back()` tidak dipanggil bila URL sudah berubah, dan penjaga lama setelah reload dibuang.

**Perapian lain.**

- **Profil:** 9 menu menjadi 6, dalam dua grup. Yang dihapus karena mengulang kontrol lain:
  - Bagikan Portofolio (sama dengan kartu Skill Portfolio);
  - Badge Collection (sama dengan baris Skill Badges);
  - Progres & peta skill (sudah ada tab Progres);
  - daftar Skill di Jalur Ini, kartu XP terpisah, dan "Tugas Selesai" (statistik digabung jadi satu baris).
- **Setup target:** logo di atas dihapus supaya pertanyaan langsung terlihat. Judul halaman tetap ada untuk pembaca layar.
- **Toast simpan** menyebut lokasinya: "Disimpan di Profil > Tersimpan".

**Status verifikasi.**

- **[Teruji]** `tests/back-stack.test.ts`: 7 tes dengan history browser palsu. `tests/screens-nav.test.tsx`: 8 tes render (header Feed, menu Profil, Kembali di setup).
- **[Butuh uji nyata]** Back di perangkat nyata: gestur Android Chrome, swipe iOS Safari, tombol Back browser desktop. Dicek di preview Vercel.

**Referensi UI** (dicari 26 Des 2026):

- Satu elemen dominan dan 6–8 saran sebelum mengetik:
  - [Algolia: mobile search done right](https://www.algolia.com/blog/ux/mobile-search-done-right-common-pitfalls-and-best-practices)
  - [UX Magazine: designing autosuggest](https://uxmag.com/articles/best-practices-designing-autosuggest-experiences)
  - [Panduan desain Perplexity](https://blakecrosley.com/guides/design/perplexity)
  - [Studi kasus pencarian Spotify](https://theuxologist.com/case-studies/finding-music-fast-with-spotifys-smart-search)
- Beranda ringkas dan "lanjutkan" untuk pengguna yang kembali:
  - [Teardown Duolingo](https://mascofast.com/blog/duolingo-app-experience-teardown)
  - [Sistem desain Duolingo](https://oh-my-design.kr/design-systems/duolingo)
  - [Lazarev: app home page](https://www.lazarev.agency/articles/app-home-page)
  - [Redesign Coursera](https://medium.com/@aacashkumar/coursewala-the-all-new-coursera-mobile-app-redesign-ui-ux-case-study-62ab70558164)
  - [Studi kasus MySkill](https://medium.com/@bimotaufiq17/ux-case-study-revamping-the-home-page-bootcamp-program-on-the-website-v1-myskill-id-cef91fd70d78)
  - [Ulasan Headway](https://www.shortform.com/blog/hub/product/headway-app-review/)
  - [Redesign WiFi Study](https://uxplanet.org/revamped-online-education-and-career-portal-experience-wifi-study-app-redesign-d1f36692e747)
- Progressive disclosure:
  - [Digia](https://www.digia.tech/post/progressive-disclosure-mobile-ux/)
- Jalan keluar yang mudah ditemukan, Back menutup lapisan:
  - [NN/g: user control and freedom](https://www.nngroup.com/articles/user-control-and-freedom/)
  - [NN/g: state of mobile UX](https://www.nngroup.com/articles/state-mobile-ux/)
  - [NN/g: bottom sheets](https://www.nngroup.com/articles/bottom-sheet/)
  - [Deepsync: tombol Back di SPA](https://deepsync.in/blog/back-button-behavior-in-single-page-apps)
  - [MDN: History API](https://developer.mozilla.org/docs/Web/API/History_API/Working_with_the_History_API)

### 15. Sumber data lowongan dan batasannya

- **[Contoh]** 10 lowongan contoh di `lib/job-listings.ts`:
  - nama perusahaan diawali "Contoh:";
  - tanpa link lamar, sumber, logo, maupun gaji;
  - diberi badge "CONTOH".
- Skema (`JobListingSchema`) **menolak** lowongan contoh yang punya link, dan menolak lowongan nyata yang tidak punya link resmi https.
- Status dihitung dari `deadline`, `status`, dan `lastCheckedAt`:
  - tidak dicek lebih dari 30 hari → "Mungkin sudah tidak aktif";
  - lewat batas waktu → disembunyikan.
- Data contoh sengaja mencakup lowongan kedaluwarsa, lowongan basi, dan lowongan bersponsor, supaya label-labelnya teruji.
- Ranking memakai kecocokan role (50) atau jalur (25), overlap skill, preferensi, pengalaman, dan kebaruan. `sponsored` **bukan** input skor (diuji).
- Kartu "Cari di situs lowongan" membuka halaman pencarian resmi Jobstreet, Glints, LinkedIn, dan Kalibrr. Tidak ada scraping.

### 16. Autentikasi dan entitlement

- **Auth:** tetap Supabase. Target pekerjaan disimpan di metadata akun. Isinya preferensi, bukan hak akses, jadi aman ditulis oleh pengguna.
- **Entitlement:**
  - dibaca di server dengan sesi pengguna;
  - tidak bisa dibuat atau diubah dari browser (tidak ada grant insert/update);
  - status kedaluwarsa dihitung dari tanggal, bukan hanya flag;
  - akses: kampus > paket > gratis.
- **Benefit berbayar:** semuanya `available: false`, jadi `canUseBenefit` selalu false walaupun pengguna punya paket aktif (diuji).

### 17. Pertimbangan keamanan

- Tidak ada service key atau secret di kode aplikasi. `.env.local` tidak di-commit.
- **Validasi input:**
  - judul pekerjaan disanitasi (tag dan karakter kontrol dibuang, maksimal 80 karakter);
  - deskripsi lowongan dibatasi 6.000 karakter dan tidak disimpan;
  - kode kohort `^[A-Z0-9-]{6,24}$`;
  - props analytics hanya identifier pendek, dengan whitelist kunci;
  - lowongan divalidasi dengan zod.
- **Kode kampus:**
  - kode salah dan kohort nonaktif mendapat balasan yang sama, jadi kode tidak bisa ditebak-tebak;
  - kode tidak masuk ke event.
- **Fungsi SECURITY DEFINER:** semuanya memakai `search_path = ''`.
- **Link eksternal:** `target="_blank" rel="noopener noreferrer"` (Lamar menambah `nofollow`), dan link lamar wajib https.
- **Data pribadi:**
  - analytics tidak menyimpan email, nama, isi CV, teks lowongan, atau jawaban tertulis;
  - ekspor metrik tidak menyertakan `user_id`.

---

## C. Kesiapan Bisnis

### 18. Arsitektur monetisasi saat ini

- `lib/billing.ts` mendefinisikan tingkat akses `free`, `job_ready_pack`, dan `campus_access`.
- Produk Job Ready Pack: 14 hari, sekali bayar, harga uji yang bisa dikonfigurasi.
- `CHECKOUT_ENABLED = false`.
- Database menyimpan entitlement dengan sumber `beta_grant` / `campus` / `manual`. Sumber `purchase` dicadangkan, dan tidak ada kode yang membuatnya.

### 19. Gratis vs berbayar

| Gratis selamanya | Job Ready Pack (belum tersedia) |
|---|---|
| Feed sesuai target pekerjaan | Paket tantangan kerja Junior Data Analyst |
| Lowongan dan tombol Lamar ke halaman resmi | Feedback per kriteria dari praktisi |
| Peta skill dari lowongan yang ditempel | Review CV untuk posisi target |
| 1 tantangan kerja mini | Rencana persiapan 14 hari |

### 20. Status Job Ready Pack

**[Sebagian]**

- Layar sudah ada dengan tulisan "Belum bisa dibeli", "Sekali bayar, tanpa langganan", dan tiap benefit "Belum tersedia".
- Ada pertanyaan "Bantu kami menentukan harga" (Rp19.000 / Rp29.000 / Rp39.000 / Belum tertarik). Setelah memilih, muncul pesan bahwa ini bukan pembelian. Pilihannya dicatat sebagai `pricing_option_selected`.
- Tidak ada tombol beli, form pembayaran, atau transaksi simulasi (diuji di `tests/screens.test.ts`).

### 21. Kapabilitas kohort kampus

**[Butuh kredensial]** Kode sudah lengkap:

- buat kohort lewat SQL;
- bagikan kode atau link `?campus=`;
- pengguna memasukkan kode di Progres;
- akses kampus dengan masa berlaku dan kuota;
- event `cohort_joined` dan `cohort_activated`;
- query laporan per kohort.

Fitur ini aktif setelah migrasi diterapkan. Belum ada dasbor untuk pihak kampus.

### 22. Event analytics

23 event dari brief sudah didefinisikan. 21 di antaranya dikirim aplikasi; `checkout_started` dan `purchase_completed` dicadangkan. Detailnya ada di `docs/BUSINESS-METRICS.md`. **[Butuh kredensial]** Event baru tersimpan setelah migrasi diterapkan.

### 23. Atribusi akuisisi

- First touch dari `utm_source`, `utm_campaign`, `ref`, dan `campus` disimpan per browser.
- Konteks `channel`, `campaign`, dan `referral_code` ikut di setiap event.
- Tombol "Ajak teman" membagikan link `?ref=<kode acak>&utm_source=referral`.

### 24. Metrik bisnis yang tersedia

Query di `supabase/reports/metrics.sql`:

1. volume event;
2. funnel aktivasi;
3. akuisisi per channel;
4. retensi D1/D7;
5. klik Lamar per pengguna aktif;
6. kedalaman belajar;
7. minat harga paket;
8. laporan kohort kampus;
9. ekspor CSV tanpa `user_id`.

**Belum ada angka**, karena tabel belum ada dan belum ada data.

### 25. Data biaya yang masih dibutuhkan

Lihat `docs/UNIT-ECONOMICS.md`. Yang dibutuhkan:

- biaya payment gateway;
- jam dan tarif review praktisi dan review CV;
- biaya pembuatan konten tantangan;
- waktu dukungan;
- tingkat refund;
- tagihan infrastruktur;
- CAC per channel;
- konversi lihat paket → beli;
- untuk kampus: bentuk dan nilai kontrak, jumlah kursi, tingkat aktivasi, waktu onboarding dan pelaporan, lama siklus penjualan.

Tidak ada angka pendapatan, CAC, LTV, retensi, atau WTP yang diklaim.

---

## D. Quality Assurance

### 26. Hasil tes

**[Terverifikasi]** `npm run test` (26 Des 2026, setelah navigasi Kembali dan perapian UI): **287 lulus, 0 gagal** (56 suite). Setelah layar search baru: 271. Putaran transformasi pertama: 217. Sebelum transformasi: 140.

Suite baru dan yang diperbarui:

- `tests/job-mapping.test.ts`:
  - model 13 skill Data Analyst persis sesuai brief;
  - ekstraksi deskripsi lowongan (batas kata, input kosong atau panjang, skill di luar peta);
  - resolver judul;
  - validasi target;
  - teks lowongan tidak ikut tersimpan;
  - penyimpanan lokal.
- `tests/feed-builder.test.ts`:
  - sisipan lowongan, tips, dan tantangan;
  - tidak pernah dua kartu sisipan berturut-turut;
  - tidak pernah sebelum kuis;
  - kartu pencarian sebagai fallback;
  - prioritas skill;
  - materi selesai pindah ke belakang;
  - metadata katalog;
  - tips tanpa klaim statistik.
- `tests/jobs.test.ts`:
  - lowongan contoh valid tanpa link;
  - lowongan contoh yang punya link ditolak;
  - link `http:` dan `javascript:` ditolak;
  - status kedaluwarsa, segera ditutup, basi, aktif;
  - Lamar hanya untuk lowongan nyata;
  - sponsor tidak memengaruhi ranking;
  - preferensi memengaruhi urutan;
  - teks kecocokan skill tanpa kata "peluang" atau "diterima".
- `tests/business.test.ts`:
  - aktivitas: simpan, batas jumlah, validasi data tersimpan;
  - pemisahan studied / quiz / practiced / demonstrated;
  - tantangan: nilai rata-rata pesanan cocok dengan tabel, format angka Indonesia, penilaian;
  - billing: tidak ada checkout, benefit tidak bisa dipakai, parsing harga, status entitlement dari tanggal, tingkat akses, kode kohort;
  - analytics: 23 event, props bebas atau email dibuang, validasi event, atribusi, kode kampus tidak masuk event;
  - migrasi tab.
- `tests/screens.test.ts`: render layar Job Ready Pack (tanpa tombol beli, semua benefit "Belum tersedia", sekali bayar), peta skill, dan layar search (sapaan, satu search bar, level dilipat, 6 skill tren, sumber dilipat, "Lanjutkan" dengan urutan, "Kelola", dan "Lihat semua", belum login, mode demo, error dengan skill kurasi, catatan AI saat memuat).
- `tests/skill-discovery.test.ts`: daftar tren (6–8) valid dan bersumber, skill kurasi per jalur dan fallback-nya, sapaan menurut jam WIB, nama depan.
- `tests/back-stack.test.ts` (baru):
  - satu entri history penjaga yang mempertahankan state Next.js;
  - Back hanya menutup layer teratas, dan penjaga kembali selama masih ada layer;
  - ganti layer tanpa menumpuk history;
  - tutup dari dalam aplikasi, termasuk buka lagi saat Back sendiri sedang berjalan;
  - penjaga lama setelah reload dibuang;
  - tidak ada `history.back()` setelah pindah halaman.
- `tests/screens-nav.test.tsx` (baru): header Feed (Kembali di kiri atas, judul, label KURASI/AI, chip target), menu Profil (dua grup, entri ganda hilang, satu baris statistik), tombol Kembali di setup target.
- `tests/setup/ts-loader.mjs`: kini me-resolve `next/headers` dan entry Next lain (file CommonJS tanpa peta `exports`), supaya layar yang mengimpor server action bisa dirender di tes.
- `tests/onboarding.test.ts` (diperbarui): langkah job → level → goal → map, markup langkah pekerjaan, akun lama.

### 27. TypeScript

**[Terverifikasi]** `tsc --noEmit`: 0 error.

### 28. Lint

**[Sebagian]** Repo belum memasang ESLint (`npm run lint` akan gagal karena `eslint` tidak ada di dependencies). Lint dijalankan dengan ESLint 9.39.5 + `eslint-config-next` 16.2.4 dari folder sementara, pada 50 file yang berubah atau baru.

- **12 error tersisa:**
  - 8 sudah ada di versi yang ter-commit (`profile.tsx` refs, `lesson-player.tsx`, `use-app-state.ts`, `use-demo-mode.ts`, `bottom-nav.tsx` `any`);
  - 4 baru, semuanya `react-hooks/set-state-in-effect` di hook yang memuat data localStorage (`use-activity.tsx`, `use-job-goal.ts` ×2, `use-access.ts`). Polanya sama persis dengan `use-learner-prefs.ts` yang sudah ada (3 error serupa).
- 3 error baru lain sudah diperbaiki: ref yang diubah saat render di `lesson-player.tsx` dan `prefer-const`.
- **Putaran navigasi Kembali (26 Des 2026):** 15 file yang berubah atau baru di-lint dengan setup yang sama. 0 temuan baru. Yang tersisa 1 error dan 1 warning lama di `quest.tsx` (`React.FC<any>`, dependency `capstone?.taskId`), sama dengan versi ter-commit.

### 29. Build

**[Terverifikasi]** `next build` (Node 20.20.2, 26 Des 2026, diulang setelah navigasi Kembali) sukses: compile, TypeScript, dan 6 halaman statis.

| Route | Jenis |
|---|---|
| `/` | statis |
| `/api/events` | dinamis |
| `/api/skills/generate` | dinamis |
| `/p/[slug]` | dinamis |
| Proxy (Middleware) | aktif |

Supabase memberi peringatan bahwa Node 20 akan tidak didukung. Vercel sebaiknya memakai Node 22.

### 30. Cek responsif

**Belum dijalankan putaran ini.** `next dev` berulang kali crash di laptop pengembang karena kehabisan memori ("JavaScript heap out of memory"). Ini masalah RAM mesin, bukan error kode, karena build produksi lulus.

Pada level kode, layout kini satu pohon responsif: bingkai ponsel 390×844 di layar md ke atas, layar penuh di mobile. Cek visual mobile dan desktop dijadwalkan di **preview deployment Vercel**. **[Butuh uji nyata]**

### 31. Bug yang diketahui

- **Diperbaiki (dilaporkan tim, 26 Des 2026):** setelah memilih skill atau jalur, misalnya Data Analyst, tidak ada jalan kembali ke layar sebelumnya. Lihat 14c.
- Belum ada bug lain yang terkonfirmasi, karena tes browser belum dijalankan untuk putaran ini. Risiko yang perlu dicek di preview:
  - transisi onboarding ke Feed;
  - posisi overlay di bingkai desktop;
  - tinggi Feed di mobile Safari;
  - gestur Back di Android dan iOS (lihat 14c).
- `npm run lint` tidak bisa jalan karena ESLint belum ada di `devDependencies`.

### 32. Batasan

- Lowongan masih contoh, jadi `apply_clicked` belum bisa terjadi.
- Simpanan, materi selesai, dan hasil tantangan hanya tersimpan di perangkat ini.
- Migrasi belum diterapkan: entitlement, kohort, dan analytics belum aktif.
- Tantangan kerja hanya untuk Data Analyst.
- Penandaan skill per materi dibuat manual dan perlu ditinjau ahli.
- Pemetaan deskripsi lowongan memakai kata kunci. Sinonim yang tidak terdaftar tidak terdeteksi.
- `anon_id` menghitung browser, bukan orang.
- Status "terbukti di kerja" belum pernah diisi.

### 33. File dan direktori yang diubah

**Diubah (12):**

- `.gitignore` (tambah `concierge/private/`, `*.tsbuildinfo`)
- `app/(app)/page.tsx`
- `components/bottom-nav.tsx`
- `components/lesson-player.tsx`
- `components/screens/auth.tsx`
- `components/screens/feed.tsx`
- `components/screens/onboarding.tsx`
- `components/screens/profile.tsx`
- `hooks/use-app-state.ts`
- `hooks/use-demo-mode.ts`
- `lib/onboarding.ts`
- `tests/onboarding.test.ts`

**Dihapus (1):** `components/screens/job-portal.tsx`

**Baru, aplikasi:**

- `app/actions/entitlements.ts`
- `app/api/events/route.ts`
- `components/campus-code.tsx`, `components/feed-cards.tsx`, `components/job-goal-form.tsx`, `components/screen-header.tsx`, `components/skill-map.tsx`
- `components/screens/challenge.tsx`, `job-detail.tsx`, `job-ready-pack.tsx`, `jobs.tsx`, `progress.tsx`, `saved.tsx`, `target-settings.tsx`
- `hooks/use-access.ts`, `hooks/use-activity.tsx`, `hooks/use-job-goal.ts`, `hooks/use-target.tsx`
- `lib/activity.ts`, `lib/ai/job-analyzer.ts`, `lib/analytics-client.ts`, `lib/analytics.ts`, `lib/billing.ts`, `lib/career-tips.ts`, `lib/catalog.ts`, `lib/challenge.ts`, `lib/competencies.ts`, `lib/feed-builder.ts`, `lib/job-goal.ts`, `lib/job-listings.ts`, `lib/jobs.ts`, `lib/roles.ts`, `lib/skill-progress.ts`, `lib/tabs.ts`

**Baru, database:**

- `supabase/migrations/20261226000000_job_discovery_mvp.sql`
- `supabase/tests/job_discovery_mvp_check.sql`
- `supabase/reports/metrics.sql`

**Baru, tes:** `tests/job-mapping.test.ts`, `tests/feed-builder.test.ts`, `tests/jobs.test.ts`, `tests/business.test.ts`, `tests/screens.test.ts`

**Baru, dokumen:** `docs/TRANSFORMATION-REPORT.md`, `docs/BUSINESS-METRICS.md`, `docs/UNIT-ECONOMICS.md`, `docs/ADMIN-OPERATIONS.md`

**Putaran navigasi Kembali dan perapian UI (26 Des 2026):**

- Baru: `lib/back-stack.ts`, `hooks/use-back-layer.ts`, `tests/back-stack.test.ts`, `tests/screens-nav.test.tsx`
- Diubah:
  - `app/(app)/page.tsx`
  - `components/screens/feed.tsx`, `onboarding.tsx`, `profile.tsx`, `progress.tsx`, `quest.tsx`, `skill-search.tsx`
  - `lib/skill-discovery.ts`
  - `tests/screens.test.ts`, `tests/skill-discovery.test.ts`, `tests/setup/ts-loader.mjs`
  - `docs/TRANSFORMATION-REPORT.md`

**Tidak di-commit:** `.env.local`, `.claude/`, `tsconfig.tsbuildinfo`, `concierge/private/`

---

## E. Penilaian Kritis

**1. Apakah FYP benar-benar berbeda dari platform belajar biasa?**

Sebagian. Alurnya berbeda: target pekerjaan menentukan isi Feed, lowongan muncul di samping materi, dan peta skill memisahkan "sudah dipelajari" dari "terbukti". Platform kursus umumnya tidak melakukan itu. Tapi materinya masih tipis, sekitar 7 materi per jalur ditambah video kreator. Jadi perbedaannya baru di struktur, belum di kedalaman, dan belum diuji ke pengguna.

**2. Apakah Feed benar-benar personal?**

Terbatas. Personalisasinya berupa urutan ulang berbasis aturan: level, skill dari lowongan, materi yang sudah selesai, dan ranking lowongan dari preferensi. Karena katalognya kecil, dua pengguna Data Analyst akan melihat Feed yang mirip. Personalisasi akan terasa bila katalog dan latihan bertambah.

**3. Apakah penemuan lowongan memakai data yang sah dan relevan?**

Belum ada data lowongan nyata. Yang ada lowongan contoh berlabel jelas tanpa link palsu, ditambah link pencarian ke situs lowongan resmi. Mekanismenya (skema, status basi atau kedaluwarsa, Lamar ke URL resmi, sponsor tanpa boost) sudah siap untuk data nyata.

**4. Apakah alurnya koheren?**

Ya, untuk jalur utama: target → peta skill → Feed → detail lowongan → simpan → progres. Dua sambungan masih terasa warisan: Rencana 7 Hari (Quest) di dalam Progres, dan portofolio publik yang belum terhubung ke peta skill.

**5. Apakah ada bagian yang terlalu rumit?**

Struktur kohort dan entitlement dengan audit dibangun sebelum ada pilot kampus yang ditandatangani. Ukurannya kecil, tapi bisa dibilang terlalu dini. Dukungan 4 jalur juga menambah beban, padahal beachhead-nya Data Analyst.

**6. Risiko produk terbesar?**

Nilai inti, yaitu "belajar yang terhubung ke lowongan nyata", belum bisa dirasakan karena lowongannya masih contoh dan materinya cepat habis. Pengguna bisa sampai di ujung Feed dalam satu atau dua sesi.

**7. Apa yang harus divalidasi sebelum ekspansi?**

1. Pencari kerja Data Analyst kembali di hari ke-7 dan menganggap latihan yang terhubung ke lowongan berguna.
2. Ada pusat karier kampus yang mau menjalankan pilot dengan kode kohort.
3. Ada yang benar-benar membayar untuk review praktisi. Uji lewat concierge manual, bukan pilihan harga di layar.

**8. Apa yang dibangun berikutnya?**

1. Alur lowongan nyata yang dikurasi manual dengan `lastCheckedAt` mingguan.
2. Tambahan tantangan kerja Data Analyst.
3. Laporan sederhana untuk kampus dari `metrics.sql` #8.

**9. Apa yang siap diuji pengguna?**

Alur Data Analyst: onboarding pekerjaan → peta skill → Feed → tantangan kerja → simpan → Progres, di mode akun maupun lokal. Lowongan contoh perlu dijelaskan ke peserta.

**10. Apa yang belum siap produksi?**

- Migrasi belum diterapkan dan belum diuji di staging.
- Lowongan masih contoh.
- Tidak ada pembayaran, dan isi paket berbayar belum ada.
- Aktivitas tidak sinkron antar perangkat.
- Tidak ada dasbor kampus.
- QA browser putaran ini belum dijalankan.
- `npm run lint` belum bisa jalan.

### Rekomendasi langkah berikutnya (berurutan)

1. **Cek preview Vercel** dari branch `feat/job-based-learning` di ponsel dan desktop. Jalur yang dicek: search skill → Feed → detail lowongan → tantangan → Profil > Tersimpan → Progres → Job Ready Pack → ubah target.
2. **Terapkan migrasi ke staging** dan jalankan `job_discovery_mvp_check.sql` sampai `ALL CHECKS PASSED`.
3. **Ganti lowongan contoh** dengan 10–20 lowongan Junior Data Analyst nyata dari halaman karier resmi, dicek mingguan.
4. **Jalankan program concierge** (`concierge/`) untuk mengukur retensi dan kemauan membayar review praktisi.
5. **Tawarkan pilot kohort** ke pusat karier Universitas Trilogi memakai kode kampus.
