/**
 * Creates the FYP willingness-to-pay survey as a Google Form, with a linked
 * response spreadsheet. Questions, logic and analysis: docs/WTP-SURVEY.md.
 *
 * How to use:
 *   1. https://script.google.com → New project → paste this whole file
 *   2. Adjust CONFIG if needed
 *   3. Select createWtpForm → Run → allow access when Google asks
 *   4. Open the Execution log for the edit link, respondent link and sheet
 *
 * Every run creates a NEW form. Edit a form that is already live in Google
 * Forms itself, so its responses stay together.
 */

const CONFIG = {
  title: 'Survei FYP: Belajar Karier & Harga yang Adil',
  demoUrl: 'https://for-your-profession.vercel.app/?demo=1',
  /** Gabor-Granger price points, Rupiah per month. */
  pricePoints: [15000, 29000, 49000, 79000, 99000],
  /** Upper bound accepted in the Van Westendorp price fields. */
  maxPrice: 5000000,
}

const LIKELIHOOD = ['Pasti tidak', 'Mungkin tidak', 'Ragu-ragu', 'Mungkin ya', 'Pasti ya']
const USEFULNESS = ['Tidak berguna', 'Kurang berguna', 'Netral', 'Berguna', 'Sangat berguna']

function createWtpForm() {
  const form = FormApp.create(CONFIG.title)
  form
    .setDescription(
      'Halo! Kami tim FYP (For Your Profession), aplikasi belajar karier yang sedang kami kembangkan. ' +
        'Survei ini butuh ±7 menit dan membantu kami menentukan harga yang adil untuk pelajar dan pencari kerja.\n\n' +
        'Tidak ada jawaban benar atau salah. Jawaban bersifat anonim dan hanya dipakai untuk riset ini. ' +
        'Kontak hanya diminta di akhir, dan itu pun opsional.'
    )
    .setCollectEmail(false)
    .setProgressBar(true)
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(false)
    .setConfirmationMessage(
      'Terima kasih! Jawabanmu sangat membantu kami membuat FYP yang terjangkau dan berguna. ' +
        'Kalau penasaran, coba demonya: ' + CONFIG.demoUrl
    )

  // ---- Halaman 1: Pembuka -------------------------------------------------
  const consent = form.addMultipleChoiceItem().setTitle('Kamu bersedia mengisi survei ini?').setRequired(true)
  consent.setChoices([
    consent.createChoice('Ya, saya bersedia', FormApp.PageNavigationType.CONTINUE),
    consent.createChoice('Tidak', FormApp.PageNavigationType.SUBMIT),
  ])

  // ---- Halaman 2: Tentang kamu --------------------------------------------
  page(form, 'Tentang kamu')
  single(form, 'Berapa usiamu?', ['< 18', '18–20', '21–23', '24–26', '27–30', '> 30'])
  single(
    form,
    'Apa statusmu saat ini?',
    [
      'Mahasiswa tingkat 1–2',
      'Mahasiswa tingkat akhir',
      'Fresh graduate (lulus ≤ 2 tahun)',
      'Sedang mencari kerja',
      'Bekerja, ingin pindah bidang',
      'Bekerja, ingin naik level di bidang yang sama',
    ],
    { other: true }
  )
  single(form, 'Di mana kamu tinggal?', [
    'Jabodetabek',
    'Jawa (di luar Jabodetabek)',
    'Sumatera',
    'Kalimantan',
    'Sulawesi',
    'Bali dan Nusa Tenggara',
    'Maluku dan Papua',
    'Luar negeri',
  ])
  single(form, 'Berapa uang saku atau penghasilanmu per bulan?', [
    '< Rp1 juta',
    'Rp1–2,5 juta',
    'Rp2,5–5 juta',
    'Rp5–10 juta',
    '> Rp10 juta',
    'Tidak ingin menjawab',
  ])
  single(
    form,
    'Bidang karier apa yang paling kamu minati?',
    ['Data Analyst', 'UI/UX Designer', 'Digital Marketing', 'Product Manager', 'Belum tahu'],
    { other: true }
  )

  // ---- Halaman 3: Kebiasaan belajar ---------------------------------------
  page(form, 'Kebiasaan belajar')
  single(form, 'Rata-rata berapa lama kamu menonton video pendek (TikTok, Reels, Shorts) per hari?', [
    '< 30 menit',
    '30–60 menit',
    '1–2 jam',
    '2–3 jam',
    '> 3 jam',
  ])
  multi(
    form,
    'Di mana kamu belajar skill karier sekarang?',
    [
      'YouTube',
      'TikTok atau Instagram',
      'Platform kursus online (Dicoding, Coursera, Udemy, dll.)',
      'Bootcamp',
      'Kampus atau organisasi',
      'Buku atau artikel',
      'Belum belajar sama sekali',
    ],
    { other: true }
  )
  single(
    form,
    'Dalam 12 bulan terakhir, berapa total uang yang kamu keluarkan untuk belajar skill karier (kursus, bootcamp, sertifikasi, langganan)?',
    ['Rp0', '< Rp100 ribu', 'Rp100–500 ribu', 'Rp500 ribu–1 juta', 'Rp1–5 juta', '> Rp5 juta']
  )
  multi(form, 'Kalau pernah bayar, untuk apa saja?', [
    'Kursus online',
    'Bootcamp',
    'Sertifikasi',
    'Langganan platform belajar',
    'Mentoring atau kelas privat',
    'Buku atau e-book',
    'Belum pernah bayar',
  ])
  multi(
    form,
    'Apa yang paling sering bikin kamu berhenti di tengah kursus online? (maks. 2)',
    [
      'Materinya terlalu panjang',
      'Membosankan',
      'Nggak ada target atau deadline',
      'Bingung mulai dari mana',
      'Nggak kelihatan manfaatnya buat kerja',
      'Sibuk',
      'Belum pernah ikut kursus online',
    ],
    { other: true, max: 2 }
  )

  // ---- Halaman 4: Kenalan dengan FYP --------------------------------------
  page(
    form,
    'Kenalan dengan FYP',
    'FYP (For Your Profession) adalah aplikasi belajar karier berbentuk feed vertikal seperti TikTok. ' +
      'Setiap kartu berisi materi 1 menit, kuis, atau video dari kreator Indonesia. ' +
      'Kamu mengerjakan Quest 7 hari yang berakhir di proyek nyata (Capstone), lalu karyamu masuk ke Skill Portfolio ' +
      'yang bisa dibagikan ke recruiter lewat satu link. Ada juga Job Portal yang langsung membuka lowongan sesuai bidang dan tujuanmu.\n\n' +
      'Coba demonya (±1 menit, tanpa daftar): ' + CONFIG.demoUrl
  )
  form
    .addScaleItem()
    .setTitle('Seberapa menarik konsep FYP buat kamu?')
    .setBounds(1, 5)
    .setLabels('Sama sekali tidak menarik', 'Sangat menarik')
    .setRequired(true)
  form
    .addGridItem()
    .setTitle('Seberapa berguna fitur-fitur ini buat kamu?')
    .setRows([
      'Materi 1 menit di Feed',
      'Kuis, XP, dan badge',
      'Quest 7 hari dengan tugas praktik',
      'Capstone dan Skill Portfolio publik',
      'Job Portal sesuai tujuan',
      'Urutan materi menyesuaikan levelmu',
    ])
    .setColumns(USEFULNESS)
    .setRequired(true)
  multi(
    form,
    'Fitur tambahan mana yang paling bikin kamu mau bayar? (maks. 2)',
    [
      'Review karya oleh mentor atau praktisi',
      'Sertifikat terverifikasi',
      'Semua jalur karier dan Quest lanjutan',
      'Rekomendasi atau referral ke perusahaan',
      'Kelas live atau komunitas',
      'Tanpa iklan',
      'Tidak ada, saya hanya mau yang gratis',
    ],
    { other: true, max: 2 }
  )

  // ---- Halaman 5: Van Westendorp ------------------------------------------
  page(
    form,
    'Harga FYP Premium',
    'Bayangkan FYP Premium: semua jalur karier, Quest lanjutan, review Capstone oleh praktisi, dan sertifikat. ' +
      'Jawab dalam Rupiah per bulan. Tulis angka saja, contoh: 25000.'
  )
  price(form, 'Di harga berapa per bulan FYP Premium terasa TERLALU MURAH, sampai kamu ragu kualitasnya?')
  price(form, 'Di harga berapa per bulan FYP Premium terasa MURAH, alias worth it?')
  price(form, 'Di harga berapa per bulan FYP Premium MULAI TERASA MAHAL, tapi masih kamu pertimbangkan?')
  price(form, 'Di harga berapa per bulan FYP Premium TERLALU MAHAL, sampai kamu pasti tidak beli?')

  // ---- Halaman 6: Gabor-Granger -------------------------------------------
  page(form, 'Kemungkinan berlangganan')
  form
    .addGridItem()
    .setTitle('Seberapa mungkin kamu berlangganan FYP Premium di harga ini?')
    .setRows(CONFIG.pricePoints.map((p) => rupiah(p) + '/bulan'))
    .setColumns(LIKELIHOOD)
    .setRequired(true)

  // ---- Halaman 7: Cara bayar ----------------------------------------------
  page(form, 'Cara bayar')
  single(
    form,
    'Model harga mana yang paling cocok buat kamu?',
    [
      'Gratis dengan iklan',
      'Gratis, fitur Premium berlangganan bulanan',
      'Langganan tahunan (lebih hemat)',
      'Bayar sekali per jalur atau Quest',
      'Bayar per review karya',
    ],
    { other: true }
  )
  single(
    form,
    'Kalau ada pilihan bayar sekali untuk satu Quest lengkap (7 hari, review Capstone, sertifikat), berapa harga yang masih masuk akal?',
    ['< Rp25 ribu', 'Rp25–50 ribu', 'Rp50–100 ribu', 'Rp100–200 ribu', '> Rp200 ribu', 'Saya tidak akan bayar']
  )
  multi(
    form,
    'Siapa yang kemungkinan membayar?',
    ['Saya sendiri', 'Orang tua atau keluarga', 'Kantor', 'Kampus atau beasiswa'],
    { other: true }
  )
  multi(
    form,
    'Metode pembayaran apa yang paling sering kamu pakai?',
    ['QRIS', 'GoPay', 'OVO', 'DANA', 'ShopeePay', 'Transfer bank atau virtual account', 'Kartu kredit atau debit', 'Pulsa'],
    { other: true }
  )

  // ---- Halaman 8: Penutup -------------------------------------------------
  page(form, 'Penutup')
  multi(
    form,
    'Apa alasan utama kamu mungkin TIDAK mau bayar?',
    [
      'Konten gratis sudah banyak',
      'Belum yakin kualitasnya',
      'Uang terbatas',
      'Belum ada bukti membantu dapat kerja',
      'Lebih suka bayar sekali daripada langganan',
      'Tidak ada, saya mau bayar',
    ],
    { other: true }
  )
  form.addParagraphTextItem().setTitle('Apa yang bikin kamu lebih mau bayar untuk FYP? (opsional)').setRequired(false)
  const followUp = form
    .addMultipleChoiceItem()
    .setTitle('Boleh kami hubungi untuk uji coba FYP atau wawancara 15 menit?')
    .setRequired(true)

  // ---- Halaman 9: Kontak (only when they agree) ---------------------------
  const contactPage = page(form, 'Kontak')
  form
    .addTextItem()
    .setTitle('Email atau nomor WhatsApp (opsional)')
    .setHelpText(
      'Hanya dipakai tim FYP untuk menghubungi soal uji coba atau wawancara, tidak dibagikan ke pihak lain, ' +
        'dan dihapus setelah riset selesai.'
    )
    .setRequired(false)

  followUp.setChoices([
    followUp.createChoice('Ya, boleh', contactPage),
    followUp.createChoice('Tidak', FormApp.PageNavigationType.SUBMIT),
  ])

  // ---- Response sheet -----------------------------------------------------
  const sheet = SpreadsheetApp.create(CONFIG.title + ' (Jawaban)')
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId())

  Logger.log('Edit form:       ' + form.getEditUrl())
  Logger.log('Link responden:  ' + form.getPublishedUrl())
  Logger.log('Sheet jawaban:   ' + sheet.getUrl())
}

