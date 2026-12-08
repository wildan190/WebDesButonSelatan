export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') || ''
  const unit = await findBumdesBySlug(slug)

  if (!unit) {
    throw createError({ statusCode: 404, statusMessage: 'Unit BUMDes tidak ditemukan.' })
  }

  return unit
})
