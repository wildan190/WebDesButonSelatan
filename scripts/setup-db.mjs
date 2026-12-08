import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { randomBytes, scryptSync } from 'node:crypto'
import mysql from 'mysql2/promise'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Skema dapat berada di repo (scripts/ -> ../server/database) atau di dalam image
// hasil build (.output/server/scripts -> ../database). Pilih yang tersedia.
const jalurSchema = [
  resolve(__dirname, '../server/database/schema.sql'),
  resolve(__dirname, '../database/schema.sql')
].find(jalur => existsSync(jalur))

const DB = {
  host: process.env.NUXT_DB_HOST || '127.0.0.1',
  port: Number(process.env.NUXT_DB_PORT || 3306),
  user: process.env.NUXT_DB_USER || 'root',
  password: process.env.NUXT_DB_PASSWORD || '',
  database: process.env.NUXT_DB_NAME || 'sistem_desa'
}

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

/** Menambah kolom bila belum ada (idempoten) agar database lama ikut diperbarui. */
async function pastikanKolom(connection, tabel, kolom, definisi) {
  const [rows] = await connection.query(
    `SELECT COUNT(*) AS ada FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [DB.database, tabel, kolom]
  )
  if (Number(rows[0].ada) === 0) {
    await connection.query(`ALTER TABLE \`${tabel}\` ADD COLUMN ${definisi}`)
    console.log(`  · Menambahkan kolom baru: ${tabel}.${kolom}`)
  }
}

const pengaturan = [
  ['nama_desa', 'Desa Banabungi'],
  ['kecamatan', 'Kecamatan Kadatua'],
  ['kabupaten', 'Kabupaten Buton Selatan'],
  ['provinsi', 'Sulawesi Tenggara'],
  ['kode_pos', '93781'],
  ['alamat', 'Dusun Pasir Putih Desa Banabungi, Kecamatan Kadatua, Kabupaten Buton Selatan, Provinsi Sulawesi Tenggara'],
  ['telepon', '(0402) 123456'],
  ['email', 'pemdes.banabungi@butonselatankab.go.id'],
  ['kepala_desa', 'La Ode Muhammad Ridwan, S.Sos.'],
  ['nip_kepala_desa', '19850312 201001 1 003'],
  ['sambutan', 'Selamat datang di portal resmi Sistem Informasi Desa. Melalui portal ini kami berkomitmen menyajikan informasi pembangunan, pelayanan, dan potensi desa secara terbuka, cepat, dan akurat bagi seluruh masyarakat.'],
  ['jumlah_penduduk', '2.480'],
  ['jumlah_kk', '612'],
  ['jumlah_laki_laki', '1.246'],
  ['jumlah_perempuan', '1.234'],
  ['luas_wilayah', '1.284'],
  ['jumlah_dusun', '4'],
  ['visi', 'Terwujudnya Desa yang Maju, Mandiri, dan Sejahtera melalui Tata Kelola Pemerintahan yang Bersih dan Pelayanan yang Prima.'],
  ['misi', 'Meningkatkan kualitas infrastruktur desa|Mengembangkan ekonomi kerakyatan melalui BUMDes|Meningkatkan kualitas pelayanan publik|Memberdayakan masyarakat melalui gotong royong|Mewujudkan tata kelola pemerintahan yang transparan dan akuntabel'],
  ['jam_pelayanan', 'Senin - Jumat, 08.00 - 15.00 WITA'],
  ['latitude', '-5.5234'],
  ['longitude', '122.4871']
]

// Slug kegiatan lama (contoh awal) yang perlu dihapus agar digantikan kegiatan terbaru.
const slugKegiatanLama = [
  'pembuatan-jalan-desa-blok-a',
  'jembatan-desa-dusun-iii',
  'perpipaan-air-bersih-desa',
  'bumdes-peternakan-itik',
  'gotong-royong-bersih-desa',
  'renovasi-balai-desa'
]

