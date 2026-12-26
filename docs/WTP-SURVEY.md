# Survei Willingness to Pay (WTP) — FYP

Survei ini menjawab empat pertanyaan bisnis untuk deck:
1. Siapa target kita?
2. Apa masalahnya?
3. Fitur apa yang bernilai?
4. Berapa harga yang bersedia mereka pertimbangkan?

- **Format:** Google Form anonim, 8 halaman pertanyaan + layar konfirmasi, **26 pertanyaan**. Targetnya ±7–9 menit; ukur ulang setelah uji coba.
- **Form kontak terpisah:** pendaftaran wawancara atau pilot, tidak terhubung dengan jawaban survei (§4)
- **Bikin kedua form otomatis:** jalankan [`scripts/create-wtp-form.gs`](../scripts/create-wtp-form.gs) di Google Apps Script (§7)
- **Metode harga:**
  - **Van Westendorp Price Sensitivity Meter** (Q14–Q17) untuk rentang harga yang bisa diterima
  - **Price-point Purchase Intention Test** (Q18) untuk niat beli di 5 titik harga

> **Prinsip:** hasil survei ini adalah **bukti niat beli, bukan bukti pembelian.** Jangan presentasikan sebagai "orang sudah mau beli". Bukti transaksi harus datang dari eksperimen pilot berbayar.

> Semua manfaat Premium yang ditanyakan masih **konsep** yang sedang divalidasi, dan form menyatakannya dengan jelas. Titik harga Rp15–99 ribu per bulan adalah asumsi tim, bisa diubah di bagian `CONFIG` script.

### Revisi v2 (26 Des 2026)

| Bagian | Perubahan |
|---|---|
| Q4 | Uang saku/penghasilan diganti **anggaran bulanan untuk belajar skill** |
| Q10A | **Baru:** perilaku setelah belajar, untuk menguji value Learn → Build → Prove |
| Q11 | Ketertarikan diganti **kemungkinan memakai FYP dalam 30 hari** kalau gratis |
| Q13 | Manfaat Premium dirumuskan ulang dan ditandai sebagai konsep. Tidak lagi memakai istilah "sertifikat terverifikasi". |
| Halaman 5 | Definisi FYP Premium diperjelas sebelum pertanyaan harga |
| Q14–Q17 | Redaksi dirapikan. **Rumus PME di analisis dikoreksi** (§3.2). |
| Q18 | Redaksi diganti. Metode disebut **Price-point Purchase Intention Test**, bukan Gabor-Granger. |
| Q20 | Paket sekali bayar diganti **7-Day Career Proof Sprint**, tanpa review dan sertifikat |
| Q21 | Checkbox diganti **satu pembayar utama** |
| Q25–Q26 | Kontak **dipindah ke form terpisah**, link muncul setelah kirim |

---

## 1. Target responden

| Segmen | Ciri |
|---|---|
| Mahasiswa | Terutama tingkat akhir, menyiapkan magang atau kerja pertama |
| Fresh graduate | Lulus ≤ 2 tahun, sedang mencari kerja |
| Pekerja muda | Ingin pindah bidang, atau naik level di bidang digital |

Usia inti 18–30 tahun, dan tertarik ke Data Analyst, UI/UX, Digital Marketing, atau Product Manager.

**Jumlah responden:** minimal **100 jawaban lengkap**, dan usahakan **≥ 30 per segmen utama** (mahasiswa, fresh graduate, pekerja) supaya hasil per segmen bisa dibandingkan. Kalau kurang dari itu, sebut hasilnya sebagai indikasi awal, bukan kesimpulan.

**Kanal sebar:** grup angkatan dan himpunan kampus, komunitas bidang (data, UI/UX, marketing, PM), LinkedIn, Instagram/TikTok tim, career center kampus. Catat dari kanal mana responden datang (misalnya pakai link berbeda per kanal), karena kanal tertentu bisa membuat hasil condong ke satu segmen.

Survei ini **hanya** untuk calon pengguna individu. Pembeli institusi divalidasi lewat wawancara (§5).

---

## 2. Isi form utama

Keterangan tipe: **PG** = pilihan ganda (pilih satu), **CB** = checkbox (boleh lebih dari satu), **Skala** = 1–5, **Grid** = tabel pilihan, **Angka** = isian angka, **Teks** = isian bebas. Semua pertanyaan wajib, kecuali yang ditandai *opsional*.

