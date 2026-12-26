# Simulasi #1 · Junior Data Analyst: Kenapa Revenue Rumah Rapi Turun?

> Dokumen ini dibagikan ke peserta. Salin ke Google Docs atau ekspor ke PDF, lalu bagikan bersama folder data (`sim01-data/`) dengan akses **view only**.
>
> **Ini simulasi latihan.** Perusahaan, orang, dan datanya fiktif. Menyelesaikan simulasi ini bukan pengalaman kerja, bukan magang, dan bukan sertifikasi.

---

## Peranmu

Kamu baru bergabung sebagai **Junior Data Analyst** di tim Commercial Analytics **Rumah Rapi** (perusahaan fiktif), e-commerce perlengkapan rumah yang berjualan lewat website dan aplikasinya sendiri. Rumah Rapi menjual 60 produk di 6 kategori: Dapur, Penyimpanan, Kamar Tidur, Kamar Mandi, Dekorasi, dan Kebersihan. Pelanggannya tersebar di 12 kota.

Di hari kedua, atasanmu mengirim pesan ini:

> **Dimas (Head of Commercial):**
> Hai, selamat bergabung! Langsung ada PR nih 😅
>
> Revenue kita beberapa bulan terakhir turun, dan direksi minta penjelasan di rapat bulanan minggu depan. Aku butuh tahu tiga hal:
> 1. Turunnya seberapa besar, dan datangnya dari mana?
> 2. Kenapa bisa turun?
> 3. Apa yang sebaiknya kita lakukan kuartal depan?
>
> Tim engineering sudah ekspor data order setahun terakhir, aku lampirkan. Ada juga catatan perubahan internal tahun ini, siapa tahu berguna.
>
> Tolong kirim memo singkat yang bisa langsung aku bawa ke direksi ya. Direksi bukan orang data, jadi jangan terlalu teknis. Tapi angkanya harus bisa dipertanggungjawabkan.

---

## Yang perlu kamu jawab

1. **Ukuran dan sumber penurunan.** Seberapa besar revenue turun, dan komponen mana yang paling berkontribusi? Contoh komponen: jumlah order vs nilai per order, pelanggan baru vs lama, kategori, channel akuisisi.
2. **Penyebab.** Apa penyebab yang paling mungkin? Pisahkan dengan jelas mana yang **didukung data** dan mana yang masih **dugaan**. Jelaskan juga hal-hal yang kamu cek tapi ternyata **bukan** penyebab.
3. **Rekomendasi.** Berikan 2–3 tindakan untuk kuartal depan. Untuk setiap tindakan, sebutkan perkiraan dampaknya, risikonya, dan data apa yang perlu dicek berikutnya.

## Definisi yang dipakai di Rumah Rapi

| Istilah | Definisi |
|---|---|
| **Net revenue** | `items_subtotal − discount_amount`, **hanya order berstatus `completed`**. Ongkir (`shipping_fee`) bukan revenue |
| **Order** | Satu baris unik `order_id` di `orders.csv` |
| **AOV** | Net revenue ÷ jumlah order `completed` |
| **Pelanggan baru** | Order pertama pelanggan, yaitu order yang `order_date`-nya sama dengan `signup_date` di `customers.csv` |
| **Pelanggan lama (returning)** | Semua order lain |
| **Periode pembanding** | **Sebelum:** Mei–Juli 2026. **Sesudah:** September–November 2026. Gunakan rata-rata per bulan. (Kamu boleh menambah sudut pandang lain di memo, tapi angka kunci di form submit wajib memakai periode ini) |

Penjelasan setiap kolom ada di `sim01-data/README.md`.

> **Catatan:** data ini diekspor langsung dari sistem. Seperti data sungguhan, kualitasnya belum tentu bersih. Periksa dulu sebelum menghitung, dan tulis di file kerjamu apa saja yang kamu bersihkan beserta alasannya.

---

## Lampiran: Catatan perubahan internal 2026

| Tanggal | Perubahan | Sumber |
|---|---|---|
| 20–21 Mar 2026 | Libur Lebaran. Kampanye Ramadan berjalan Feb–Mar | Marketing |
| 1 Agu 2026 | Batas minimum gratis ongkir naik dari **Rp100.000** menjadi **Rp200.000**. Pengguna baru tetap gratis ongkir untuk order pertama | Operations |
| 1 Sep 2026 | Reorganisasi tim marketing. Alokasi anggaran per channel disesuaikan | Marketing |
| 15 Sep 2026 | Metode bayar **PayLater** diluncurkan | Product |
| 1 Okt 2026 | Gudang baru di **Surabaya** mulai beroperasi, pengiriman ke Jawa Timur lebih cepat | Operations |
| 11 Nov & 12 Des 2026 | Kampanye 11.11 dan 12.12 | Marketing |

