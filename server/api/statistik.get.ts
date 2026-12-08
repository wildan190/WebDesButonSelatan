export default defineEventHandler(async () => {
  const pengaturan = await getPengaturan()
  const kegiatan = await kegiatanStats()

  const beritaRow = await dbQueryOne<{ total: number }>('SELECT COUNT(*) AS total FROM berita WHERE published = 1')
  const bumdesRow = await dbQueryOne<{ total: number }>('SELECT COUNT(*) AS total FROM bumdes WHERE published = 1')

  return {
    pengaturan,
    kegiatan: {
      total: kegiatan.total,
      selesai: kegiatan.selesai,
      berjalan: kegiatan.berjalan,
      perencanaan: kegiatan.perencanaan,
      anggaran: kegiatan.anggaran,
      perKategori: kegiatan.perKategori
    },
    berita: Number(beritaRow?.total ?? 0),
    bumdes: Number(bumdesRow?.total ?? 0)
  }
})