| Halaman | Isi | Jumlah |
|---|---|---|
| 1 | Persetujuan survei | 1 |
| 2 | Profil responden | 5 |
| 3 | Kebiasaan dan perilaku belajar | 6 |
| 4 | Pengenalan dan evaluasi FYP | 3 |
| 5 | Sensitivitas harga (Van Westendorp) | 4 |
| 6 | Niat beli di lima harga | 1 grid |
| 7 | Model dan metode pembayaran | 4 |
| 8 | Alasan tidak membeli dan masukan | 2 |
| 9 | Layar konfirmasi setelah kirim, berisi link ke form kontak terpisah | 1 pesan |

### Halaman 1 — Pembuka

> Halo! Kami tim FYP (For Your Profession), aplikasi belajar karier yang sedang kami kembangkan. Survei ini butuh ±7–9 menit dan membantu kami menentukan harga yang adil untuk pelajar dan pencari kerja. Tidak ada jawaban benar atau salah.
> Survei ini **anonim**: kami tidak meminta nama, email, atau nomor HP. Kalau mau ikut wawancara atau uji coba, ada form terpisah setelah kamu mengirim jawaban, dan form itu tidak terhubung dengan jawaban survei ini.

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| 0 | Kamu bersedia mengisi survei ini? | PG | Ya, saya bersedia → lanjut · Tidak → **selesai** |

### Halaman 2 — Tentang kamu

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| 1 | Berapa usiamu? | PG | < 18 · 18–20 · 21–23 · 24–26 · 27–30 · > 30 |
| 2 | Apa statusmu saat ini? | PG | Mahasiswa tingkat 1–2 · Mahasiswa tingkat akhir · Fresh graduate (lulus ≤ 2 tahun) · Sedang mencari kerja · Bekerja, ingin pindah bidang · Bekerja, ingin naik level di bidang yang sama · Lainnya |
| 3 | Di mana kamu tinggal? | PG | Jabodetabek · Jawa (di luar Jabodetabek) · Sumatera · Kalimantan · Sulawesi · Bali dan Nusa Tenggara · Maluku dan Papua · Luar negeri |
| 4 | Berapa anggaran pribadi yang biasanya kamu alokasikan untuk belajar atau mengembangkan skill karier setiap bulan? | PG | Belum memiliki anggaran khusus · Kurang dari Rp25.000 · Rp25.000–Rp50.000 · Rp50.001–Rp100.000 · Rp100.001–Rp200.000 · Lebih dari Rp200.000 · Tidak ingin menjawab |
| 5 | Bidang karier apa yang paling kamu minati? | PG | Data Analyst · UI/UX Designer · Digital Marketing · Product Manager · Belum tahu · Lainnya |

Q4 mengukur anggaran yang benar-benar tersedia untuk pengembangan skill, bukan sekadar pendapatan.

### Halaman 3 — Kebiasaan dan perilaku belajar

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| 6 | Rata-rata berapa lama kamu menonton video pendek (TikTok, Reels, Shorts) per hari? | PG | < 30 menit · 30–60 menit · 1–2 jam · 2–3 jam · > 3 jam |
| 7 | Di mana kamu belajar skill karier sekarang? | CB | YouTube · TikTok atau Instagram · Platform kursus online (Dicoding, Coursera, Udemy, dll.) · Bootcamp · Kampus atau organisasi · Buku atau artikel · Belum belajar sama sekali · Lainnya |
| 8 | Dalam 12 bulan terakhir, berapa total uang yang kamu keluarkan untuk belajar skill karier (kursus, bootcamp, sertifikasi, langganan)? | PG | Rp0 · < Rp100 ribu · Rp100–500 ribu · Rp500 ribu–1 juta · Rp1–5 juta · > Rp5 juta |
| 9 | Kalau pernah bayar, untuk apa saja? | CB | Kursus online · Bootcamp · Sertifikasi · Langganan platform belajar · Mentoring atau kelas privat · Buku atau e-book · Belum pernah bayar |
| 10 | Apa yang paling sering bikin kamu berhenti di tengah kursus online? (maks. 2) | CB | Materinya terlalu panjang · Membosankan · Nggak ada target atau deadline · Bingung mulai dari mana · Nggak kelihatan manfaatnya buat kerja · Sibuk · Belum pernah ikut kursus online · Lainnya |
| 10A | Dalam 3 bulan terakhir, apa yang paling sering kamu lakukan setelah mempelajari skill baru? | PG | Hanya menonton atau membaca materi · Mencoba latihan sederhana · Mengerjakan mini-project · Membuat proyek untuk portofolio · Membagikan hasil pekerjaan kepada orang lain atau recruiter · Biasanya berhenti sebelum mempraktikkan materi · Belum pernah belajar skill karier |

