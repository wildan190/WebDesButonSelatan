export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))

  await deletePengaduan(id)

  return { ok: true }
})
