export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))

  await deleteBumdes(id)

  return { ok: true }
})