Q10A menguji apakah masalah utama pengguna memang ada di langkah mengubah materi jadi keterampilan praktis, yaitu value **Learn → Build → Prove** FYP.

### Halaman 4 — Pengenalan dan evaluasi FYP

> **FYP (For Your Profession)** adalah aplikasi belajar karier berbentuk feed vertikal seperti TikTok. Setiap kartu berisi materi 1 menit, kuis, atau video dari kreator Indonesia. Kamu mengerjakan **Quest 7 hari** yang berakhir di proyek nyata (**Capstone**), lalu karyamu masuk ke **Skill Portfolio** yang bisa dibagikan ke recruiter lewat satu link. Ada juga **Job Portal** yang langsung membuka lowongan sesuai bidang dan tujuanmu.
> Coba demonya (±1 menit, tanpa daftar): https://for-your-profession.vercel.app/?demo=1

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| 11 | Setelah melihat penjelasan dan mencoba demo FYP, seberapa besar kemungkinan kamu menggunakan FYP dalam 30 hari ke depan jika tersedia secara gratis? | Skala | 1 = Sangat tidak mungkin · 2 = Tidak mungkin · 3 = Belum yakin · 4 = Mungkin · 5 = Sangat mungkin |
| 12 | Seberapa berguna fitur-fitur ini buat kamu? | Grid | **Baris:** Materi 1 menit di Feed · Kuis, XP, dan badge · Quest 7 hari dengan tugas praktik · Capstone dan Skill Portfolio publik · Job Portal sesuai tujuan · Urutan materi menyesuaikan levelmu. **Kolom:** Tidak berguna · Kurang berguna · Netral · Berguna · Sangat berguna |
| 13 | Jika FYP Premium tersedia, manfaat tambahan mana yang paling membuat kamu mempertimbangkan untuk membayar? (maks. 2) | CB | Review Capstone oleh praktisi · Akses seluruh jalur karier dan materi lanjutan · Quest lanjutan dengan tantangan proyek · Sesi mentoring atau kelas live bersama praktisi · Umpan balik untuk pengembangan portofolio · Sertifikat penyelesaian program · Akses tanpa iklan · Saya hanya membutuhkan fitur gratis · Lainnya |

- **Q11** mengukur **niat** penggunaan, jadi jangan disebut sebagai bukti penggunaan aktual.
- **Keterangan di Q13:** "Semua manfaat Premium di atas merupakan konsep yang sedang kami validasi dan belum seluruhnya tersedia di aplikasi." Istilah "sertifikat terverifikasi" sengaja tidak dipakai karena penerbit dan mekanisme verifikasinya belum ditetapkan.

### Halaman 5 — Sensitivitas harga (Van Westendorp)

> **Konsep FYP Premium — rencana pengembangan (belum tersedia)**
> Layanan berlangganan bulanan yang direncanakan mencakup:
> - Akses seluruh empat career track
> - Materi dan Quest lanjutan
> - Review Capstone oleh praktisi sesuai ketentuan layanan
> - Sertifikat penyelesaian program, apabila mekanisme penerbitannya sudah tersedia
>
> Jawab dalam Rupiah per bulan. Tulis angka saja, contoh: 25000.

| # | Pertanyaan | Tipe |
|---|---|---|
| 14 | Pada harga berapa per bulan FYP Premium terasa terlalu murah sehingga kamu meragukan kualitasnya? | Angka (0–5.000.000) |
| 15 | Pada harga berapa per bulan FYP Premium terasa murah dan memberikan nilai yang sepadan? | Angka |
| 16 | Pada harga berapa per bulan FYP Premium mulai terasa mahal, tetapi masih kamu pertimbangkan? | Angka |
| 17 | Pada harga berapa per bulan FYP Premium terasa terlalu mahal sehingga kamu tidak bersedia membelinya? | Angka |

