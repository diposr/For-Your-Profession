/**
 * Creates the three Google Forms for FYP concierge cohort 1 (simulation #1,
 * Junior Data Analyst). Each form gets its own response spreadsheet.
 * Materials and process: concierge/README.md.
 *
 *   1. Registration & screening: contact details + consent
 *   2. Submission: v1/v2 links, five key numbers, process & reflection
 *   3. Closing survey: usefulness, behaviour change, publication consent
 *
 * The forms ask for an email so answers can be joined in the tracking sheet
 * (concierge/templates/tracking-peserta.csv). They do not collect Google
 * account emails automatically.
 *
 * How to use:
 *   1. https://script.google.com → New project (keep it separate from the
 *      WTP survey project) → paste this whole file
 *   2. Adjust CC_CONFIG if the dates change
 *   3. Select createConciergeForms → Run → allow access when Google asks
 *   4. Open the Execution log for the links of all forms and sheets
 *
 * Every run creates NEW forms. Edit forms that are already live in Google
 * Forms itself, so their responses stay together.
 */

const CC_CONFIG = {
  cohort: 'Kohort 1',
  title: 'FYP Simulasi Junior Data Analyst',
  window: '6–20 Januari 2027',
  v1Deadline: 'Rabu, 13 Januari 2027, 23.59 WIB',
  v1Feedback: 'Jumat, 15 Januari 2027',
  v2Deadline: 'Senin, 18 Januari 2027, 23.59 WIB',
  finalFeedback: 'Rabu, 20 Januari 2027',
  /** Upper bound for the Rupiah key numbers. */
  maxRupiah: 100000000000,
}

const CC_DISCLAIMER = 'Ini latihan simulasi dengan perusahaan dan data fiktif, bukan magang dan bukan sertifikasi.'

function createConciergeForms() {
  const forms = [
    ['PENDAFTARAN', ccCreateRegistrationForm()],
    ['SUBMIT SIMULASI', ccCreateSubmissionForm()],
    ['SURVEI PENUTUP', ccCreateClosingSurvey()],
  ]
  for (const [label, made] of forms) {
    Logger.log(label)
    Logger.log('  Edit:           ' + made.form.getEditUrl())
    Logger.log('  Link responden: ' + made.form.getPublishedUrl())
    Logger.log('  Sheet jawaban:  ' + made.sheet.getUrl())
  }
}

// ================================================================ registration