// ---------------------------------------------------------------- helpers

function page(form, title, description) {
  const item = form.addPageBreakItem().setTitle(title)
  if (description) item.setHelpText(description)
  return item
}

function single(form, title, choices, opts) {
  const item = form.addMultipleChoiceItem().setTitle(title).setChoiceValues(choices).setRequired(true)
  if (opts && opts.other) item.showOtherOption(true)
  return item
}

function multi(form, title, choices, opts) {
  const item = form.addCheckboxItem().setTitle(title).setChoiceValues(choices).setRequired(true)
  if (opts && opts.other) item.showOtherOption(true)
  if (opts && opts.max) {
    item.setValidation(
      FormApp.createCheckboxValidation()
        .setHelpText('Pilih maksimal ' + opts.max + '.')
        .requireSelectAtMost(opts.max)
        .build()
    )
  }
  return item
}

function price(form, title) {
  return form
    .addTextItem()
    .setTitle(title)
    .setHelpText('Rupiah per bulan, angka saja. Contoh: 25000')
    .setValidation(
      FormApp.createTextValidation()
        .setHelpText('Tulis angka antara 0 dan ' + CONFIG.maxPrice + ', tanpa titik atau "Rp".')
        .requireNumberBetween(0, CONFIG.maxPrice)
        .build()
    )
    .setRequired(true)
}

function rupiah(n) {
  return 'Rp' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}
