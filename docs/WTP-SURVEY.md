# Survei Willingness to Pay (WTP) — FYP

Tujuannya mengukur **berapa yang mau dibayar target user untuk FYP Premium, dalam bentuk apa, dan lewat cara bayar apa.** Hasilnya dipakai di bagian model bisnis dan harga di deck.

- **Format:** Google Form, 9 halaman, 27 pertanyaan, ±7–8 menit
- **Bikin formnya otomatis:** jalankan [`scripts/create-wtp-form.gs`](../scripts/create-wtp-form.gs) di Google Apps Script (cara pakai ada di §5)
- **Metode harga:**
  - **Van Westendorp Price Sensitivity Meter** (4 pertanyaan terbuka) untuk rentang harga yang masuk akal
  - **Gabor-Granger** (minat beli di 5 titik harga) untuk kurva permintaan dan harga dengan pendapatan tertinggi

> Fitur Premium yang ditanyakan (review Capstone oleh praktisi, sertifikat, Quest lanjutan, semua jalur) **belum dibangun**. Di form, semuanya disebut sebagai konsep. Titik harga Rp15–99 ribu per bulan adalah asumsi awal tim, jadi ubah di bagian `CONFIG` script kalau perlu.

---

## 1. Target responden

| Segmen | Ciri |
|---|---|
| Mahasiswa | Terutama tingkat akhir, menyiapkan magang atau kerja pertama |
| Fresh graduate | Lulus ≤ 2 tahun, sedang mencari kerja |
| Pekerja muda | Ingin pindah bidang, atau naik level di bidang digital |

Usia inti 18–30 tahun, dan tertarik ke Data Analyst, UI/UX, Digital Marketing, atau Product Manager.

**Jumlah responden:** minimal **100 jawaban lengkap**, dan usahakan **≥ 30 per segmen utama** (mahasiswa, fresh graduate, pekerja) supaya hasil per segmen bisa dibandingkan. Kalau kurang dari itu, sebut hasilnya sebagai indikasi awal, bukan kesimpulan.

**Kanal sebar:** grup angkatan dan himpunan kampus, komunitas bidang (komunitas data, UI/UX, marketing, PM), LinkedIn, Instagram/TikTok tim, career center kampus. Catat dari kanal mana responden datang (misalnya pakai link berbeda per kanal), karena kanal tertentu bisa membuat hasil condong ke satu segmen.

---

## 2. Isi form

Keterangan tipe: **PG** = pilihan ganda (pilih satu), **CB** = checkbox (boleh lebih dari satu), **Skala** = 1–5, **Grid** = tabel pilihan, **Angka** = isian angka, **Teks** = isian bebas. Semua pertanyaan wajib, kecuali yang ditandai *opsional*.

### Halaman 1 — Pembuka

> Halo! Kami tim FYP (For Your Profession), aplikasi belajar karier yang sedang kami kembangkan. Survei ini butuh ±7 menit dan membantu kami menentukan harga yang adil untuk pelajar dan pencari kerja. Tidak ada jawaban benar atau salah. Jawaban bersifat anonim dan hanya dipakai untuk riset ini. Kontak hanya diminta di akhir, dan itu pun opsional.

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| 0 | Kamu bersedia mengisi survei ini? | PG | Ya, saya bersedia → lanjut · Tidak → **selesai** |

### Halaman 2 — Tentang kamu

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| 1 | Berapa usiamu? | PG | < 18 · 18–20 · 21–23 · 24–26 · 27–30 · > 30 |
| 2 | Apa statusmu saat ini? | PG | Mahasiswa tingkat 1–2 · Mahasiswa tingkat akhir · Fresh graduate (lulus ≤ 2 tahun) · Sedang mencari kerja · Bekerja, ingin pindah bidang · Bekerja, ingin naik level di bidang yang sama · Lainnya |
| 3 | Di mana kamu tinggal? | PG | Jabodetabek · Jawa (di luar Jabodetabek) · Sumatera · Kalimantan · Sulawesi · Bali dan Nusa Tenggara · Maluku dan Papua · Luar negeri |
| 4 | Berapa uang saku atau penghasilanmu per bulan? | PG | < Rp1 juta · Rp1–2,5 juta · Rp2,5–5 juta · Rp5–10 juta · > Rp10 juta · Tidak ingin menjawab |
| 5 | Bidang karier apa yang paling kamu minati? | PG | Data Analyst · UI/UX Designer · Digital Marketing · Product Manager · Belum tahu · Lainnya |