function ccCreateRegistrationForm() {
  const title = CC_CONFIG.title + ': Pendaftaran ' + CC_CONFIG.cohort
  const form = FormApp.create(title)
  form
    .setDescription(
      'Latihan satu kasus kerja Junior Data Analyst (e-commerce fiktif): brief dari "atasan", data penjualan setahun, ' +
        'lalu memo rekomendasi. Kamu mendapat feedback per kriteria dari tim FYP dan praktisi data, plus satu kesempatan revisi. ' +
        'Estimasi 4–6 jam, dicicil selama ' + CC_CONFIG.window + '. Gratis untuk kohort pertama.\n\n' +
        CC_DISCLAIMER + '\n\n' +
        'Data di form ini hanya dipakai tim FYP untuk mengatur kohort dan riset produk, tidak dibagikan ke pihak lain, ' +
        'dan kontakmu dihapus setelah riset selesai.'
    )
    .setCollectEmail(false)
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(false)
    .setConfirmationMessage(
      'Terima kasih sudah mendaftar! Tim FYP akan menghubungimu lewat email atau WhatsApp sebelum kohort dimulai.'
    )

  form.addTextItem().setTitle('Nama panggilan').setRequired(true)
  ccEmail(form, 'Email', 'Dipakai untuk mengirim brief, data, dan feedback.')
  form
    .addTextItem()
    .setTitle('Nomor WhatsApp')
    .setHelpText('Untuk koordinasi kohort. Contoh: 0812xxxxxxx')
    .setRequired(true)
  ccSingle(form, 'Status kamu saat ini', [
    'Mahasiswa tingkat akhir',
    'Lulus ≤ 1 tahun',
    'Lulus > 1 tahun',
    'Sudah bekerja, ingin pindah ke bidang data',
  ], { other: true })
  form.addTextItem().setTitle('Kampus dan jurusan (opsional)').setRequired(false)
  ccMulti(form, 'Posisi yang sedang atau akan kamu lamar', [
    'Data Analyst',
    'Business Intelligence / Business Analyst',
    'Data Scientist',
  ], { other: true })
  ccSingle(form, 'Kapan kamu berencana melamar?', [
    'Sedang melamar sekarang',
    'Dalam 1–3 bulan',
    'Lebih dari 3 bulan lagi',
    'Belum tahu',
  ])
  ccSingle(form, 'Kemampuan SQL kamu', [
    'Belum pernah memakai',
    'Dasar (SELECT, WHERE, GROUP BY)',
    'Bisa JOIN dan subquery',
    'Mahir (window function, CTE, dll.)',
  ])
  ccSingle(form, 'Kemampuan spreadsheet kamu (Google Sheets/Excel)', [
    'Belum pernah memakai untuk analisis',
    'Dasar (rumus, filter, sort)',
    'Pivot table dan lookup',
    'Mahir',
  ])
  ccSingle(form, 'Pernah mengerjakan take-home test atau case interview untuk lamaran kerja?', ['Pernah', 'Belum'])
  ccSingle(
    form,
    'Bisa mengikuti jadwal ' + CC_CONFIG.window + '? (total 4–6 jam, submit v1 paling lambat ' + CC_CONFIG.v1Deadline + ')',
    ['Bisa', 'Belum yakin', 'Tidak bisa']
  )
  ccSingle(form, 'Dari mana kamu tahu kohort ini?', [
    'Instagram',
    'LinkedIn',
    'Grup WhatsApp/Telegram kampus atau komunitas',
    'Teman',
    'Diajak setelah wawancara dengan tim FYP',
  ], { other: true })
  ccMulti(form, 'Persetujuan', [
    'Saya berusia 18 tahun ke atas dan setuju data di form ini dipakai tim FYP untuk mengatur kohort dan riset produk',
  ])

  return ccWithSheet(form, title)
}

// ================================================================ submission

