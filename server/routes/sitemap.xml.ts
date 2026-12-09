interface BarisSlug {
  slug: string
  updated_at: string | null
}

interface EntriSitemap {
  lokasi: string
  lastmod?: string
  frekuensi?: string
  prioritas?: string
}

/** Membangun satu blok <url> pada sitemap. */
function entriXml(origin: string, entri: EntriSitemap): string {
  const baris = [`  <url>`, `    <loc>${origin}${entri.lokasi}</loc>`]
  if (entri.lastmod) baris.push(`    <lastmod>${entri.lastmod}</lastmod>`)
  if (entri.frekuensi) baris.push(`    <changefreq>${entri.frekuensi}</changefreq>`)
  if (entri.prioritas) baris.push(`    <priority>${entri.prioritas}</priority>`)
  baris.push('  </url>')
  return baris.join('\n')
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const origin = String(config.public.siteUrl || '').replace(/\/$/, '') || getRequestURL(event).origin

  const halamanStatis: EntriSitemap[] = [
    { lokasi: '/', frekuensi: 'daily', prioritas: '1.0' },
    { lokasi: '/profil', frekuensi: 'monthly', prioritas: '0.8' },
    { lokasi: '/kegiatan', frekuensi: 'weekly', prioritas: '0.8' },
    { lokasi: '/berita', frekuensi: 'daily', prioritas: '0.8' },
    { lokasi: '/pengumuman', frekuensi: 'weekly', prioritas: '0.7' },
    { lokasi: '/bumdes', frekuensi: 'monthly', prioritas: '0.7' },
    { lokasi: '/informasi', frekuensi: 'monthly', prioritas: '0.7' },
    { lokasi: '/galeri', frekuensi: 'weekly', prioritas: '0.6' },
    { lokasi: '/kontak', frekuensi: 'yearly', prioritas: '0.6' }
  ]

  // Halaman detail bersumber dari basis data (hanya konten yang dipublikasikan).
  const sumberDetail: Array<{ prefix: string, tabel: string }> = [
    { prefix: '/berita/', tabel: 'berita' },
    { prefix: '/kegiatan/', tabel: 'kegiatan' },
    { prefix: '/bumdes/', tabel: 'bumdes' },
    { prefix: '/pengumuman/', tabel: 'pengumuman' },
    { prefix: '/informasi/', tabel: 'informasi' }
  ]

  const entriDinamis: EntriSitemap[] = []
  await Promise.all(sumberDetail.map(async ({ prefix, tabel }) => {
    const baris = await dbQuery<BarisSlug>(
      `SELECT slug, updated_at FROM \`${tabel}\` WHERE published = 1 ORDER BY updated_at DESC`
    )
    for (const item of baris) {
      if (!item.slug) continue
      entriDinamis.push({
        lokasi: `${prefix}${item.slug}`,
        lastmod: item.updated_at ? String(item.updated_at).slice(0, 10) : undefined,
        frekuensi: 'monthly',
        prioritas: '0.6'
      })
    }
  }))

  const semua = [...halamanStatis, ...entriDinamis]
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...semua.map(entri => entriXml(origin, entri)),
    '</urlset>',
    ''
  ].join('\n')

  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return xml
})