### Halaman 3 — Kebiasaan belajar

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| 6 | Rata-rata berapa lama kamu menonton video pendek (TikTok, Reels, Shorts) per hari? | PG | < 30 menit · 30–60 menit · 1–2 jam · 2–3 jam · > 3 jam |
| 7 | Di mana kamu belajar skill karier sekarang? | CB | YouTube · TikTok atau Instagram · Platform kursus online (Dicoding, Coursera, Udemy, dll.) · Bootcamp · Kampus atau organisasi · Buku atau artikel · Belum belajar sama sekali · Lainnya |
| 8 | Dalam 12 bulan terakhir, berapa total uang yang kamu keluarkan untuk belajar skill karier (kursus, bootcamp, sertifikasi, langganan)? | PG | Rp0 · < Rp100 ribu · Rp100–500 ribu · Rp500 ribu–1 juta · Rp1–5 juta · > Rp5 juta |
| 9 | Kalau pernah bayar, untuk apa saja? | CB | Kursus online · Bootcamp · Sertifikasi · Langganan platform belajar · Mentoring atau kelas privat · Buku atau e-book · Belum pernah bayar |
| 10 | Apa yang paling sering bikin kamu berhenti di tengah kursus online? (maks. 2) | CB | Materinya terlalu panjang · Membosankan · Nggak ada target atau deadline · Bingung mulai dari mana · Nggak kelihatan manfaatnya buat kerja · Sibuk · Belum pernah ikut kursus online · Lainnya |

### Halaman 4 — Kenalan dengan FYP

> **FYP (For Your Profession)** adalah aplikasi belajar karier berbentuk feed vertikal seperti TikTok. Setiap kartu berisi materi 1 menit, kuis, atau video dari kreator Indonesia. Kamu mengerjakan **Quest 7 hari** yang berakhir di proyek nyata (**Capstone**), lalu karyamu masuk ke **Skill Portfolio** yang bisa dibagikan ke recruiter lewat satu link. Ada juga **Job Portal** yang langsung membuka lowongan sesuai bidang dan tujuanmu.
> Coba demonya (±1 menit, tanpa daftar): https://for-your-profession.vercel.app/?demo=1

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| 11 | Seberapa menarik konsep FYP buat kamu? | Skala | 1 = Sama sekali tidak menarik … 5 = Sangat menarik |
| 12 | Seberapa berguna fitur-fitur ini buat kamu? | Grid | **Baris:** Materi 1 menit di Feed · Kuis, XP, dan badge · Quest 7 hari dengan tugas praktik · Capstone dan Skill Portfolio publik · Job Portal sesuai tujuan · Urutan materi menyesuaikan levelmu. **Kolom:** Tidak berguna · Kurang berguna · Netral · Berguna · Sangat berguna |
| 13 | Fitur tambahan mana yang paling bikin kamu mau bayar? (maks. 2) | CB | Review karya oleh mentor atau praktisi · Sertifikat terverifikasi · Semua jalur karier dan Quest lanjutan · Rekomendasi atau referral ke perusahaan · Kelas live atau komunitas · Tanpa iklan · Tidak ada, saya hanya mau yang gratis · Lainnya |

### Halaman 5 — Harga FYP Premium (Van Westendorp)

> Bayangkan **FYP Premium**: semua jalur karier, Quest lanjutan, review Capstone oleh praktisi, dan sertifikat. Jawab dalam **Rupiah per bulan**. Tulis angka saja, contoh: 25000.

| # | Pertanyaan | Tipe |
|---|---|---|
| 14 | Di harga berapa per bulan FYP Premium terasa **terlalu murah**, sampai kamu ragu kualitasnya? | Angka (0–5.000.000) |
| 15 | Di harga berapa per bulan FYP Premium terasa **murah**, alias worth it? | Angka |
| 16 | Di harga berapa per bulan FYP Premium **mulai terasa mahal**, tapi masih kamu pertimbangkan? | Angka |
| 17 | Di harga berapa per bulan FYP Premium **terlalu mahal**, sampai kamu pasti tidak beli? | Angka |