function ccCreateSubmissionForm() {
  const title = CC_CONFIG.title + ': Submit Simulasi #1'
  const form = FormApp.create(title)
  form
    .setDescription(
      'Form submit Simulasi #1 (Rumah Rapi). Pakai form yang sama untuk versi 1 dan revisi (versi 2).\n\n' +
        'Batas v1: ' + CC_CONFIG.v1Deadline + '. Batas v2: ' + CC_CONFIG.v2Deadline + '.\n' +
        'Pastikan semua link bisa dibuka oleh "siapa saja yang memiliki link".\n\n' +
        CC_DISCLAIMER
    )
    .setCollectEmail(false)
    .setAllowResponseEdits(false)
    .setConfirmationMessage(
      'Terima kasih, submission-mu sudah masuk! Feedback v1 dikirim paling lambat ' + CC_CONFIG.v1Feedback +
        ', dan feedback akhir paling lambat ' + CC_CONFIG.finalFeedback + '.'
    )

  ccEmail(form, 'Email (sama dengan saat mendaftar)', 'Dipakai untuk mencocokkan submission dengan pendaftaranmu.')
  ccSingle(form, 'Versi yang dikirim', ['v1 (pertama)', 'v2 (revisi setelah feedback)'])
  ccUrl(form, 'Link memo (maks. 2 halaman atau 5 slide)', 'Google Docs, Google Slides, atau PDF di Drive.')
  ccUrl(form, 'Link file kerja (query SQL, spreadsheet, atau notebook)', 'Google Sheets, GitHub, Colab, dll.')

  ccPage(
    form,
    'Lima angka kunci',
    'Pakai definisi dan periode di brief: net revenue = items_subtotal − discount_amount, hanya order completed. ' +
      'Sebelum = Mei–Jul 2026, sesudah = Sep–Nov 2026, rata-rata per bulan. ' +
      'Kalau di v2 angkamu berubah, tulis angka terbarumu.'
  )
  ccRupiah(form, 'K1. Rata-rata net revenue per bulan, Mei–Jul 2026')
  ccRupiah(form, 'K2. Rata-rata net revenue per bulan, Sep–Nov 2026')
  ccPercent(form, 'K3. Perubahan rata-rata jumlah order per bulan, Sep–Nov vs Mei–Jul (%)')
  ccPercent(form, 'K4. Perubahan AOV, Sep–Nov vs Mei–Jul (%)')
  ccPercent(form, 'K5. Perubahan rata-rata jumlah order pelanggan lama (returning) per bulan, Sep–Nov vs Mei–Jul (%)')

  ccPage(form, 'Proses pengerjaan', 'Jawaban di bagian ini tidak memengaruhi penilaian. Kami pakai untuk memperbaiki simulasinya.')
  ccMulti(form, 'Tools yang kamu pakai', [
    'SQL',
    'Google Sheets / Excel',
    'Python',
    'R',
    'Looker Studio / Tableau / Power BI',
  ], { other: true })
  ccSingle(form, 'Apakah kamu memakai AI (chatbot, autocomplete, dll.)?', ['Tidak', 'Ya'], {
    help: 'Memakai AI boleh dan tidak mengurangi nilai. Kami hanya minta kamu jujur.',
  })
  form
    .addParagraphTextItem()
    .setTitle('Kalau ya: AI kamu pakai untuk apa, dan bagaimana kamu mengecek hasilnya?')
    .setRequired(false)
  form
    .addTextItem()
    .setTitle('Perkiraan total jam pengerjaan versi ini')
    .setHelpText('Angka saja, boleh desimal dengan titik. Contoh: 4.5')
    .setValidation(
      FormApp.createTextValidation()
        .setHelpText('Tulis angka antara 0 dan 100.')
        .requireNumberBetween(0, 100)
        .build()
    )
    .setRequired(true)
  form
    .addParagraphTextItem()
    .setTitle('Refleksi singkat: bagian tersulit, dan apa yang akan kamu cek lagi kalau punya waktu lebih')
    .setValidation(
      FormApp.createParagraphTextValidation()
        .setHelpText('Maksimal 500 karakter.')
        .requireTextLengthLessThanOrEqualTo(500)
        .build()
    )
    .setRequired(true)

  return ccWithSheet(form, title)
}

// ================================================================ closing survey

