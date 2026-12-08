export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))

  const unit = await findBumdesById(id)
  if (!unit) {
    throw createError({ statusCode: 404, statusMessage: 'Unit BUMDes tidak ditemukan.' })
  }
  return unit
})