### Halaman 6 — Kemungkinan berlangganan (Gabor-Granger)

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| 18 | Seberapa mungkin kamu berlangganan FYP Premium di harga ini? | Grid | **Baris:** Rp15.000/bulan · Rp29.000/bulan · Rp49.000/bulan · Rp79.000/bulan · Rp99.000/bulan. **Kolom:** Pasti tidak · Mungkin tidak · Ragu-ragu · Mungkin ya · Pasti ya |

### Halaman 7 — Cara bayar

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| 19 | Model harga mana yang paling cocok buat kamu? | PG | Gratis dengan iklan · Gratis, fitur Premium berlangganan bulanan · Langganan tahunan (lebih hemat) · Bayar sekali per jalur atau Quest · Bayar per review karya · Lainnya |
| 20 | Kalau ada pilihan **bayar sekali untuk satu Quest lengkap** (7 hari, review Capstone, sertifikat), berapa harga yang masih masuk akal? | PG | < Rp25 ribu · Rp25–50 ribu · Rp50–100 ribu · Rp100–200 ribu · > Rp200 ribu · Saya tidak akan bayar |
| 21 | Siapa yang kemungkinan membayar? | CB | Saya sendiri · Orang tua atau keluarga · Kantor · Kampus atau beasiswa · Lainnya |
| 22 | Metode pembayaran apa yang paling sering kamu pakai? | CB | QRIS · GoPay · OVO · DANA · ShopeePay · Transfer bank atau virtual account · Kartu kredit atau debit · Pulsa · Lainnya |

### Halaman 8 — Penutup

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| 23 | Apa alasan utama kamu mungkin **tidak** mau bayar? | CB | Konten gratis sudah banyak · Belum yakin kualitasnya · Uang terbatas · Belum ada bukti membantu dapat kerja · Lebih suka bayar sekali daripada langganan · Tidak ada, saya mau bayar · Lainnya |
| 24 | Apa yang bikin kamu lebih mau bayar untuk FYP? *(opsional)* | Teks panjang | — |
| 25 | Boleh kami hubungi untuk uji coba FYP atau wawancara 15 menit? | PG | Ya, boleh → halaman 9 · Tidak → **selesai** |

### Halaman 9 — Kontak (hanya kalau Q25 = Ya)

| # | Pertanyaan | Tipe |
|---|---|---|
| 26 | Email atau nomor WhatsApp *(opsional)*. Hanya dipakai tim FYP untuk menghubungi soal uji coba atau wawancara, tidak dibagikan ke pihak lain, dan dihapus setelah riset selesai. | Teks pendek |

**Pesan setelah kirim:** "Terima kasih! Jawabanmu sangat membantu kami membuat FYP yang terjangkau dan berguna. Kalau penasaran, coba demonya: https://for-your-profession.vercel.app/?demo=1"

---

## 3. Cara membaca hasil

### 3.1 Bersihkan data dulu
- Buang jawaban yang tidak bersedia (Q0 = Tidak). Jawaban seperti ini otomatis berhenti di halaman 1.
- **Van Westendorp:** buang responden yang jawabannya tidak urut. Syaratnya `terlalu murah ≤ murah ≤ mulai mahal ≤ terlalu mahal`.
- Tandai angka yang tidak masuk akal, misalnya 1 (mungkin maksudnya Rp1 juta) atau 5.000.000. Diskusikan dulu, jangan langsung dibuang diam-diam.
- Laporkan jumlah jawaban sebelum dan sesudah dibersihkan.

### 3.2 Van Westendorp (Q14–Q17)
1. Untuk setiap harga *p* (misalnya kelipatan Rp5.000), hitung persentase responden yang:
   - menganggap *p* **terlalu murah** (jawaban Q14 ≥ *p*)
   - menganggap *p* **murah** (Q15 ≥ *p*)
   - menganggap *p* **mulai mahal** (Q16 ≤ *p*)
   - menganggap *p* **terlalu mahal** (Q17 ≤ *p*)
2. Gambar keempat kurva di satu grafik. Dua kurva "murah" menurun, dua kurva "mahal" naik.
3. Titik potong yang dibaca:
   - **Batas bawah rentang harga (PMC):** "terlalu murah" berpotongan dengan "tidak murah" (100% − murah).
   - **Batas atas rentang harga (PME):** "terlalu mahal" berpotongan dengan "tidak mahal" (100% − mulai mahal).
   - **Harga optimal (OPP):** "terlalu murah" berpotongan dengan "terlalu mahal".
   - **Harga netral (IPP):** "murah" berpotongan dengan "mulai mahal".