const kegiatanSeed = [
  {
    judul: 'Kegiatan Padat Karya Tunai Desa (PKTD)',
    slug: 'kegiatan-padat-karya-tunai-desa-pktd',
    kategori: 'lainnya',
    ringkasan: 'Pelaksanaan program Padat Karya Tunai Desa (PKTD) untuk menyerap tenaga kerja warga dalam pembangunan infrastruktur desa.',
    deskripsi: 'Kegiatan Padat Karya Tunai Desa (PKTD) dilaksanakan sebagai upaya pemerintah desa dalam membuka lapangan kerja dan menambah penghasilan masyarakat, khususnya warga berpenghasilan rendah. Program ini sekaligus menjadi sarana pemberdayaan masyarakat dalam pembangunan desa.\n\nMelalui PKTD, pembayaran upah dilakukan secara langsung dan tunai kepada warga pelaksana. Kegiatan difokuskan pada pekerjaan yang bersifat padat karya agar dapat menyerap sebanyak mungkin tenaga kerja dari lingkungan sekitar.\n\nPemerintah Desa Banabungi mengimbau warga yang berminat untuk mendaftar melalui kepala dusun atau aparat desa setempat. Pelaksanaan kegiatan diutamakan bagi warga desa dan dilaksanakan secara bergotong royong.',
    anggaran: 150000000,
    sumber_dana: 'Dana Desa (APBDes) 2026',
    pelaksana: 'TPK Desa Banabungi',
    status: 'berjalan',
    progres: 45,
    tanggal_mulai: '2026-10-28',
    tanggal_selesai: '2026-12-20',
    tahun: 2026
  },
  {
    judul: 'Pembangunan Bak Penampung Air Bersih Desa',
    slug: 'pembangunan-bak-penampung-air-bersih-desa',
    kategori: 'perpipaan_desa',
    ringkasan: 'Pembangunan bak penampung air bersih untuk menjamin ketersediaan dan distribusi air bersih bagi warga desa.',
    deskripsi: 'Pemerintah Desa Banabungi membangun bak penampung air bersih sebagai bagian dari upaya penyediaan sarana air bersih yang layak dan berkelanjutan bagi masyarakat. Bak penampung ini berfungsi menampung dan mendistribusikan air dari sumber mata air desa ke rumah-rumah warga.\n\nPembangunan bak penampung air bersih diharapkan dapat mengatasi permasalahan kesulitan air bersih, terutama pada musim kemarau, serta meningkatkan derajat kesehatan masyarakat.\n\nPekerjaan dilaksanakan secara bergotong royong bersama warga dengan pengawasan teknis dari pemerintah desa dan pendampingan dari tenaga ahli, sehingga hasil pembangunan dapat dimanfaatkan secara berkelanjutan.',
    anggaran: 185000000,
    sumber_dana: 'Dana Desa (APBDes) 2026',
    pelaksana: 'TPK Desa Banabungi',
    status: 'berjalan',
    progres: 40,
    tanggal_mulai: '2026-10-28',
    tanggal_selesai: '2026-12-22',
    tahun: 2026
  },
  {
    judul: 'Sumur Bor Mata Air Minum Desa',
    slug: 'sumur-bor-mata-air-minum-desa',
    kategori: 'perpipaan_desa',
    ringkasan: 'Pengeboran sumur bor sebagai sumber mata air minum bagi masyarakat Desa Banabungi.',
    deskripsi: 'Pengadaan sumur bor mata air minum merupakan program penyediaan sumber air bersih melalui pengeboran air tanah. Sumur bor ini menjadi sumber mata air minum bagi masyarakat yang selama ini mengandalkan sumber air terbatas.\n\nHasil pengeboran diharapkan mampu memenuhi kebutuhan air minum warga, khususnya di dusun yang belum terjangkau jaringan air bersih, serta menjadi cadangan air pada musim kemarau.\n\nKegiatan dilaksanakan dengan pengawasan teknis dari tenaga ahli pengeboran dan melibatkan partisipasi masyarakat. Setelah selesai, sumur bor akan dikelola bersama melalui kelompok pengelola sarana air bersih desa.',
    anggaran: 220000000,
    sumber_dana: 'Dana Desa (APBDes) 2026',
    pelaksana: 'TPK Desa Banabungi',
    status: 'berjalan',
    progres: 35,
    tanggal_mulai: '2026-10-28',
    tanggal_selesai: '2026-12-25',
    tahun: 2026
  },
  {
    judul: 'Kegiatan Ketahanan Pangan Itik Petelur BUMDes Sinar Banabungi Tahun 2025',
    slug: 'ketahanan-pangan-itik-petelur-bumdes-sinar-banabungi',
    kategori: 'bumdes',
    ringkasan: 'Program ketahanan pangan melalui budidaya itik petelur yang dikelola BUMDes Sinar Banabungi Desa Banabungi.',
    deskripsi: 'Kegiatan ketahanan pangan berupa budidaya itik petelur dikelola oleh BUMDes Sinar Banabungi Desa Banabungi pada tahun berjalan 2025. Program ini menjadi salah satu unit usaha unggulan yang mendukung ketersediaan pangan sekaligus meningkatkan Pendapatan Asli Desa.\n\nHasil produksi telur itik dipasarkan kepada masyarakat desa dan pasar kecamatan, sehingga turut mendorong perputaran ekonomi lokal. Kegiatan ini juga membuka peluang usaha dan lapangan kerja bagi warga.\n\nPengelolaan dilakukan secara profesional oleh BUMDes dengan dukungan pemerintah desa melalui penyertaan modal. Ke depan, kapasitas kandang akan ditingkatkan secara bertahap seiring bertambahnya permintaan pasar.',
    anggaran: 120000000,
    sumber_dana: 'Penyertaan Modal Desa (APBDes)',
    pelaksana: 'BUMDes Sinar Banabungi',
    status: 'berjalan',
    progres: 60,
    tanggal_mulai: '2026-10-28',
    tanggal_selesai: '2026-12-30',
    tahun: 2025
  }
]

