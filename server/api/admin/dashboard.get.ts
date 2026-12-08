export default defineEventHandler(async (event) => {
  await requireUser(event)

  const kegiatan = await kegiatanStats()
  const pengaduan = await pengaduanStats()

  const beritaRow = await dbQueryOne<{ total: number }>('SELECT COUNT(*) AS total FROM berita')
  const bumdesRow = await dbQueryOne<{ total: number }>('SELECT COUNT(*) AS total FROM bumdes')

  const terbaruKegiatan = await findKegiatanList({ limit: 5 })
  const pengaduanTerbaru = await findPengaduanList({ limit: 5 })

  return {
    kegiatan,
    pengaduan,
    berita: Number(beritaRow?.total ?? 0),
    bumdes: Number(bumdesRow?.total ?? 0),
    terbaruKegiatan: terbaruKegiatan.data,
    pengaduanTerbaru: pengaduanTerbaru.data
  }
})