4. Hasilnya **rentang harga yang bisa diterima** (PMC–PME), dengan satu atau dua kandidat harga di dalamnya (OPP, IPP).

### 3.3 Gabor-Granger (Q18)
1. Untuk setiap titik harga, hitung % responden yang menjawab **Pasti ya** dan % yang menjawab **Mungkin ya + Pasti ya**.
2. **Indeks pendapatan** = harga × % Pasti ya. Titik harga dengan indeks tertinggi adalah kandidat harga dengan pendapatan maksimal.
3. Bandingkan dengan rentang Van Westendorp. Harga yang masuk di kedua hasil adalah kandidat terkuat.

> Minat beli yang dinyatakan di survei biasanya **lebih tinggi** dari pembelian nyata. Pakai "Pasti ya" sebagai angka utama (konservatif), dan "Mungkin ya + Pasti ya" sebagai batas atas. Jangan klaim konversi pasti dari survei ini.

### 3.4 Pertanyaan pendukung
- **Q8 + Q9:** berapa yang **sudah** dikeluarkan target user untuk belajar. Ini bukti nyata, lebih kuat daripada niat.
- **Q12 + Q13:** fitur mana yang layak gratis dan mana yang layak dijadikan Premium.
- **Q19 + Q20:** langganan atau bayar sekali per Quest, dan harga per Quest yang masuk akal.
- **Q21 + Q22:** siapa yang membayar, dan metode bayar apa yang wajib ada (misalnya QRIS atau e-wallet).
- **Q23:** keberatan utama yang harus dijawab di pitch dan di produk.

### 3.5 Potong per segmen
Bandingkan hasil harga per **status (Q2)**, **penghasilan (Q4)**, dan **bidang (Q5)**. Kalau mahasiswa dan pekerja sangat berbeda, itu bahan untuk harga pelajar atau paket B2B (kampus atau kantor yang membayar, lihat Q21).

### 3.6 Yang dibawa ke deck
- Jumlah responden dan profilnya, termasuk persentase per segmen
- Rentang harga yang bisa diterima dan harga yang dipilih, beserta alasannya
- Grafik Van Westendorp dan kurva Gabor-Granger
- 2–3 fitur Premium paling bernilai, dan keberatan utama beserta jawabannya
- Model harga yang dipilih (misalnya freemium + langganan bulanan), dengan metode bayar utama

---

## 4. Etika dan data pribadi

- Survei anonim secara default. Email Google responden **tidak** dikumpulkan.
- Kontak (Q26) opsional dan hanya diminta dari yang bersedia. Simpan terpisah dari jawaban kalau hasilnya dibagikan, lalu hapus setelah riset selesai.
- Jangan tampilkan jawaban individual atau kontak di deck. Tampilkan angka agregat saja.
- Responden di bawah 18 tahun tetap bisa mengisi, tapi jangan minta kontak mereka. Kalau perlu, tambahkan logika yang melewati Q25 untuk usia < 18.

---

## 5. Membuat Google Form-nya

1. Buka https://script.google.com dengan akun Google tim, lalu klik **New project**.
2. Hapus isi editor, lalu tempel seluruh isi [`scripts/create-wtp-form.gs`](../scripts/create-wtp-form.gs).
3. Kalau perlu, ubah bagian `CONFIG` di atas: judul, link demo, titik harga.
4. Pilih fungsi `createWtpForm`, lalu klik **Run**. Google akan meminta izin membuat Form dan Spreadsheet di akunmu. Izin ini diberikan di layar Google sendiri.
5. Buka **Execution log**. Di sana ada link **edit**, **link isi untuk responden**, dan **spreadsheet jawaban**.
6. Cek form-nya sekali dengan mengisi sendiri, lalu hapus jawaban uji itu di tab **Responses** sebelum disebar.

Setiap kali script dijalankan, dibuat form **baru**. Kalau ingin mengubah form setelah mulai disebar, ubah langsung di Google Forms supaya jawaban yang sudah masuk tidak terpisah.
