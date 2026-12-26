# Paket Concierge MVP · Simulasi #1 Junior Data Analyst

Paket ini dipakai untuk menjalankan **Fase 1 (validasi masalah)** dan **Fase 2 (concierge MVP)** dari `docs/STRATEGY-REPORT.md`. Semuanya bisa dijalankan **tanpa mengubah kode aplikasi**: Drive + Google Forms + WhatsApp/email + app FYP yang sudah ada (Capstone → `/p/[slug]`).

> ⚠️ **Repo GitHub ini publik.** Kunci jawaban dan generator data ada di `concierge/private/`, yang sudah di-`.gitignore`. Jangan pindahkan isinya ke luar folder itu, jangan di-commit, dan bagikan ke reviewer hanya lewat Drive dengan akses terbatas.

## Isi paket

| File | Untuk | Publik? |
|---|---|---|
| `01-panduan-wawancara.md` | Wawancara 10 mahasiswa + 10 fresh grad + 5 praktisi, template catatan, aturan tally | Ya |
| `02-template-pesan.md` | Pesan rekrutmen, kickoff, pengingat, feedback, penawaran simulasi #2, undangan praktisi, discovery CDC | Ya |
| `03-sim01-brief.md` | **Brief untuk peserta** (kasus Rumah Rapi, fiktif) | Ya, dibagikan ke peserta |
| `04-sim01-rubrik.md` | **Rubrik untuk peserta** (5 kriteria × 4 level) | Ya, dibagikan ke peserta |
| `05-template-feedback.md` | Template dokumen feedback per peserta | Ya |
| `06-tracking-dan-keputusan.md` | Kolom tracking, metrik, threshold internal, protokol uji bayar, aturan keputusan | Ya |
| `sim01-data/` | **Data peserta** (5 CSV + kamus data) | Ya, dibagikan ke peserta |
| `templates/tracking-peserta.csv` | Header sheet tracking (impor ke Google Sheets) | Ya |
| `templates/tally-wawancara.csv` | Header sheet tally wawancara | Ya |
| `../scripts/create-concierge-forms.gs` | Apps Script: form pendaftaran, form submit, survei penutup (masing-masing dengan sheet sendiri) | Ya |
| `private/sim01-kunci-jawaban.md` | **Kunci jawaban + panduan reviewer + anchor rubrik spesifik kasus** | **Tidak** |
| `private/sim01-answer-key.json` | Angka lengkap dari generator | **Tidak** |
| `private/generate-sim01-data.mjs` | Generator data sintetis (deterministik, seed `20260801`) | **Tidak** |
| `private/check-sim01.mjs` | Solusi acuan: menghitung ulang semua angka dari CSV | **Tidak** |

## Jadwal

| Tanggal | Kegiatan | Bahan |
|---|---|---|
| Sab 26 – Sen 28 Des | Kirim undangan wawancara dan undangan praktisi. Jalankan `create-concierge-forms.gs`. Buka pendaftaran kohort | 01, 02 §1 & §9, script |
| Min 27 Des – Min 10 Jan | 25 wawancara. Isi tally | 01, `templates/tally-wawancara.csv` |
| Paling lambat 30 Des | Deck: framing hipotesis + rencana validasi (bukan klaim) | `docs/STRATEGY-REPORT.md` §17–18 |
| Sab 2 – Sen 4 Jan | **Pilot** dengan 3 orang (versi singkat). Kalibrasi rubrik dengan 2 reviewer (Sen 4 Jan). Perbaiki brief/rubrik kalau perlu | 03, 04, private |
| Rab 6 Jan | Kickoff kohort 1 (15–30 peserta) | 02 §4 |
| Rab 13 Jan 23.59 | Batas submit v1 | form submit |
| Kam 14 – Jum 15 Jan | Review (2 reviewer) dan kirim feedback v1 | 05, private |
| Sen 18 Jan 23.59 | Batas revisi v2 | form submit |
| Sel 19 – Rab 20 Jan | Review v2, kirim feedback akhir + survei penutup | 05, 02 §7, form survei |
| Rab 20 – Sen 25 Jan | Penawaran simulasi #2 (uji bayar). Discovery 2–3 CDC | 02 §8 & §10, 06 |
| Sel 26 Jan | Rekap metrik dan putuskan langkah berikutnya | 06 |
| Rab 27 – Kam 28 Jan | Pitch dengan data nyata kohort 1 | 06 "Untuk pitch" |

## Checklist persiapan

- [ ] Rekrut 2–3 praktisi reviewer (02 §9). Kirim rubrik untuk dikritik
- [ ] Jalankan `scripts/create-concierge-forms.gs` (project Apps Script **baru**). Simpan link form dan sheet
- [ ] Buat folder Drive peserta (**view only**): brief (PDF/Docs dari `03`), rubrik (`04`), folder `sim01-data/` (CSV + README)
- [ ] Buat folder Drive reviewer (**akses terbatas**): isi `private/`, template feedback, sheet tracking
- [ ] Impor `templates/tracking-peserta.csv` ke Google Sheets
- [ ] Cek nama "Rumah Rapi" tidak bentrok dengan merek nyata. Kalau bentrok, ganti di brief dan README data
- [ ] Siapkan cara menerima pembayaran (QRIS/payment link/transfer) dan teks refund **sebelum** 20 Jan
- [ ] Tentukan apa itu simulasi #2 dan tanggal kirimnya, sebelum penawaran dikirim (02 §8). Jangan menjual sesuatu yang tidak bisa dikirim
- [ ] Pilot 3 orang → cek waktu pengerjaan, kejelasan brief, agreement reviewer

## Data simulasi

Data di `sim01-data/` dibuat oleh `private/generate-sim01-data.mjs` dengan seed tetap, jadi hasilnya selalu sama:

```powershell
node concierge/private/generate-sim01-data.mjs
```

```powershell
node concierge/private/check-sim01.mjs
```

Script pertama menulis ulang CSV dan `private/sim01-answer-key.json`. Script kedua menghitung ulang angka kunci dari CSV sebagai cek silang. Kalau seed atau skenario diubah, **perbarui angka di `private/sim01-kunci-jawaban.md`**.

Ukuran data: 15.404 baris order (termasuk duplikat dan order uji), 25.868 baris item, 12.475 pelanggan, 60 produk, 36 baris belanja iklan. Semuanya bisa dibuka di Google Sheets.

## Batasan klaim (berlaku untuk semua materi)

Simulasi ini adalah **latihan dengan data fiktif**. Hasilnya adalah **umpan balik belajar terhadap rubrik FYP**, bukan pengalaman kerja, magang, sertifikasi, atau jaminan apa pun dalam rekrutmen. Hasil kohort dengan 15–30 orang adalah **sinyal arah**, bukan bukti product-market fit.