Catatan ini dikumpulkan dari beberapa tim dan **belum tentu lengkap**. Tidak semua perubahan di sini berdampak ke revenue.

---

## Yang kamu kirim

| # | Deliverable | Format |
|---|---|---|
| 1 | **Memo untuk Dimas dan direksi**, maksimal 2 halaman **atau** 5 slide, dengan 2–3 grafik | Link Google Docs/Slides/PDF (akses "siapa saja yang punya link bisa melihat") |
| 2 | **File kerja** (query SQL, spreadsheet, atau notebook) yang menunjukkan cara kamu mendapatkan angka-angkanya | Link (Google Sheets, GitHub, Colab, dll.) |
| 3 | **Lima angka kunci** di form submit | Diisi langsung di form |
| 4 | **Refleksi singkat** (maks. 500 karakter): bagian tersulit, dan apa yang akan kamu cek lagi kalau punya waktu lebih | Diisi di form |

**Tidak perlu:** dashboard interaktif, video presentasi, atau desain yang mewah. Yang dinilai adalah isi analisis dan cara kamu menyampaikannya.

### Lima angka kunci (untuk form submit)

Gunakan definisi dan periode di atas. Kalau ada perbedaan kecil karena cara membersihkan data, tetap tulis angkamu sendiri dan jelaskan di file kerja.

1. Rata-rata net revenue per bulan, **Mei–Jul 2026** (Rupiah, angka saja)
2. Rata-rata net revenue per bulan, **Sep–Nov 2026** (Rupiah, angka saja)
3. Perubahan rata-rata **jumlah order** per bulan, Sep–Nov vs Mei–Jul (%)
4. Perubahan **AOV**, Sep–Nov vs Mei–Jul (%)
5. Perubahan rata-rata **jumlah order pelanggan lama (returning)** per bulan, Sep–Nov vs Mei–Jul (%)

---

## Aturan main

- **Tools bebas:** SQL (mis. BigQuery sandbox, DuckDB, SQLite), Google Sheets/Excel, Python/R. Semua bisa dikerjakan dengan tools gratis.
- **Estimasi waktu: 4–6 jam**, boleh dicicil. Tolong catat kira-kira berapa jam yang kamu pakai. Data ini membantu kami memperbaiki simulasinya.
- **Boleh memakai AI** (chatbot, autocomplete), asal **ditulis di form**: dipakai untuk apa dan bagaimana. Ini tidak mengurangi nilai. Yang kami nilai adalah apakah analisismu benar, bisa ditelusuri, dan bisa kamu pertanggungjawabkan.
- Kerjakan sendiri. Diskusi konsep boleh, tapi jangan bertukar file atau angka.
- Kalau ada yang tidak jelas di brief, **anggap kamu sedang bekerja**: buat asumsi yang masuk akal dan tulis asumsinya di memo. Pertanyaan teknis (link rusak, file tidak bisa dibuka) bisa dikirim ke kontak panitia.

## Jadwal kohort 1

| Kapan | Apa |
|---|---|
| Rab, 6 Jan 2027 | Brief dan data dikirim |
| **Rab, 13 Jan 2027, 23.59 WIB** | Batas submit versi 1 (v1) |
| Jum, 15 Jan 2027 | Feedback v1 dikirim (maks. 48 jam setelah batas submit) |
| **Sen, 18 Jan 2027, 23.59 WIB** | Batas submit revisi (v2), opsional tapi sangat disarankan |
| Rab, 20 Jan 2027 | Feedback akhir dan survei penutup |

## Yang kamu dapat

- **Feedback per kriteria** dari reviewer (tim FYP dan praktisi data), dengan rubrik yang sama untuk semua peserta. Rubriknya bisa kamu baca **sebelum mulai**: `04-sim01-rubrik.md`.
- **Satu kesempatan revisi**, dinilai ulang dengan rubrik yang sama, supaya kamu bisa melihat perkembanganmu.
- **Opsional:** studi kasus hasil kerjamu bisa dipajang di portfolio FYP (`for-your-profession.vercel.app/p/...`). Ini hanya dilakukan kalau kamu setuju. Defaultnya privat.

Feedback ini adalah **umpan balik belajar terhadap rubrik FYP**. Feedback ini bukan penilaian resmi atas kompetensi profesionalmu, dan bukan jaminan apa pun dalam proses rekrutmen.
