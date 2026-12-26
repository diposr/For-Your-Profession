# FYP: Panduan Operasional Admin

Untuk pengelola FYP: menerapkan migrasi, membuat kohort kampus, memberi akses beta, dan membaca metrik. Semua langkah SQL dijalankan di **SQL editor Supabase**, yang berjalan sebagai admin. Tidak ada service key di aplikasi atau di browser.

> Urutan wajib: **staging dulu, baru produksi.** Migrasi `20261226000000_job_discovery_mvp.sql` dan `20261227000000_ai_generations.sql` belum diterapkan di mana pun.

## 1. Menerapkan migrasi

1. Buat atau buka project Supabase **staging**, bukan project produksi.
2. Pastikan migrasi sebelumnya (`20261225000000_portfolio_mvp.sql`) sudah ada. Migrasi baru memakai fungsi `set_updated_at()` dari sana.
3. Jalankan isi `supabase/migrations/20261226000000_job_discovery_mvp.sql`.
4. Jalankan `supabase/tests/job_discovery_mvp_check.sql`. Hasil terakhir harus `ALL CHECKS PASSED`. Skrip ini berakhir dengan `ROLLBACK`, jadi tidak meninggalkan data. Bila sebuah cek gagal, jalankan `rollback;` lalu perbaiki sebelum lanjut.
5. Arahkan preview deployment ke staging, lalu coba alurnya: login, isi kode kampus, buka Feed, dan pastikan event masuk (`select name, count(*) from analytics_events group by 1;`).
6. Baru setelah itu terapkan ke produksi, dengan persetujuan pemilik project.

Sebelum migrasi diterapkan, aplikasi tetap jalan: event diterima lalu dibuang, kotak kode kampus di Progres menampilkan "Status akses belum bisa dimuat" (dan "Fitur kode kampus belum aktif" bila kode dikirim), dan semua pengguna berada di tingkat gratis.

### 1a. Migrasi batas harian AI

Setelah migrasi di atas, jalankan `supabase/migrations/20261227000000_ai_generations.sql`, lalu `supabase/tests/ai_generations_check.sql` (hasil terakhir harus `ALL CHECKS PASSED`). Migrasi ini membuat tabel `ai_generations` (hanya jumlah generasi per user per hari, tanpa teks skill) dan dua fungsi: `record_ai_generation` dan `ai_generation_usage`. Sebelum diterapkan, batas harian dihitung per instance server saja, jadi hanya batas lunak.

Catatan: daftar nama event di `20261226000000_job_discovery_mvp.sql` sudah ditambah `skill_searched` dan `skill_feed_generated`. Kalau migrasi itu sudah telanjur diterapkan sebelum perubahan ini, tambahkan dua nama itu ke constraint `analytics_events_name_check` secara manual.

## 2. Membuat kohort kampus

```sql
insert into public.cohorts (code, name, institution_name, starts_at, ends_at, access_days, max_members)
values (
  'TRILOGI-K7Q2-M9XD',          -- 6–24 karakter A–Z, 0–9, tanda minus. Pakai minimal 10 karakter acak.
  'Pilot Karier Januari 2027',
  'Universitas Trilogi',
  now(),
  '2027-03-31 23:59:59+07',
  30,                            -- lama akses per anggota (hari), dihitung sejak bergabung
  100                            -- kuota anggota
)
returning id, code;
```

- Kode adalah **rahasia akses**. Bagikan lewat kanal resmi kampus, bukan di media sosial publik. Pengguna tidak bisa melihat daftar kode.
- Link undangan yang mengisi kode otomatis: `https://<domain>/?campus=TRILOGI-K7Q2-M9XD&utm_source=kampus&utm_campaign=trilogi-jan`.
- Menonaktifkan kohort: `update public.cohorts set active = false where code = '...';`. Anggota lama tetap punya akses sampai `expires_at` mereka. Untuk mencabut akses, lihat bagian 4.

## 3. Memberi akses beta (Job Ready Pack) secara manual

Isi paket belum dibangun. Akses ini hanya menandai siapa peserta beta, untuk program concierge.

```sql
-- Cari user id dari email (jalankan di SQL editor; jangan bagikan hasilnya)
select id, email, created_at from auth.users where email = 'peserta@example.com';

-- Beri akses 14 hari
select public.grant_entitlement('<user-id>', 'job_ready_pack', 14, 'beta_grant', 'concierge batch 1');
```

`grant_entitlement` dan `revoke_entitlement` **tidak bisa** dipanggil dari aplikasi (hanya admin dan `service_role`). Setiap perubahan tercatat di `entitlement_audit`.

