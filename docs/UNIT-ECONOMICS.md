# FYP: Kerangka Unit Economics

> **Belum ada angka nyata di dokumen ini.** FYP belum punya pendapatan, data biaya akuisisi (CAC), nilai umur pelanggan (LTV), retensi, maupun hasil uji kemauan membayar. Semua sel bertanda **"Belum diketahui"** harus diisi dari data sungguhan, bukan perkiraan. Harga Rp19.000 / Rp29.000 / Rp39.000 adalah **titik uji** yang bisa diubah lewat env `NEXT_PUBLIC_FYP_PACK_PRICES`, bukan harga yang sudah tervalidasi.

Dua model dihitung terpisah karena pembeli, biaya, dan siklusnya berbeda.

---

## 1. B2C: FYP Job Ready Pack (sekali bayar, 14 hari)

### Rumus

```
Margin kontribusi per paket = Harga − Biaya pembayaran − Biaya layanan per pengguna − Biaya dukungan − Cadangan refund
CAC per pembeli            = Biaya akuisisi channel ÷ Jumlah pembeli dari channel itu
Paket untuk balik modal CAC = CAC ÷ Margin kontribusi per paket
```

Karena paketnya sekali bayar (tanpa langganan), LTV pada awalnya ≈ margin satu paket, ditambah pembelian ulang **bila nanti terbukti ada**.

### Komponen yang perlu diisi

| Komponen | Status | Cara mendapatkan datanya |
|---|---|---|
| Harga yang benar-benar dibayar | Belum diketahui | Penjualan nyata setelah ada pembayaran. Pilihan di layar paket (`pricing_option_selected`) hanya **minat**. |
| Biaya payment gateway per transaksi | Belum diketahui | Tarif resmi provider yang dipilih (QRIS, VA, e-wallet berbeda-beda) |
| Biaya review praktisi per pengguna | Belum diketahui | Jam review per tantangan × tarif praktisi yang disepakati. Ukur saat program concierge. |
| Biaya review CV per pengguna | Belum diketahui | Sama seperti di atas |
| Biaya pembuatan paket tantangan | Belum diketahui | Jam pembuatan konten ÷ jumlah pembeli yang memakainya |
| Waktu dukungan per pembeli | Belum diketahui | Catat pertanyaan dan waktu respons saat beta |
| Refund | Belum diketahui | Kebijakan refund dan tingkat refund nyata |
| Infrastruktur per pengguna aktif | Belum diketahui | Tagihan Supabase dan Vercel ÷ pengguna aktif bulanan |
| CAC per channel | Belum diketahui | Biaya kampanye ÷ pembeli. Funnel per channel di `metrics.sql` #3. |
| Konversi lihat paket → beli | Belum diketahui | `job_ready_pack_viewed` → pembelian nyata |

### Yang bisa diukur sekarang (tanpa pembayaran)

- Berapa pengguna yang membuka layar paket (`job_ready_pack_viewed`).
- Distribusi pilihan harga dan "Belum tertarik" (`pricing_option_selected`).
- Hasil survei WTP (`docs/WTP-SURVEY.md`), bila sudah dikumpulkan. Hasilnya belum ada di repo.
- Biaya waktu review per peserta selama program concierge (`concierge/06-tracking-dan-keputusan.md`).

Minat yang dinyatakan biasanya lebih tinggi daripada pembelian nyata. Jangan pakai angka minat sebagai angka konversi.

---

## 2. B2B2C: Program kampus / institusi (model utama jangka panjang)

### Rumus

```
Pendapatan per kohort       = Nilai kontrak (per kohort atau per kursi × kursi)
Biaya per kohort            = Onboarding + Kustomisasi konten + Pelaporan + Dukungan + Review praktisi (bila termasuk) + Infrastruktur
Margin per kohort           = Pendapatan per kohort − Biaya per kohort
Biaya akuisisi institusi    = Waktu dan biaya penjualan ÷ Institusi yang menandatangani
```

### Komponen yang perlu diisi

| Komponen | Status | Cara mendapatkan datanya |
|---|---|---|
| Bentuk harga (per kohort / per kursi / per semester) | Belum diketahui | Wawancara pengelola karier kampus |
| Nilai kontrak | Belum diketahui | Penawaran dan kontrak nyata |
| Jumlah kursi per kohort | Belum diketahui | Data pilot |
| Tingkat aktivasi anggota | Belum diketahui | `metrics.sql` #8 (`activated_members ÷ members`) |
| Anggota aktif mingguan | Belum diketahui | `metrics.sql` #8 (`active_last_7d`) |
| Waktu onboarding kampus | Belum diketahui | Catat jam per pilot |
| Biaya pelaporan untuk kampus | Belum diketahui | Saat ini belum ada dasbor kampus; laporan dibuat manual dari SQL |
| Lama siklus penjualan | Belum diketahui | Catat dari kontak pertama sampai tanda tangan |
| Perpanjangan kontrak | Belum diketahui | Setelah kohort pertama selesai |

### Yang sudah didukung aplikasi

- Kode undangan kampus, kuota anggota, masa akses (`cohorts`, `join_cohort`).
- Hak akses `campus_access` yang tercatat di audit log.
- Event `cohort_joined` dan `cohort_activated`, serta query per kohort.

Yang belum ada: dasbor untuk pihak kampus, penagihan, dan kontrak. Laporan untuk kampus saat ini harus dibuat manual oleh admin.

---

## 3. Pemberi kerja (nanti)

Lowongan bersponsor hanya didukung di struktur data (`sponsored`) dan diberi label. Sponsor **tidak** menaikkan urutan. Belum ada model harga atau penjualan ke pemberi kerja. Model ini baru masuk akal setelah ada audiens yang relevan dan terukur.

---

## Checklist sebelum mengklaim angka di pitch

- [ ] Angka diambil dari query `metrics.sql` atau dokumen sumber, lengkap dengan tanggal dan jumlah sampel.
- [ ] Minat harga tidak disebut sebagai penjualan.
- [ ] Browser unik (`anon_id`) tidak disebut sebagai "orang".
- [ ] Data mode demo tidak dihitung (memang tidak dikirim).