const beritaSeed = [
  ['Musyawarah Desa Tetapkan Prioritas Pembangunan 2026', 'musdes-prioritas-pembangunan-2026', 'pemerintahan', 'Musyawarah Desa menetapkan prioritas pembangunan infrastruktur dan pemberdayaan ekonomi masyarakat pada tahun anggaran 2026.', 'Pemerintah Desa bersama Badan Permusyawaratan Desa (BPD) dan tokoh masyarakat menggelar Musyawarah Desa (Musdes) untuk menetapkan prioritas pembangunan tahun 2026. Hasil musdes menetapkan pembangunan infrastruktur jalan dan penyediaan air bersih sebagai prioritas utama, disusul pemberdayaan ekonomi melalui BUMDes.', 'Admin Desa', '2026-01-20'],
  ['BUMDes Kembangkan Usaha Peternakan Itik Petelur', 'bumdes-peternakan-itik-petelur', 'ekonomi', 'Unit usaha peternakan itik petelur BUMDes resmi beroperasi dengan kapasitas 500 ekor.', 'Unit usaha peternakan itik petelur yang dikelola BUMDes Desa resmi beroperasi. Kapasitas awal mencapai 500 ekor itik dan akan ditingkatkan secara bertahap seiring bertambahnya permintaan pasar. Program ini diharapkan mampu meningkatkan Pendapatan Asli Desa serta membuka lapangan kerja bagi warga.', 'Admin Desa', '2026-05-30'],
  ['Pencairan Bantuan Langsung Tunai Dana Desa Tahap II', 'blt-dana-desa-tahap-2', 'pengumuman', 'Penyaluran BLT Dana Desa tahap II dilaksanakan di Balai Desa dengan protokol yang tertib.', 'Penyaluran Bantuan Langsung Tunai (BLT) Dana Desa tahap II telah dilaksanakan di Balai Desa. Sebanyak 84 Keluarga Penerima Manfaat (KPM) menerima bantuan secara tertib. Pemerintah desa mengimbau masyarakat untuk memanfaatkan bantuan sebaik mungkin.', 'Admin Desa', '2026-06-15'],
  ['Gotong Royong Bersih Lingkungan Sambut Musim Hujan', 'gotong-royong-bersih-lingkungan', 'kegiatan', 'Warga bersama aparatur desa bergotong royong membersihkan saluran air dan lingkungan.', 'Dalam rangka menyambut musim hujan, warga bersama aparatur desa melaksanakan kegiatan gotong royong membersihkan saluran air dan lingkungan permukiman. Kegiatan ini diharapkan mencegah terjadinya genangan dan penyakit musim hujan.', 'Admin Desa', '2026-02-06']
]

