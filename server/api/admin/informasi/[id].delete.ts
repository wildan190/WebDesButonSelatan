export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))

  await deleteInformasi(id)

  return { ok: true }
})
