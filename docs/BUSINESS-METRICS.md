# FYP: Event Analytics dan Metrik Bisnis

Dokumen ini menjelaskan event yang dikirim aplikasi, apa yang **tidak** dikumpulkan, dan cara membaca metriknya. Query siap pakai ada di [`supabase/reports/metrics.sql`](../supabase/reports/metrics.sql).

> Status: kode pengiriman event sudah ada, tetapi tabel `analytics_events` baru dibuat oleh migrasi `20261226000000_job_discovery_mvp.sql`, yang **belum diterapkan** ke environment mana pun. Sampai migrasi diterapkan, `/api/events` menerima event lalu membuangnya (balasan `202`, `stored: 0`). Belum ada data, jadi belum ada angka.

## Alur pengiriman

1. `lib/analytics-client.ts` mengumpulkan event di browser, lalu mengirimnya berkelompok (maksimal 20 per request) ke `POST /api/events` lewat `sendBeacon` atau `fetch keepalive`.
2. `app/api/events/route.ts` membatasi ukuran body (16 KB), memvalidasi tiap event dengan `parseEvent` (`lib/analytics.ts`), lalu menyimpannya ke `analytics_events` memakai sesi user (RLS, bukan service key).
3. Database menolak nama event yang tidak dikenal, props di atas 2 KB, dan event yang mengaku milik user lain.

Tidak ada event yang dikirim di **mode demo** (`?demo=1`) atau bila `NEXT_PUBLIC_FYP_ANALYTICS=off`.

## Yang tidak dikumpulkan

- Password, email, nama, nomor HP, isi CV, isi deskripsi lowongan yang ditempel, dan jawaban tertulis tantangan kerja.
- Teks bebas apa pun. Nilai props hanya boleh berupa identifier pendek (`^[A-Za-z0-9._:-]{1,64}$`), angka, atau boolean. Nilai lain dibuang di klien **dan** di server.
- Kode kampus. Kode adalah rahasia akses, jadi tidak pernah masuk ke props event.
- Teks skill yang diketik di layar search. Yang dicatat hanya jalur FYP yang terdeteksi (`role`) dan id pack berupa hash.

Identitas yang dipakai:

| Field | Isi | Catatan |
|---|---|---|
| `anon_id` | UUID acak per browser (`localStorage fyp-anon-id`) | Tidak terhubung ke identitas. Satu orang di dua perangkat dihitung dua. |
| `user_id` | `auth.uid()` bila login, diisi database | Klien tidak bisa mengisinya. |

## Props yang diizinkan

`channel`, `campaign`, `referral_code`, `own_ref`, `role`, `content_category`, `cohort_id`, `package_id`, `mode`, `content_id`, `job_id`, `job_source`, `sponsored`, `price_option`, `score`, `has_jd`, `level`, `goal`, `result`.

Setiap event otomatis membawa konteks: `channel`, `campaign`, `referral_code` (atribusi first-touch), `mode` (cloud/local), lalu `role` dan `cohort_id` setelah target dan kohort diketahui.

## Daftar event