function ccCreateClosingSurvey() {
  const title = CC_CONFIG.title + ': Survei Penutup ' + CC_CONFIG.cohort
  const form = FormApp.create(title)
  form
    .setDescription(
      'Terima kasih sudah ikut! Survei ini sekitar 5 menit. Jawaban jujur, termasuk kritik, paling membantu kami. ' +
        'Email dipakai untuk mencocokkan jawaban dengan submission-mu. Kutipan hanya dipakai sesuai izin yang kamu pilih di bawah.'
    )
    .setCollectEmail(false)
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(false)
    .setConfirmationMessage('Terima kasih banyak! Jawabanmu sudah kami terima.')

  ccEmail(form, 'Email (sama dengan saat mendaftar)')
  form
    .addScaleItem()
    .setTitle('Seberapa berguna feedback dari simulasi ini untuk persiapan lamaranmu?')
    .setBounds(1, 5)
    .setLabels('Tidak berguna', 'Sangat berguna')
    .setRequired(true)
  form
    .addParagraphTextItem()
    .setTitle('Sebutkan satu hal yang akan kamu lakukan berbeda di take-home test atau case interview berikutnya')
    .setHelpText('Kalau tidak ada, tulis "tidak ada". Itu juga jawaban yang berguna.')
    .setRequired(true)
  ccMulti(form, 'Bagian mana yang paling berguna? (maks. 2)', [
    'Brief dan data yang terasa seperti kerjaan sungguhan',
    'Rubrik yang bisa dibaca sejak awal',
    'Feedback per kriteria',
    'Kesempatan revisi',
    'Ringkasan "seperti apa jawaban yang kuat"',
  ], { other: true, max: 2 })
  form
    .addParagraphTextItem()
    .setTitle('Apa yang paling perlu diperbaiki dari simulasi ini?')
    .setRequired(false)
  ccSingle(form, 'Tingkat kesulitan kasusnya', ['Terlalu mudah', 'Pas', 'Terlalu sulit'])
  ccSingle(form, 'Waktu yang kamu habiskan dibanding perkiraan 4–6 jam', ['Lebih singkat', 'Sesuai', 'Lebih lama'])
  form
    .addScaleItem()
    .setTitle('Seberapa mungkin kamu merekomendasikan simulasi ini ke teman yang sedang melamar posisi data?')
    .setBounds(0, 10)
    .setLabels('Sangat tidak mungkin', 'Sangat mungkin')
    .setRequired(true)
  form
    .addParagraphTextItem()
    .setTitle('Sebelum ikut ini, apa yang biasanya kamu lakukan untuk berlatih mengerjakan kasus atau tes analisis?')
    .setRequired(false)
  ccSingle(
    form,
    'Boleh studi kasusmu dipajang di portfolio FYP?',
    ['Tidak (default)', 'Ya, aku akan mengatur sendiri di aplikasi FYP'],
    { help: 'Defaultnya tidak dipajang. Kamu bisa mengubah atau menarik izin kapan saja.' }
  )
  ccSingle(form, 'Boleh jawabanmu dikutip dalam presentasi tim FYP?', [
    'Tidak boleh',
    'Boleh, tanpa nama (anonim)',
    'Boleh, dengan nama panggilan',
  ])

  return ccWithSheet(form, title)
}

// ================================================================ helpers

function ccWithSheet(form, title) {
  const sheet = SpreadsheetApp.create(title + ' (Jawaban)')
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId())
  return { form, sheet }
}

function ccPage(form, title, description) {
  const item = form.addPageBreakItem().setTitle(title)
  if (description) item.setHelpText(description)
  return item
}

function ccSingle(form, title, choices, opts) {
  const item = form.addMultipleChoiceItem().setTitle(title).setChoiceValues(choices).setRequired(true)
  if (opts && opts.other) item.showOtherOption(true)
  if (opts && opts.help) item.setHelpText(opts.help)
  return item
}

function ccMulti(form, title, choices, opts) {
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

function ccEmail(form, title, help) {
  const item = form
    .addTextItem()
    .setTitle(title)
    .setValidation(FormApp.createTextValidation().setHelpText('Tulis alamat email yang valid.').requireTextIsEmail().build())
    .setRequired(true)
  if (help) item.setHelpText(help)
  return item
}

function ccUrl(form, title, help) {
  return form
    .addTextItem()
    .setTitle(title)
    .setHelpText(help + ' Pastikan aksesnya "siapa saja yang memiliki link".')
    .setValidation(FormApp.createTextValidation().setHelpText('Tulis link lengkap, mis. https://…').requireTextIsUrl().build())
    .setRequired(true)
}

function ccRupiah(form, title) {
  return form
    .addTextItem()
    .setTitle(title)
    .setHelpText('Rupiah, angka saja tanpa titik atau "Rp". Contoh: 250000000')
    .setValidation(
      FormApp.createTextValidation()
        .setHelpText('Tulis angka antara 0 dan ' + CC_CONFIG.maxRupiah + ', tanpa titik atau "Rp".')
        .requireNumberBetween(0, CC_CONFIG.maxRupiah)
        .build()
    )
    .setRequired(true)
}

function ccPercent(form, title) {
  return form
    .addTextItem()
    .setTitle(title)
    .setHelpText('Persen tanpa tanda %, pakai titik untuk desimal dan minus untuk penurunan. Contoh: -12.5')
    .setValidation(
      FormApp.createTextValidation()
        .setHelpText('Tulis angka antara -100 dan 1000, contoh -12.5')
        .requireNumberBetween(-100, 1000)
        .build()
    )
    .setRequired(true)
}
