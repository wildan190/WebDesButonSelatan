export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') || ''
  const kegiatan = await findKegiatanBySlug(slug, true)

  if (!kegiatan) {
    throw createError({ statusCode: 404, statusMessage: 'Kegiatan tidak ditemukan.' })
  }

  const serupa = await findKegiatanSerupa(kegiatan.kategori, kegiatan.id, 3)

  return { ...kegiatan, serupa }
})
