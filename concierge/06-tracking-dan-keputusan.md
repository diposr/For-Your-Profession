# Tracking, Metrik & Aturan Keputusan

Satu sheet tracking per kohort. Header siap impor ada di `templates/tracking-peserta.csv` (Google Sheets → File → Import → Upload). Jawaban form pendaftaran, submit, dan survei masuk ke sheet masing-masing (dibuat oleh `scripts/create-concierge-forms.gs`). Salin data yang dibutuhkan ke sheet tracking dengan email sebagai kunci.

## Kolom sheet tracking

| Kolom | Isi |
|---|---|
| `peserta_id` | P01, P02, … (pakai ID ini di semua catatan, bukan nama) |
| `sumber` | dari mana mereka mendaftar (IG, LinkedIn, grup kampus, wawancara, dll.) |
| `status_screening` | diterima / waitlist / tidak sesuai |
| `konfirmasi_ikut` | ya/tidak (balasan "OK") |
| `v1_submit_at` | timestamp form, kosong kalau tidak submit |
| `jam_pengerjaan` | dari form |
| `pakai_ai` | ya/tidak + ringkas untuk apa |
| `k1_ok` … `k5_ok` | TRUE/FALSE vs kunci (toleransi di panduan reviewer) |
| `v1_A_r1` … `v1_E_r1` | level per kriteria, reviewer 1 |
| `v1_A_r2` … `v1_E_r2` | level per kriteria, reviewer 2 (diisi **sebelum** diskusi) |
| `v1_A` … `v1_E` | level final (konsensus) |
| `feedback_v1_sent_at` | timestamp |
| `v2_submit_at` | kosong kalau tidak revisi |
| `v2_A` … `v2_E` | level final v2 |
| `feedback_akhir_sent_at` | timestamp |
| `survei_kegunaan` | 1–5 |
| `survei_perubahan_konkret` | ya/tidak: apakah peserta bisa menyebut perubahan konkret untuk tes berikutnya |
| `survei_rekomendasi_0_10` | 0–10 |
| `izin_publikasi` | ya/tidak |
| `praktisi_layak_wawancara` | ya/tidak ("Mau membahas ini di wawancara?") |
| `tawaran_s2_dikirim_at` | timestamp |
| `bayar_s2` | ya/tidak |
| `bayar_jumlah` · `bayar_at` · `bayar_metode` | |
| `refund_status` | - / diminta / dikembalikan |
| `alasan_tidak_lanjut` | kalau tidak submit / tidak bayar |
| `catatan` | |

## Metrik kohort

| Metrik | Rumus | Threshold internal (bukan benchmark) |
|---|---|---|
| Completion | peserta submit v1 ÷ peserta konfirmasi ikut | **≥ 50%** |
| Waktu pengerjaan | median `jam_pengerjaan` | **≤ 6 jam** (kalau lebih, sederhanakan kasus) |
| Agreement reviewer | % pasangan skor (r1 vs r2) yang selisihnya ≤ 1 level, dari semua kriteria | **≥ 80%** (kalau kurang, perbaiki anchor rubrik) |
| Kegunaan | % `survei_kegunaan` 4–5 **dan** `survei_perubahan_konkret` = ya | **≥ 60%** |
| Pemanfaatan feedback | peserta submit v2 ÷ penerima feedback v1 | **≥ 40%** |
| Peningkatan | rata-rata kenaikan level v1 → v2, minimal di 2 kriteria | **≥ +1 level** |
| Kualitas artefak | % finisher dengan `praktisi_layak_wawancara` = ya | **≥ 50%** |
| **Uji bayar** | peserta `bayar_s2` = ya ÷ peserta submit v1 | **≥ 20%** lanjut · 10–20% ubah tawaran · **< 10%** B2C dipertanyakan |

Dengan 15–30 peserta, hasil ini adalah **sinyal arah**, bukan bukti statistik. Laporkan angka mentah ("6 dari 22"), bukan hanya persentase.

## Protokol uji bayar (simulasi #2)

1. **Yang dihitung hanya uang yang benar-benar masuk.** "Mau", klik, dan jawaban survei tidak dihitung.
2. Tawarkan ke **semua** peserta yang submit v1, dengan pesan yang sama (`02-template-pesan.md` §8), setelah survei penutup. Dengan begitu jawaban survei tidak terpengaruh tawaran.
3. **Satu harga untuk satu kohort.** Jangan memberi diskon personal. Kalau ingin menguji dua harga, lakukan di kohort yang berbeda.
4. **Jujur dan bisa dibatalkan:** sebutkan bahwa simulasi #2 sedang disiapkan, tanggal kirim, dan refund penuh. Tanpa hitung mundur palsu atau "sisa 2 slot".
5. Simpan bukti bayar di folder privat. Catat di sheet. Kirim konfirmasi.
6. **Wajib ditepati:** kirim simulasi #2 sesuai tanggal, atau refund penuh tanpa diminta.
7. Rekening, QRIS, atau payment link disiapkan sendiri oleh tim. Catat juga kebutuhan badan usaha dan pajak, yang belum dicek di laporan strategi.

## Aturan keputusan setelah kohort 1 (26 Jan 2027)

| Hasil | Keputusan |
|---|---|
| Completion, kegunaan, dan uji bayar lolos threshold | Lanjut ke **Fase 3 (Product MVP)**: otomasi alur simulasi di app (`docs/STRATEGY-REPORT.md` §8.2, §9.2) |
| Completion dan kegunaan lolos, uji bayar < 10% | Nilai ada, model B2C belum. Uji **B2B** (pilot CDC) atau **Concept D** (review proyek sendiri) |
| Completion < 50% | Kasus terlalu berat atau terlalu panjang. Sederhanakan, lalu ulangi dengan kohort kecil |
| Kegunaan rendah walaupun completion tinggi | Feedback kurang berguna. Perbaiki format feedback dan rubrik sebelum apa pun |
| Agreement reviewer < 80% | Rubrik belum bisa diandalkan. Perbaiki anchor sebelum menambah peserta, apalagi sebelum mencoba AI |

## Untuk pitch 27–28 Jan

Sajikan angka apa adanya (termasuk yang buruk), plus **apa yang dipelajari** dan **keputusan berikutnya**. Contoh format:
> "22 orang ikut, 14 submit (64%), median 5 jam. 9 dari 14 merevisi. 4 dari 14 membayar simulasi #2 dengan uang sungguhan. Artinya: …"

Jangan menyebut ini sebagai bukti product-market fit.