Deskripsi Premium harus konsisten dengan paket yang benar-benar mungkin ditawarkan. Jangan menambahkan manfaat yang belum punya rencana operasional.

### Halaman 6 — Niat beli di lima harga (Price-point Purchase Intention Test)

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| 18 | Seberapa besar kemungkinan kamu membeli FYP Premium jika harganya sebesar berikut? | Grid | **Baris:** Rp15.000/bulan · Rp29.000/bulan · Rp49.000/bulan · Rp79.000/bulan · Rp99.000/bulan. **Kolom:** Pasti tidak · Mungkin tidak · Ragu-ragu · Mungkin ya · Pasti ya |

Ini **bukan** Gabor-Granger klasik. Gabor-Granger menanyakan harga satu per satu secara berurutan dan menyesuaikan harga berikutnya berdasarkan jawaban sebelumnya. Grid yang menampilkan kelima harga sekaligus tetap boleh dipakai, asal metodenya disebut dengan jujur.

### Halaman 7 — Model dan metode pembayaran

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| 19 | Model harga mana yang paling cocok buat kamu? | PG | Gratis dengan iklan · Gratis, fitur Premium berlangganan bulanan · Langganan tahunan (lebih hemat) · Bayar sekali per jalur atau Quest · Bayar per review karya · Lainnya |
| 20 | Jika tersedia program FYP 7-Day Career Proof Sprint yang dibeli satu kali, mencakup learning materials, quiz, Quest tujuh hari, dan satu mini-project, berapa harga yang menurutmu masih masuk akal? | PG | Kurang dari Rp25.000 · Rp25.000–Rp50.000 · Rp50.001–Rp100.000 · Rp100.001–Rp200.000 · Lebih dari Rp200.000 · Saya tidak bersedia membayar |
| 21 | Jika kamu mengikuti program pengembangan skill berbayar, siapa yang paling mungkin menanggung biayanya? | PG | Saya sendiri · Orang tua atau keluarga · Kampus atau beasiswa · Kantor atau perusahaan · Belum tahu · Saya tidak bersedia membayar |
| 22 | Metode pembayaran apa yang paling sering kamu pakai? | CB | QRIS · GoPay · OVO · DANA · ShopeePay · Transfer bank atau virtual account · Kartu kredit atau debit · Pulsa · Lainnya |

- **Q20** menguji hipotesis paket sekali bayar, bukan harga produk yang sudah diluncurkan.
- **Q21** menentukan pembayar utama, sebagai bahan untuk memilih antara B2C dan B2B2C.

### Halaman 8 — Alasan tidak membeli dan masukan

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| 23 | Apa alasan utama kamu mungkin tidak mau bayar? | CB | Konten gratis sudah banyak · Belum yakin kualitasnya · Uang terbatas · Belum ada bukti membantu dapat kerja · Lebih suka bayar sekali daripada langganan · Tidak ada, saya mau bayar · Lainnya |
| 24 | Apa yang bikin kamu lebih mau bayar untuk FYP? *(opsional)* | Teks panjang | — |

### Layar konfirmasi (setelah kirim)

> Terima kasih! Jawabanmu sudah tersimpan dan sangat membantu kami membuat FYP yang terjangkau dan berguna.
> Mau ikut wawancara 15 menit atau uji coba FYP? Daftar lewat form terpisah ini. Form itu tidak terhubung dengan jawaban surveimu: ‹link form kontak›
> Coba demonya: https://for-your-profession.vercel.app/?demo=1

Link ke form kontak sengaja hanya muncul **setelah** kirim, supaya responden tidak keluar dari survei sebelum selesai.

---

## 3. Cara membaca hasil

### 3.1 Bersihkan data dulu
- Buang jawaban yang tidak bersedia (Q0 = Tidak). Jawaban seperti ini otomatis berhenti di halaman 1.
- **Van Westendorp:** buang responden yang jawabannya tidak urut. Syaratnya `Q14 ≤ Q15 ≤ Q16 ≤ Q17`.
- Tandai angka yang tidak masuk akal, misalnya 1 (mungkin maksudnya Rp1 juta) atau 5.000.000. Diskusikan dulu, jangan langsung dibuang diam-diam.
- Laporkan jumlah jawaban sebelum dan sesudah dibersihkan.

