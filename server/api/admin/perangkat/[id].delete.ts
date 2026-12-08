export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))

  await deletePerangkat(id)

  return { ok: true }
})
