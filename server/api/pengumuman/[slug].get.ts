export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') || ''
  const pengumuman = await findPengumumanBySlug(slug, true)

  if (!pengumuman) {
    throw createError({ statusCode: 404, statusMessage: 'Pengumuman tidak ditemukan.' })
  }

  return pengumuman
})
