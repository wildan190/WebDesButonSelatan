export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') || ''
  const berita = await findBeritaBySlug(slug, true)

  if (!berita) {
    throw createError({ statusCode: 404, statusMessage: 'Berita tidak ditemukan.' })
  }

  await incrementBeritaViews(berita.id)
  const serupa = await findBeritaSerupa(berita.kategori, berita.id, 3)

  return { ...berita, views: berita.views + 1, serupa }
})
