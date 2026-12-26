/**
 * Creates the FYP willingness-to-pay survey as two Google Forms, each with
 * its own response spreadsheet. Questions, logic and analysis:
 * docs/WTP-SURVEY.md (v2).
 *
 *   1. The anonymous WTP survey (no name, email or phone questions)
 *   2. A separate contact form for interviews and the pilot. Its link only
 *      appears on the survey's confirmation screen, and its answers are never
 *      linked to the survey's answers.
 *
 * How to use:
 *   1. https://script.google.com → New project → paste this whole file
 *   2. Adjust CONFIG if needed
 *   3. Select createWtpForm → Run → allow access when Google asks
 *   4. Open the Execution log for the links of both forms and both sheets
 *
 * Every run creates a NEW pair of forms. Edit forms that are already live in
 * Google Forms itself, so their responses stay together.
 */

const CONFIG = {
  title: 'Survei FYP: Belajar Karier & Harga yang Adil',
  contactTitle: 'FYP: Daftar Wawancara & Uji Coba',
  demoUrl: 'https://for-your-profession.vercel.app/?demo=1',
  /** Price-point Purchase Intention Test, Rupiah per month. */
  pricePoints: [15000, 29000, 49000, 79000, 99000],
  /** Upper bound accepted in the Van Westendorp price fields. */
  maxPrice: 5000000,
}

const TRACKS = ['Data Analyst', 'UI/UX Designer', 'Digital Marketing', 'Product Manager', 'Belum tahu']
const INTENT = ['Pasti tidak', 'Mungkin tidak', 'Ragu-ragu', 'Mungkin ya', 'Pasti ya']
const USEFULNESS = ['Tidak berguna', 'Kurang berguna', 'Netral', 'Berguna', 'Sangat berguna']

function createWtpForm() {
  const contact = createContactForm()
  const survey = createSurveyForm(contact.form.getPublishedUrl())

  Logger.log('SURVEI (anonim)')
  Logger.log('  Edit:          ' + survey.form.getEditUrl())
  Logger.log('  Link responden: ' + survey.form.getPublishedUrl())
  Logger.log('  Sheet jawaban:  ' + survey.sheet.getUrl())
  Logger.log('FORM KONTAK (terpisah)')
  Logger.log('  Edit:          ' + contact.form.getEditUrl())
  Logger.log('  Link responden: ' + contact.form.getPublishedUrl())
  Logger.log('  Sheet kontak:   ' + contact.sheet.getUrl())
}

// ================================================================ survey

