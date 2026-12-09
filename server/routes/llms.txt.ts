interface BarisJudul {
  judul: string
  slug: string
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const origin = String(config.public.siteUrl || '').replace(/\/$/, '') || getRequestURL(event).origin

  const pengaturan = await getPengaturan()
  const namaDesa = pengaturan.nama_desa || 'Desa'
  const ringkasan = pengaturan.sambutan
    || `Portal resmi Pemerintah ${namaDesa}. Media informasi, transparansi pembangunan, dan pelayanan publik desa.`

  const berita = await dbQuery<BarisJudul>(
    'SELECT judul, slug FROM berita WHERE published = 1 ORDER BY tanggal DESC LIMIT 5'
  )

  const baris: string[] = []
  baris.push(`# Pemerintah ${namaDesa}`)
  baris.push('')
  baris.push(`> ${ringkasan}`)
  baris.push('')
  baris.push(`Situs resmi Pemerintah ${namaDesa}${pengaturan.kecamatan ? `, Kecamatan ${pengaturan.kecamatan}` : ''}${pengaturan.kabupaten ? `, Kabupaten ${pengaturan.kabupaten}` : ''}.`)
  baris.push('')

  baris.push('## Profil & Layanan')
  baris.push(`- [Profil Desa](${origin}/profil): Sejarah, visi-misi, demografi, dan struktur pemerintahan desa.`)
  baris.push(`- [Kegiatan Pembangunan](${origin}/kegiatan): Dokumentasi kegiatan dan proyek pembangunan desa.`)
  baris.push(`- [BUMDes](${origin}/bumdes): Unit usaha milik desa dan produk unggulan.`)
  baris.push(`- [Kontak & Pengaduan](${origin}/kontak): Alamat, kontak, dan kanal pengaduan masyarakat.`)
  baris.push('')

  baris.push('## Informasi Publik')
  baris.push(`- [Berita Desa](${origin}/berita): Kabar terbaru pemerintahan dan kegiatan desa.`)
  baris.push(`- [Pengumuman](${origin}/pengumuman): Pengumuman dan pemberitahuan resmi desa.`)
  baris.push(`- [Informasi Publik](${origin}/informasi): Dokumen keterbukaan informasi dan pelayanan.`)
  baris.push(`- [Galeri Desa](${origin}/galeri): Dokumentasi foto desa.`)
  baris.push('')

  if (berita.length) {
    baris.push('## Berita Terbaru')
    for (const item of berita) {
      baris.push(`- [${item.judul}](${origin}/berita/${item.slug})`)
    }
    baris.push('')
  }

  baris.push('## Kontak')
  if (pengaturan.alamat) baris.push(`- Alamat: ${pengaturan.alamat}`)
  if (pengaturan.telepon) baris.push(`- Telepon: ${pengaturan.telepon}`)
  if (pengaturan.email) baris.push(`- Email: ${pengaturan.email}`)
  baris.push('')

  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return baris.join('\n')
})
