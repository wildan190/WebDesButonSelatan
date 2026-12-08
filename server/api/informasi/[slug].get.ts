export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') || ''
  const informasi = await findInformasiBySlug(slug, true)

  if (!informasi) {
    throw createError({ statusCode: 404, statusMessage: 'Informasi tidak ditemukan.' })
  }

  return informasi
})