const bumdesSeed = [
  ['Unit Peternakan Itik Petelur', 'unit-peternakan-itik-petelur', 'Peternakan', 'Usaha budidaya itik petelur dengan kapasitas 500 ekor yang dikelola BUMDes Desa. Produksi telur dipasarkan di pasar kecamatan.', 'BUMDes Desa', '0812-3456-7890', 'Telur itik segar|Daging itik|Bibit/DOD itik'],
  ['Unit Penyediaan Air Bersih', 'unit-penyediaan-air-bersih', 'Jasa & Sarana', 'Unit usaha pengelolaan dan penyaluran air bersih bagi warga desa dengan tarif terjangkau.', 'BUMDes Desa', '0812-3456-7891', 'Layanan sambungan air bersih'],
  ['Unit Toko Desa', 'unit-toko-desa', 'Perdagangan', 'Toko desa yang menyediakan kebutuhan pokok dan hasil pertanian warga dengan harga terjangkau.', 'BUMDes Desa', '0812-3456-7892', 'Kebutuhan pokok|Hasil pertanian|Sembako']
]

const perangkatSeed = [
  ['La Ode Muhammad Ridwan, S.Sos.', 'Kepala Desa', '19850312 201001 1 003', '0812-3456-7890', 1],
  ['Siti Aminah, S.E.', 'Sekretaris Desa', '19880720 201203 2 001', '0812-3456-7891', 2],
  ['Ahmad Fauzi', 'Kaur Keuangan', '19900115 201501 1 002', '0812-3456-7892', 3],
  ['Nurhalimah', 'Kaur Umum & Perencanaan', '19920510 201603 2 003', '0812-3456-7893', 4],
  ['La Ode Hasim', 'Kasi Pemerintahan', '19851002 201101 1 004', '0812-3456-7894', 5],
  ['Muhammad Yusuf', 'Kasi Kesejahteraan', '19910325 201401 1 005', '0812-3456-7895', 6],
  ['Kepala Dusun I', 'Kepala Dusun I', null, '0812-3456-7896', 7],
  ['Kepala Dusun II', 'Kepala Dusun II', null, '0812-3456-7897', 8]
]

/**
 * Membaca konten informasi publik dari berkas Markdown sebagai data awal (seed).
 * Frontmatter (title, description, kategori, tanggal, icon) dipetakan ke kolom tabel informasi.
 */
function bacaInformasi() {
  const dir = resolve(__dirname, '../content/informasi')
  // Direktori seed bisa saja tidak ikut terbawa ke image; jangan gagalkan init karenanya.
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter(nama => nama.endsWith('.md'))
    .map((nama) => {
      const mentah = readFileSync(resolve(dir, nama), 'utf-8')
      const cocok = mentah.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
      const front = {}
      let isi = mentah
      if (cocok) {
        isi = cocok[2]
        for (const baris of cocok[1].split(/\r?\n/)) {
          const pemisah = baris.indexOf(':')
          if (pemisah > 0) {
            front[baris.slice(0, pemisah).trim()] = baris.slice(pemisah + 1).trim()
          }
        }
      }
      return {
        judul: front.title || nama.replace(/\.md$/, ''),
        slug: nama.replace(/\.md$/, ''),
        kategori: front.kategori || null,
        ringkasan: front.description || null,
        isi: isi.trim() || null,
        ikon: front.icon || null,
        tanggal: front.tanggal || null
      }
    })
}