### 3.2 Van Westendorp (Q14–Q17)

**1. Bentuk kurva kumulatif.** Untuk setiap harga *p* (misalnya kelipatan Rp1.000 atau Rp5.000), hitung persentase responden:

| Kurva | Sumber | Rumus di harga *p* | Arah |
|---|---|---|---|
| Terlalu murah | Q14 | % jawaban Q14 ≥ *p* | turun |
| Murah | Q15 | % jawaban Q15 ≥ *p* | turun |
| Tidak murah (invers Q15) | Q15 | 100% − kurva Murah | naik |
| Mulai mahal | Q16 | % jawaban Q16 ≤ *p* | naik |
| Terlalu mahal | Q17 | % jawaban Q17 ≤ *p* | naik |

**2. Baca titik potong.** Ini konstruksi yang dipakai tim, dan **mengoreksi rumus PME di versi pertama dokumen ini**:

| Indikator | Perpotongan kurva | Arti |
|---|---|---|
| **PMC** (batas bawah) | Q14 × invers Q15 (Terlalu murah × Tidak murah) | Di bawah harga ini, produk mulai dianggap terlalu murah |
| **PME** (batas atas) | Q15 × Q17 (Murah × Terlalu mahal) | Di atas harga ini, produk mulai dianggap terlalu mahal |
| **IPP** (harga netral) | Q15 × Q16 (Murah × Mulai mahal) | Jumlah yang menganggap murah sama dengan yang menganggap mulai mahal |
| **OPP** (harga optimal) | Q14 × Q17 (Terlalu murah × Terlalu mahal) | Penolakan dari dua sisi paling seimbang |

Literatur Van Westendorp punya beberapa varian konstruksi kurva. Yang penting, pakai satu konstruksi secara konsisten dan sebutkan di lampiran deck.

**3. Hasilnya** adalah **rentang harga yang bisa diterima** (PMC–PME), dengan OPP dan IPP sebagai kandidat harga di dalamnya.

### 3.3 Price-point Purchase Intention Test (Q18)
1. Untuk setiap titik harga, hitung % responden yang menjawab **Pasti ya** dan % yang menjawab **Mungkin ya + Pasti ya**.
2. **Indeks pendapatan** = harga × % Pasti ya. Titik harga dengan indeks tertinggi adalah kandidat harga dengan pendapatan maksimal dari sampel ini.
3. Bandingkan dengan rentang Van Westendorp. Harga yang masuk di kedua hasil adalah kandidat terkuat.

> Karena kelima harga tampil sekaligus, responden saling membandingkan harga, dan ini bisa menggeser jawaban. Sebut metodenya sebagai **Price-point Purchase Intention Test**, bukan Gabor-Granger. Niat beli yang dinyatakan biasanya lebih tinggi dari pembelian nyata, jadi pakai "Pasti ya" sebagai angka utama (konservatif), dan "Mungkin ya + Pasti ya" sebagai batas atas.

### 3.4 Pertanyaan pendukung
- **Q4 + Q8 + Q9:** anggaran bulanan dan uang yang **sudah** dikeluarkan untuk belajar. Ini bukti perilaku, lebih kuat daripada niat. Bandingkan dengan hasil harga.
- **Q10 + Q10A:** apakah responden berhenti di langkah praktik. Kalau sebagian besar hanya menonton atau membaca, itu mendukung masalah yang dijawab FYP (Learn → Build → Prove).
- **Q11:** niat memakai FYP gratis dalam 30 hari (% skor 4–5). Ini niat, bukan penggunaan aktual.
- **Q12 + Q13:** fitur mana yang layak gratis dan manfaat mana yang layak dijadikan Premium.
- **Q19 + Q20:** langganan atau paket sekali bayar (7-Day Career Proof Sprint), dan harga paket yang masuk akal.
- **Q21:** pembayar utama. Kalau banyak yang menjawab kampus atau kantor, itu sinyal untuk kanal B2B2C.
- **Q22:** metode bayar yang wajib ada (misalnya QRIS atau e-wallet).
- **Q23:** keberatan utama yang harus dijawab di pitch dan di produk.

### 3.5 Potong per segmen
Bandingkan hasil harga per **status (Q2)**, **anggaran belajar (Q4)**, dan **bidang (Q5)**. Kalau mahasiswa dan pekerja sangat berbeda, itu bahan untuk harga pelajar atau paket B2B2C.

