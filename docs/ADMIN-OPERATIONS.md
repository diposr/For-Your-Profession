# FYP: Panduan Operasional Admin

Untuk pengelola FYP: menerapkan migrasi, membuat kohort kampus, memberi akses beta, dan membaca metrik. Semua langkah SQL dijalankan di **SQL editor Supabase**, yang berjalan sebagai admin. Tidak ada service key di aplikasi atau di browser.

> Urutan wajib: **staging dulu, baru produksi.** Migrasi `20261226000000_job_discovery_mvp.sql` belum diterapkan di mana pun.

## 1. Menerapkan migrasi

1. Buat atau buka project Supabase **staging**, bukan project produksi.
2. Pastikan migrasi sebelumnya (`20261225000000_portfolio_mvp.sql`) sudah ada. Migrasi baru memakai fungsi `set_updated_at()` dari sana.
3. Jalankan isi `supabase/migrations/20261226000000_job_discovery_mvp.sql`.
4. Jalankan `supabase/tests/job_discovery_mvp_check.sql`. Hasil terakhir harus `ALL CHECKS PASSED`. Skrip ini berakhir dengan `ROLLBACK`, jadi tidak meninggalkan data. Bila sebuah cek gagal, jalankan `rollback;` lalu perbaiki sebelum lanjut.
5. Arahkan preview deployment ke staging, lalu coba alurnya: login, isi kode kampus, buka Feed, dan pastikan event masuk (`select name, count(*) from analytics_events group by 1;`).
6. Baru setelah itu terapkan ke produksi, dengan persetujuan pemilik project.

Sebelum migrasi diterapkan, aplikasi tetap jalan: event diterima lalu dibuang, kotak kode kampus di Progres menampilkan "Status akses belum bisa dimuat" (dan "Fitur kode kampus belum aktif" bila kode dikirim), dan semua pengguna berada di tingkat gratis.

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

## 8. Menambah lowongan nyata

Lowongan ada di `lib/job-listings.ts` dan divalidasi skema `JobListingSchema` (`lib/jobs.ts`). Aturannya:

- Hanya dari pemberi kerja atau mitra yang mengizinkan, atau dari halaman karier resmi yang dikurasi manual. **Jangan scraping** LinkedIn, JobStreet, Glints, atau situs lain.
- Lowongan nyata wajib punya `applyUrl` (https, halaman lamaran resmi) dan `source.url`. Lowongan `sample` dilarang punya link, logo, atau sumber.
- Isi `lastCheckedAt` setiap kali lowongan dicek masih buka. Lowongan yang tidak dicek lebih dari 30 hari ditandai "Mungkin sudah tidak aktif". Lowongan lewat `deadline` atau berstatus `closed` disembunyikan.
- `sponsored: true` hanya menambah label "Bersponsor"; urutannya tidak berubah.
- Lowongan yang tidak lolos skema dibuang dan tidak pernah ditampilkan (`parseListings`).
