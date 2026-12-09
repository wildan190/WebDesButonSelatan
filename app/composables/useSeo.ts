interface OpsiSeo {
  /** Judul halaman tanpa sufiks nama desa. */
  judul: string
  /** Deskripsi singkat untuk meta description, Open Graph, dan Twitter. */
  deskripsi?: string
  /** Gambar utama (URL relatif atau absolut). Kosong memakai gambar hero desa. */
  gambar?: string | null
  /** Jenis konten: website (default) atau article untuk halaman detail. */
  tipe?: 'website' | 'article'
  /** Tanggal terbit (YYYY-MM-DD atau ISO) untuk schema artikel. */
  terbit?: string | null
  /** Tanggal pembaruan untuk schema artikel. */
  diubah?: string | null
  /** Nama penulis untuk schema artikel. */
  penulis?: string | null
  /** Bila true, judul dipakai apa adanya tanpa ditambahi nama desa. */
  tanpaSufiks?: boolean
}

/** Mengubah tanggal menjadi ISO 8601 (dengan offset WITA +08:00 bila hanya tanggal). */
function isoWaktu(nilai?: string | null): string | undefined {
  if (!nilai) return undefined
  const teks = String(nilai).trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(teks)) return `${teks}T00:00:00+08:00`
  const tanggal = new Date(teks)
  return Number.isNaN(tanggal.getTime()) ? undefined : tanggal.toISOString()
}

/** Meloloskan karakter berbahaya agar JSON-LD aman ditempatkan di dalam <script>. */
function jsonLdAman(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

/**
 * Menyiapkan meta SEO lengkap untuk satu halaman: judul, deskripsi, canonical,
 * Open Graph, Twitter Card, dan schema.org (JSON-LD).
 */
export function useSeo(opsi: OpsiSeo) {
  const { pengaturan } = usePengaturan()
  const route = useRoute()
  const config = useRuntimeConfig()

  const permintaan = useRequestURL()
  const origin = String(config.public.siteUrl || '').replace(/\/$/, '') || permintaan.origin

  const namaDesa = computed(() => pengaturan.value.nama_desa || 'Desa')
  const namaSitus = computed(() => namaDesa.value || 'Sistem Informasi Desa')

  const judulPenuh = computed(() =>
    opsi.tanpaSufiks ? opsi.judul : `${opsi.judul} - ${namaDesa.value}`
  )

  const deskripsi = computed(() =>
    opsi.deskripsi
    || pengaturan.value.sambutan
    || `Portal resmi ${namaDesa.value}. Informasi pembangunan, berita, dan pelayanan desa.`
  )

  const urlHalaman = computed(() => `${origin}${route.path}`)

  /** Mengubah gambar menjadi URL absolut yang dibutuhkan Open Graph/Twitter. */
  function gambarAbsolut(nilai?: string | null): string | undefined {
    const berkas = nilai || pengaturan.value.gambar_hero || '/img/Pedesaan.jpg'
    if (!berkas) return undefined
    if (/^https?:\/\//i.test(berkas)) return berkas
    return `${origin}${berkas.startsWith('/') ? '' : '/'}${berkas}`
  }

  const gambar = computed(() => gambarAbsolut(opsi.gambar))
  const tipe = computed<'website' | 'article'>(() => opsi.tipe || 'website')

  // --- Schema.org (JSON-LD) -------------------------------------------------
  const organisasi = computed(() => {
    const alamat: Record<string, string> = { '@type': 'PostalAddress', 'addressCountry': 'ID' }
    if (pengaturan.value.alamat) alamat.streetAddress = pengaturan.value.alamat
    if (pengaturan.value.kecamatan) alamat.addressLocality = pengaturan.value.kecamatan
    if (pengaturan.value.kabupaten) alamat.addressRegion = pengaturan.value.kabupaten

    return {
      '@context': 'https://schema.org',
      '@type': 'GovernmentOrganization',
      'name': `Pemerintah ${namaDesa.value}`,
      'alternateName': namaDesa.value,
      'url': `${origin}/`,
      'logo': `${origin}/img/logo.png`,
      'address': alamat,
      ...(pengaturan.value.telepon ? { telephone: pengaturan.value.telepon } : {}),
      ...(pengaturan.value.email ? { email: pengaturan.value.email } : {})
    }
  })

  const situsWeb = computed(() => ({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': namaSitus.value,
    'url': `${origin}/`,
    'inLanguage': 'id-ID'
  }))

  const artikel = computed(() => ({
    '@context': 'https://schema.org',
    '@type': 'Article',
    'headline': opsi.judul,
    'description': deskripsi.value,
    ...(gambar.value ? { image: [gambar.value] } : {}),
    ...(isoWaktu(opsi.terbit) ? { datePublished: isoWaktu(opsi.terbit) } : {}),
    ...(isoWaktu(opsi.diubah || opsi.terbit) ? { dateModified: isoWaktu(opsi.diubah || opsi.terbit) } : {}),
    'author': { '@type': 'Organization', 'name': opsi.penulis || `Pemerintah ${namaDesa.value}` },
    'publisher': { '@type': 'GovernmentOrganization', 'name': `Pemerintah ${namaDesa.value}`, 'logo': { '@type': 'ImageObject', 'url': `${origin}/img/logo.png` } },
    'mainEntityOfPage': { '@type': 'WebPage', '@id': urlHalaman.value },
    'inLanguage': 'id-ID'
  }))

  const skema = computed(() => [
    situsWeb.value,
    organisasi.value,
    ...(tipe.value === 'article' ? [artikel.value] : [])
  ])

  // --- Meta tags ------------------------------------------------------------
  useSeoMeta({
    title: judulPenuh,
    description: deskripsi,
    robots: 'index, follow',

    ogType: tipe,
    ogTitle: judulPenuh,
    ogDescription: deskripsi,
    ogUrl: urlHalaman,
    ogSiteName: namaSitus,
    ogLocale: 'id_ID',
    ogImage: gambar,
    ogImageAlt: opsi.judul,

    twitterCard: 'summary_large_image',
    twitterTitle: judulPenuh,
    twitterDescription: deskripsi,
    twitterImage: gambar,

    articlePublishedTime: computed(() => (tipe.value === 'article' ? isoWaktu(opsi.terbit) : undefined)),
    articleModifiedTime: computed(() => (tipe.value === 'article' ? isoWaktu(opsi.diubah || opsi.terbit) : undefined))
  })

  useHead(() => ({
    link: [
      { rel: 'canonical', href: urlHalaman.value }
    ],
    script: [
      { type: 'application/ld+json', innerHTML: jsonLdAman(skema.value) }
    ]
  }))
}