async function main() {
  console.log(`→ Menghubungkan ke MySQL ${DB.host}:${DB.port} (user: ${DB.user}, database: ${DB.database})...`)
  const connection = await mysql.createConnection({
    host: DB.host,
    port: DB.port,
    user: DB.user,
    password: DB.password,
    // MySQL 8+/9 memakai caching_sha2_password; izinkan ambil RSA public key saat koneksi non-TLS.
    allowPublicKeyRetrieval: true,
    multipleStatements: true
  })

  console.log('→ Membuat skema database...')
  if (!jalurSchema) {
    throw new Error('File skema (schema.sql) tidak ditemukan.')
  }
  // Nama database mengikuti NUXT_DB_NAME, sehingga perintah CREATE DATABASE/USE
  // yang di-hardcode di schema.sql dibuang (mis. Coolify memakai database "default").
  const schema = readFileSync(jalurSchema, 'utf-8')
    .replace(/CREATE DATABASE[\s\S]*?;/i, '')
    .replace(/USE\s+`[^`]+`;/i, '')

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB.database}\`
       DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    )
  } catch (error) {
    console.warn(`  · Lewati pembuatan database "${DB.database}" (${error?.code || 'tanpa izin CREATE DATABASE'}).`)
  }

  await connection.changeUser({ database: DB.database })
  await connection.query(schema)

  // Migrasi ringan: menambah kolom yang mungkin belum ada pada database lama.
  await pastikanKolom(connection, 'kegiatan', 'foto', '`foto` TEXT AFTER `gambar`')

  console.log('→ Menyiapkan akun admin default...')
  await connection.query(
    `INSERT INTO users (nama, username, email, password, role, aktif)
     VALUES (?, ?, ?, ?, 'superadmin', 1)
     ON DUPLICATE KEY UPDATE nama = VALUES(nama), email = VALUES(email), password = VALUES(password)`,
    ['Administrator Desa', 'admin', 'admin@desa.id', hashPassword('admin123')]
  )

  console.log('→ Mengisi pengaturan desa...')
  for (const [kunci, nilai] of pengaturan) {
    await connection.query(
      'INSERT INTO pengaturan (kunci, nilai) VALUES (?, ?) ON DUPLICATE KEY UPDATE nilai = VALUES(nilai)',
      [kunci, nilai]
    )
  }

  // Hanya diisi saat tabel masih kosong, agar skrip aman dijalankan berulang
  // (mis. sebagai langkah init pada setiap deploy) tanpa menimpa data yang sudah diubah admin.
  const [[{ total: kegiatanCount }]] = await connection.query('SELECT COUNT(*) AS total FROM kegiatan')
  if (kegiatanCount === 0) {
    console.log('→ Menyiapkan data kegiatan desa...')
    // Hapus kegiatan contoh lama bila ada, agar digantikan kegiatan terbaru.
    await connection.query('DELETE FROM kegiatan WHERE slug IN (?)', [slugKegiatanLama])
    for (const k of kegiatanSeed) {
      await connection.query(
        `INSERT INTO kegiatan (judul, slug, kategori, ringkasan, deskripsi, anggaran, sumber_dana, pelaksana, status, progres, tanggal_mulai, tanggal_selesai, tahun, lokasi, published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [k.judul, k.slug, k.kategori, k.ringkasan, k.deskripsi, k.anggaran, k.sumber_dana, k.pelaksana, k.status, k.progres, k.tanggal_mulai, k.tanggal_selesai, k.tahun, 'Desa Banabungi']
      )
    }
  }

  const [[{ total: beritaCount }]] = await connection.query('SELECT COUNT(*) AS total FROM berita')
  if (beritaCount === 0) {
    console.log('→ Mengisi data contoh berita...')
    for (const b of beritaSeed) {
      await connection.query(
        `INSERT INTO berita (judul, slug, kategori, ringkasan, isi, penulis, tanggal, published)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        [b[0], b[1], b[2], b[3], b[4], b[5], b[6]]
      )
    }
  }

  const [[{ total: bumdesCount }]] = await connection.query('SELECT COUNT(*) AS total FROM bumdes')
  if (bumdesCount === 0) {
    console.log('→ Mengisi data contoh BUMDes...')
    for (const u of bumdesSeed) {
      await connection.query(
        `INSERT INTO bumdes (nama, slug, bidang, deskripsi, pengelola, kontak, produk, published)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        u
      )
    }
  }

  const [[{ total: perangkatCount }]] = await connection.query('SELECT COUNT(*) AS total FROM perangkat')
  if (perangkatCount === 0) {
    console.log('→ Mengisi data contoh perangkat desa...')
    for (const p of perangkatSeed) {
      await connection.query(
        'INSERT INTO perangkat (nama, jabatan, nip, telepon, urutan) VALUES (?, ?, ?, ?, ?)',
        p
      )
    }
  }

  const [[{ total: informasiCount }]] = await connection.query('SELECT COUNT(*) AS total FROM informasi')
  if (informasiCount === 0) {
    console.log('→ Mengisi data contoh informasi publik...')
    let urutan = 1
    for (const info of bacaInformasi()) {
      await connection.query(
        `INSERT INTO informasi (judul, slug, kategori, ringkasan, isi, ikon, tanggal, urutan, published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [info.judul, info.slug, info.kategori, info.ringkasan, info.isi, info.ikon, info.tanggal, urutan++]
      )
    }
  }

  const [[{ total: pengumumanCount }]] = await connection.query('SELECT COUNT(*) AS total FROM pengumuman')
  if (pengumumanCount === 0) {
    console.log('→ Mengisi data contoh pengumuman...')
    const pengumumanSeed = [
      {
        judul: 'Pelayanan Administrasi Kependudukan Diliburkan Sementara',
        slug: 'pelayanan-administrasi-diliburkan-sementara',
        ringkasan: 'Pelayanan administrasi di kantor desa diliburkan sementara pada 9-10 Desember 2026 dan kembali normal pada 11 Desember 2026.',
        isi: `## Pemberitahuan

Sehubungan dengan kegiatan **Bimbingan Teknis Aparatur Desa**, pelayanan administrasi di kantor desa diliburkan sementara pada:

- **Tanggal:** 9 - 10 Desember 2026
- **Pelayanan kembali normal:** 11 Desember 2026

Kami mohon maaf atas ketidaknyamanannya. Untuk keperluan mendesak, silakan menghubungi perangkat desa melalui kontak yang tersedia.`,
        penting: 1,
        tanggal: '2026-12-06',
        urutan: 1
      },
      {
        judul: 'Jadwal Posyandu Balita dan Lansia Bulan Desember',
        slug: 'jadwal-posyandu-desember',
        ringkasan: 'Posyandu balita dan lansia dilaksanakan pada 12 Desember 2026 di Balai Desa mulai pukul 08.00 WITA.',
        isi: `## Jadwal Posyandu

Posyandu balita dan lansia akan dilaksanakan pada:

- **Hari/Tanggal:** Sabtu, 12 Desember 2026
- **Waktu:** 08.00 - 11.00 WITA
- **Tempat:** Balai Desa

Masyarakat diimbau membawa buku KIA dan Kartu Menuju Sehat (KMS).`,
        penting: 0,
        tanggal: '2026-12-04',
        urutan: 2
      }
    ]

    for (const item of pengumumanSeed) {
      await connection.query(
        `INSERT INTO pengumuman (judul, slug, ringkasan, isi, penting, tanggal, urutan, published)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        [item.judul, item.slug, item.ringkasan, item.isi, item.penting, item.tanggal, item.urutan]
      )
    }
  }

  await connection.end()
  console.log('\n✓ Setup database selesai.')
  console.log('  Database : ' + DB.database)
  console.log('  Login    : admin / admin123')
}

main().catch((error) => {
  console.error('\n✗ Gagal setup database:', error.message)
  if (error.code) console.error('  Kode:', error.code)
  if (error.sqlMessage) console.error('  SQL :', error.sqlMessage)
  process.exit(1)
})