function createSurveyForm(contactUrl) {
  const form = FormApp.create(CONFIG.title)
  form
    .setDescription(
      'Halo! Kami tim FYP (For Your Profession), aplikasi belajar karier yang sedang kami kembangkan. ' +
        'Survei ini butuh ±7–9 menit dan membantu kami menentukan harga yang adil untuk pelajar dan pencari kerja. ' +
        'Tidak ada jawaban benar atau salah.\n\n' +
        'Survei ini anonim: kami tidak meminta nama, email, atau nomor HP. Kalau mau ikut wawancara atau uji coba, ' +
        'ada form terpisah setelah kamu mengirim jawaban, dan form itu tidak terhubung dengan jawaban survei ini.'
    )
    .setCollectEmail(false)
    .setProgressBar(true)
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(false)
    .setConfirmationMessage(
      'Terima kasih! Jawabanmu sudah tersimpan dan sangat membantu kami membuat FYP yang terjangkau dan berguna.\n\n' +
        'Mau ikut wawancara 15 menit atau uji coba FYP? Daftar lewat form terpisah ini. ' +
        'Form itu tidak terhubung dengan jawaban surveimu: ' + contactUrl + '\n\n' +
        'Coba demonya: ' + CONFIG.demoUrl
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
  single(
    form,
    'Berapa anggaran pribadi yang biasanya kamu alokasikan untuk belajar atau mengembangkan skill karier setiap bulan?',
    [
      'Belum memiliki anggaran khusus',
      'Kurang dari Rp25.000',
      'Rp25.000–Rp50.000',
      'Rp50.001–Rp100.000',
      'Rp100.001–Rp200.000',
      'Lebih dari Rp200.000',
      'Tidak ingin menjawab',
    ]
  )
  single(form, 'Bidang karier apa yang paling kamu minati?', TRACKS, { other: true })

  // ---- Halaman 3: Kebiasaan dan perilaku belajar --------------------------
  page(form, 'Kebiasaan dan perilaku belajar')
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
  single(form, 'Dalam 3 bulan terakhir, apa yang paling sering kamu lakukan setelah mempelajari skill baru?', [
    'Hanya menonton atau membaca materi',
    'Mencoba latihan sederhana',
    'Mengerjakan mini-project',
    'Membuat proyek untuk portofolio',
    'Membagikan hasil pekerjaan kepada orang lain atau recruiter',
    'Biasanya berhenti sebelum mempraktikkan materi',
    'Belum pernah belajar skill karier',
  ])

  // ---- Halaman 4: Pengenalan dan evaluasi FYP -----------------------------
  page(
    form,
    'Pengenalan dan evaluasi FYP',
    'FYP (For Your Profession) adalah aplikasi belajar karier berbentuk feed vertikal seperti TikTok. ' +
      'Setiap kartu berisi materi 1 menit, kuis, atau video dari kreator Indonesia. ' +
      'Kamu mengerjakan Quest 7 hari yang berakhir di proyek nyata (Capstone), lalu karyamu masuk ke Skill Portfolio ' +
      'yang bisa dibagikan ke recruiter lewat satu link. Ada juga Job Portal yang langsung membuka lowongan sesuai bidang dan tujuanmu.\n\n' +
      'Coba demonya (±1 menit, tanpa daftar): ' + CONFIG.demoUrl
  )
  form
    .addScaleItem()
    .setTitle(
      'Setelah melihat penjelasan dan mencoba demo FYP, seberapa besar kemungkinan kamu menggunakan FYP ' +
        'dalam 30 hari ke depan jika tersedia secara gratis?'
    )
    .setHelpText('1 = Sangat tidak mungkin · 2 = Tidak mungkin · 3 = Belum yakin · 4 = Mungkin · 5 = Sangat mungkin')
    .setBounds(1, 5)
    .setLabels('Sangat tidak mungkin', 'Sangat mungkin')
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
    'Jika FYP Premium tersedia, manfaat tambahan mana yang paling membuat kamu mempertimbangkan untuk membayar? (maks. 2)',
    [
      'Review Capstone oleh praktisi',
      'Akses seluruh jalur karier dan materi lanjutan',
      'Quest lanjutan dengan tantangan proyek',
      'Sesi mentoring atau kelas live bersama praktisi',
      'Umpan balik untuk pengembangan portofolio',
      'Sertifikat penyelesaian program',
      'Akses tanpa iklan',
      'Saya hanya membutuhkan fitur gratis',
    ],
    {
      other: true,
      max: 2,
      help: 'Semua manfaat Premium di atas merupakan konsep yang sedang kami validasi dan belum seluruhnya tersedia di aplikasi.',
    }
  )

  // ---- Halaman 5: Van Westendorp ------------------------------------------
  page(
    form,
    'Sensitivitas harga',
    'Konsep FYP Premium — rencana pengembangan (belum tersedia)\n\n' +
      'Layanan berlangganan bulanan yang direncanakan mencakup:\n' +
      '• Akses seluruh empat career track\n' +
      '• Materi dan Quest lanjutan\n' +
      '• Review Capstone oleh praktisi sesuai ketentuan layanan\n' +
      '• Sertifikat penyelesaian program, apabila mekanisme penerbitannya sudah tersedia\n\n' +
      'Jawab dalam Rupiah per bulan. Tulis angka saja, contoh: 25000.'
  )
  price(form, 'Pada harga berapa per bulan FYP Premium terasa terlalu murah sehingga kamu meragukan kualitasnya?')
  price(form, 'Pada harga berapa per bulan FYP Premium terasa murah dan memberikan nilai yang sepadan?')
  price(form, 'Pada harga berapa per bulan FYP Premium mulai terasa mahal, tetapi masih kamu pertimbangkan?')
  price(form, 'Pada harga berapa per bulan FYP Premium terasa terlalu mahal sehingga kamu tidak bersedia membelinya?')

  // ---- Halaman 6: Price-point Purchase Intention Test ---------------------
  page(form, 'Niat beli di lima harga')
  form
    .addGridItem()
    .setTitle('Seberapa besar kemungkinan kamu membeli FYP Premium jika harganya sebesar berikut?')
    .setHelpText('Untuk masing-masing harga, pilih satu jawaban.')
    .setRows(CONFIG.pricePoints.map((p) => rupiah(p) + '/bulan'))
    .setColumns(INTENT)
    .setRequired(true)

  // ---- Halaman 7: Model dan metode pembayaran -----------------------------
  page(form, 'Model dan metode pembayaran')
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
    'Jika tersedia program FYP 7-Day Career Proof Sprint yang dibeli satu kali, mencakup learning materials, quiz, ' +
      'Quest tujuh hari, dan satu mini-project, berapa harga yang menurutmu masih masuk akal?',
    [
      'Kurang dari Rp25.000',
      'Rp25.000–Rp50.000',
      'Rp50.001–Rp100.000',
      'Rp100.001–Rp200.000',
      'Lebih dari Rp200.000',
      'Saya tidak bersedia membayar',
    ]
  )
  single(form, 'Jika kamu mengikuti program pengembangan skill berbayar, siapa yang paling mungkin menanggung biayanya?', [
    'Saya sendiri',
    'Orang tua atau keluarga',
    'Kampus atau beasiswa',
    'Kantor atau perusahaan',
    'Belum tahu',
    'Saya tidak bersedia membayar',
  ])
  multi(
    form,
    'Metode pembayaran apa yang paling sering kamu pakai?',
    ['QRIS', 'GoPay', 'OVO', 'DANA', 'ShopeePay', 'Transfer bank atau virtual account', 'Kartu kredit atau debit', 'Pulsa'],
    { other: true }
  )

  // ---- Halaman 8: Alasan tidak membeli dan masukan ------------------------
  page(form, 'Alasan tidak membeli dan masukan')
  multi(
    form,
    'Apa alasan utama kamu mungkin tidak mau bayar?',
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

  const sheet = SpreadsheetApp.create(CONFIG.title + ' (Jawaban)')
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId())
  return { form, sheet }
}