### 3.6 Yang dibawa ke deck
- Jumlah responden dan profilnya, termasuk persentase per segmen
- Rentang harga yang bisa diterima (PMC–PME) dan harga yang dipilih, beserta alasannya
- Grafik Van Westendorp dan kurva Price-point Purchase Intention
- Perilaku setelah belajar (Q10A) sebagai bukti masalah
- 2–3 manfaat Premium paling bernilai, dan keberatan utama beserta jawabannya
- Model harga yang dipilih dan pembayar utama
- Kalimat jujur di slide: "Ini niat beli dari survei (n = …). Validasi transaksi akan dilakukan lewat pilot berbayar."

---

## 4. Form kontak terpisah (wawancara dan pilot)

Dibuat oleh script yang sama, dengan spreadsheet jawaban sendiri.

| # | Pertanyaan | Tipe | Pilihan |
|---|---|---|---|
| K1 | Kamu mau ikut apa? | CB | Wawancara 15 menit (online) · Uji coba (pilot) aplikasi FYP |
| K2 | Nama panggilan | Teks pendek | — |
| K3 | Email atau nomor WhatsApp | Teks pendek | — |
| K4 | Bidang karier yang paling kamu minati *(opsional)* | PG | Data Analyst · UI/UX Designer · Digital Marketing · Product Manager · Belum tahu |
| K5 | Persetujuan | CB (wajib dicentang) | Saya berusia 18 tahun ke atas dan setuju dihubungi tim FYP untuk keperluan di atas |

Deskripsi form: "Form ini terpisah dari survei harga FYP dan tidak terhubung dengan jawabanmu di sana. Kontakmu hanya dipakai tim FYP untuk mengatur wawancara atau uji coba, tidak dibagikan ke pihak lain, dan dihapus setelah riset selesai."

---

## 5. Di luar survei ini: validasi pembeli institusi

Survei ini hanya menguji calon pengguna individu. Calon pembeli institusi divalidasi lewat **wawancara**, bukan Google Form panjang.

| Target | Metode |
|---|---|
| Mahasiswa dan fresh graduate | Google Form WTP (dokumen ini) |
| Career center kampus | Wawancara |
| Pengelola program kampus | Wawancara |
| Calon sponsor atau perusahaan | Wawancara |

Hal yang digali di wawancara: anggaran yang tersedia, proses keputusan pembelian (siapa yang memutuskan dan kapan), dan kebutuhan program.

---

## 6. Etika dan data pribadi

- **Survei utama anonim.** Tidak ada pertanyaan nama, email, atau nomor HP, dan email Google responden tidak dikumpulkan.
- **Kontak ada di form terpisah** dengan spreadsheet sendiri. Jangan mencocokkan kontak dengan jawaban survei, termasuk lewat waktu pengisian (timestamp).
- Form kontak hanya untuk usia 18+ (dikonfirmasi di K5). Hapus data kontak setelah riset selesai.
- Jangan tampilkan jawaban individual atau kontak di deck. Tampilkan angka agregat saja.

---

## 7. Membuat kedua Google Form

1. Buka https://script.google.com dengan akun Google tim, lalu klik **New project**.
2. Hapus isi editor, lalu tempel seluruh isi [`scripts/create-wtp-form.gs`](../scripts/create-wtp-form.gs).
3. Kalau perlu, ubah bagian `CONFIG` di atas: judul, link demo, titik harga.
4. Pilih fungsi `createWtpForm`, lalu klik **Run**. Google akan meminta izin membuat Form dan Spreadsheet di akunmu. Izin ini diberikan di layar Google sendiri.
5. Buka **Execution log**. Di sana ada link **edit** dan **link isi** untuk kedua form (survei dan kontak), beserta spreadsheet jawaban masing-masing.
6. Uji coba: isi survei sekali, lalu pastikan link form kontak di layar konfirmasi bisa diklik. Catat berapa menit pengisiannya. Setelah itu, hapus jawaban uji di tab **Responses** kedua form sebelum disebar.

Setiap kali script dijalankan, dibuat **sepasang form baru**. Kalau ingin mengubah form setelah mulai disebar, ubah langsung di Google Forms supaya jawaban yang sudah masuk tidak terpisah.