| Event | Kapan dikirim | Props khusus | Sumber |
|---|---|---|---|
| `landing_viewed` | Sekali per sesi browser saat app terbuka | `own_ref` (kode referral milik browser ini) | `app/(app)/page.tsx` |
| `referral_received` | URL membawa `?ref=` | `referral_code` | `lib/analytics-client.ts` |
| `signup_completed` | Daftar akun berhasil | `result`: `signed_in` / `needs_confirmation` | `components/screens/auth.tsx` |
| `job_goal_created` | Target pekerjaan disimpan (onboarding atau Ubah target) | `role`, `has_jd`, `result`: `created` / `updated` | `app/(app)/page.tsx` |
| `onboarding_completed` | Onboarding selesai dan tersimpan | `role`, `level`, `goal` | `app/(app)/page.tsx` |
| `skill_searched` | Skill dikirim dari layar search | `role` (bila skill termasuk jalur FYP), `level` | `app/(app)/page.tsx` |
| `skill_feed_generated` | Hasil search | `result`: `ai` / `curated` / `reused` / `login_required` / kode error (`daily_limit`, `not_learnable`, `ai_not_configured`, …); `content_id` = id pack (hash 8 karakter) bila berhasil | `app/(app)/page.tsx` |
| `feed_activated` | Pertama kali Feed tampil untuk akun/browser ini | `role` | `components/screens/feed.tsx` |
| `first_lesson_completed` | Materi pertama selesai (sekali) | `content_id` | `components/screens/feed.tsx` |
| `lesson_started` | Kartu materi mulai diputar | `content_id`, `content_category=learn` | `components/screens/feed.tsx` |
| `lesson_completed` | Slide terakhir materi tercapai, sekali per materi | `content_id` | `components/screens/feed.tsx` |
| `quiz_submitted` | Jawaban kuis dipilih | `content_id`, `result`: `correct` / `incorrect` | `components/screens/feed.tsx` |
| `work_challenge_started` | Layar tantangan kerja dibuka | `content_id` | `components/screens/challenge.tsx` |
| `work_challenge_completed` | Tantangan dikirim | `content_id`, `score` (soal benar yang dinilai otomatis) | `components/screens/challenge.tsx` |
| `job_card_viewed` | Kartu lowongan tampil di Feed | `job_id`, `job_source`, `sponsored` | `components/screens/feed.tsx` |
| `job_saved` | Lowongan disimpan | `job_id` | Feed, detail lowongan |
| `apply_clicked` | Tombol Lamar di detail lowongan diklik | `job_id`, `job_source`, `sponsored` | `components/screens/job-detail.tsx` |
| `job_ready_pack_viewed` | Layar Job Ready Pack dibuka | `package_id` | `components/screens/job-ready-pack.tsx` |
| `pricing_option_selected` | Opsi harga dipilih (minat, **bukan** pembelian) | `package_id`, `price_option` (angka atau `none`) | `components/screens/job-ready-pack.tsx` |
| `checkout_started` | **Dicadangkan.** Tidak dikirim karena belum ada checkout | | |
| `purchase_completed` | **Dicadangkan.** Tidak dikirim karena belum ada pembayaran | | |
| `campus_invitation_used` | Kode kampus dikirim | `result`: `ok` / `rejected` | `components/campus-code.tsx` |
| `cohort_joined` | Kode kampus diterima | `cohort_id` | `components/campus-code.tsx` |
| `cohort_activated` | Anggota kohort menyelesaikan materi baru pertama setelah bergabung (sekali) | `cohort_id` | `components/screens/feed.tsx` |
| `user_returned` | Kunjungan di hari kalender yang berbeda dari kunjungan terakhir | | `app/(app)/page.tsx` |

Catatan penting:

- Lowongan yang ada sekarang adalah **contoh** tanpa link lamar, jadi `apply_clicked` belum bisa terjadi sampai ada lowongan nyata.
- "Selesai" dan milestone dicatat per browser (localStorage), tidak sinkron antar perangkat.

## Metrik dan definisinya

| Metrik | Definisi | Query |
|---|---|---|
| Hasil search skill | Jumlah per `result` dari `skill_feed_generated`, plus browser unik yang mencari | #10 |
| Funnel aktivasi | Browser unik per langkah: landing → target dibuat → onboarding selesai → Feed aktif → materi pertama selesai → lihat lowongan → tantangan selesai → klik Lamar | `metrics.sql` #2 |
| Akuisisi per channel | Landing, signup, dan landing dari referral per `utm_source`/`utm_campaign` (first touch) | #3 |
| Retensi D1 / D7 | Dari browser yang pertama datang di hari X, berapa yang punya event di hari X+1 / X+7 (zona Asia/Jakarta). Kolom `d7_complete` menandai kohort yang sudah cukup umur. | #4 |
| Klik Lamar per pengguna aktif | `apply_clicked` dibagi browser yang aktif belajar/melihat lowongan dalam minggu itu | #5 |
| Kedalaman belajar | Mulai vs selesai materi, rasio kuis benar, mulai vs selesai tantangan | #6 |
| Minat harga Job Ready Pack | Pilihan harga terakhir per browser, dibanding jumlah yang melihat layar paket. Ini **minat yang dinyatakan**, bukan kemauan membayar yang terbukti. | #7 |
| Kohort kampus | Anggota, anggota teraktivasi, anggota aktif 7 hari terakhir per kohort | #8 |
| Ekspor | Event 30 hari terakhir tanpa `user_id`, untuk spreadsheet | #9 |

## Cara mengukur sumber akuisisi

Pakai link dengan parameter, misalnya:

```
https://<domain>/?utm_source=instagram&utm_campaign=trilogi-jan
https://<domain>/?ref=<kode referral>           (dari tombol "Ajak teman" di Profil)
https://<domain>/?campus=<KODE-KAMPUS>          (mengisi otomatis kolom kode kampus)
```

Atribusi disimpan sekali (first touch) per browser di `localStorage fyp-attribution`.