## 4. Mencabut atau melihat akses

```sql
-- Akses seorang pengguna
select id, type, status, source, starts_at, expires_at, cohort_id, note
from public.entitlements where user_id = '<user-id>' order by created_at desc;

-- Cabut
select public.revoke_entitlement('<entitlement-id>');

-- Jejak audit
select * from public.entitlement_audit where user_id = '<user-id>' order by at desc;
```

Akses yang melewati `expires_at` otomatis dianggap kedaluwarsa oleh aplikasi; tidak perlu cron.

## 5. Mengatur harga uji Job Ready Pack

Atur env `NEXT_PUBLIC_FYP_PACK_PRICES` di Vercel (mulai dari environment **Preview**), misalnya `19000,29000,39000`. Nilainya bilangan bulat 1.000–10.000.000, maksimal 5 opsi. Nilai yang tidak valid jatuh ke default. Ini hanya mengubah opsi pertanyaan minat; tidak ada pembayaran.

Checkout sengaja dimatikan (`CHECKOUT_ENABLED = false` di `lib/billing.ts`). Mengaktifkannya butuh integrasi payment provider ujung ke ujung, verifikasi pembayaran di server, dan pembuatan entitlement `source = 'purchase'` dari webhook yang terverifikasi. Semua itu belum ada.

## 6. Mematikan analytics

Set `NEXT_PUBLIC_FYP_ANALYTICS=off`, lalu deploy ulang. Mode demo (`?demo=1`) memang tidak pernah mengirim event.

## 7. Membaca metrik

Buka `supabase/reports/metrics.sql`, jalankan query yang dibutuhkan. Definisi tiap metrik ada di `docs/BUSINESS-METRICS.md`.

## 8. Mengaktifkan feed skill buatan AI

Semua variabel di bawah adalah env **server** di Vercel (tanpa awalan `NEXT_PUBLIC_`). Mulai dari environment **Preview**, cek di preview deployment, baru Production.

| Variabel | Wajib | Isi |
|---|---|---|
| `ANTHROPIC_API_KEY` | Ya, untuk AI | API key dari console.anthropic.com. Tanpa ini, search memakai materi kurasi FYP. |
| `YOUTUBE_API_KEY` | Opsional | API key Google Cloud dengan **YouTube Data API v3** aktif. Tanpa ini, feed AI tidak punya video. |
| `FYP_AI_DAILY_LIMIT` | Opsional | Skill baru per user per hari. Default 5, maksimal 100. |
| `FYP_AI_GLOBAL_DAILY_LIMIT` | Opsional | Skill baru untuk seluruh aplikasi per hari. Default 300. |

Setelah mengubah env, deploy ulang.

Pengaman biaya:

- Pasang **spend limit** bulanan di Anthropic Console (Settings → Limits). Batas harian di aplikasi bukan pengganti batas di sisi provider.
- Batasi API key YouTube hanya untuk YouTube Data API v3. Kuota default 10.000 unit per hari; satu feed memakai satu pencarian (100 unit), jadi sekitar 100 feed per hari.
- Jangan pernah menaruh kedua key di kode, di `NEXT_PUBLIC_*`, atau di chat. Key hanya dibaca di `app/api/skills/generate/route.ts`.

Mengecek pemakaian: `select result, count(*) from public.ai_generations where created_at > now() - interval '1 day' group by 1;`

Mematikan AI sementara: hapus `ANTHROPIC_API_KEY` lalu deploy ulang. Search tetap jalan dengan materi kurasi untuk skill yang termasuk jalur FYP.

## 9. Menambah lowongan nyata

Lowongan ada di `lib/job-listings.ts` dan divalidasi skema `JobListingSchema` (`lib/jobs.ts`). Aturannya:

- Hanya dari pemberi kerja atau mitra yang mengizinkan, atau dari halaman karier resmi yang dikurasi manual. **Jangan scraping** LinkedIn, JobStreet, Glints, atau situs lain.
- Lowongan nyata wajib punya `applyUrl` (https, halaman lamaran resmi) dan `source.url`. Lowongan `sample` dilarang punya link, logo, atau sumber.
- Isi `lastCheckedAt` setiap kali lowongan dicek masih buka. Lowongan yang tidak dicek lebih dari 30 hari ditandai "Mungkin sudah tidak aktif". Lowongan lewat `deadline` atau berstatus `closed` disembunyikan.
- `sponsored: true` hanya menambah label "Bersponsor"; urutannya tidak berubah.
- Lowongan yang tidak lolos skema dibuang dan tidak pernah ditampilkan (`parseListings`).