// ================================================================ contact

function createContactForm() {
  const form = FormApp.create(CONFIG.contactTitle)
  form
    .setDescription(
      'Form ini terpisah dari survei harga FYP dan tidak terhubung dengan jawabanmu di sana. ' +
        'Kontakmu hanya dipakai tim FYP untuk mengatur wawancara atau uji coba, tidak dibagikan ke pihak lain, ' +
        'dan dihapus setelah riset selesai.'
    )
    .setCollectEmail(false)
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(false)
    .setConfirmationMessage('Terima kasih! Tim FYP akan menghubungimu lewat kontak yang kamu tulis.')

  multi(form, 'Kamu mau ikut apa?', ['Wawancara 15 menit (online)', 'Uji coba (pilot) aplikasi FYP'])
  form.addTextItem().setTitle('Nama panggilan').setRequired(true)
  form
    .addTextItem()
    .setTitle('Email atau nomor WhatsApp')
    .setHelpText('Hanya untuk menghubungimu soal wawancara atau uji coba.')
    .setRequired(true)
  single(form, 'Bidang karier yang paling kamu minati (opsional)', TRACKS).setRequired(false)
  multi(form, 'Persetujuan', ['Saya berusia 18 tahun ke atas dan setuju dihubungi tim FYP untuk keperluan di atas'])

  const sheet = SpreadsheetApp.create(CONFIG.contactTitle + ' (Kontak)')
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId())
  return { form, sheet }
}

// ================================================================ helpers

function page(form, title, description) {
  const item = form.addPageBreakItem().setTitle(title)
  if (description) item.setHelpText(description)
  return item
}

function single(form, title, choices, opts) {
  const item = form.addMultipleChoiceItem().setTitle(title).setChoiceValues(choices).setRequired(true)
  if (opts && opts.other) item.showOtherOption(true)
  if (opts && opts.help) item.setHelpText(opts.help)
  return item
}

function multi(form, title, choices, opts) {
  const item = form.addCheckboxItem().setTitle(title).setChoiceValues(choices).setRequired(true)
  if (opts && opts.other) item.showOtherOption(true)
  if (opts && opts.help) item.setHelpText(opts.help)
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
