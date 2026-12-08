export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))

  const berita = await findBeritaById(id)
  if (!berita) {
    throw createError({ statusCode: 404, statusMessage: 'Berita tidak ditemukan.' })
  }
  return berita
})
