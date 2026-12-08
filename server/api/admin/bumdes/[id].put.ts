export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  if (!String(body?.nama || '').trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Nama unit BUMDes wajib diisi.' })
  }

  await updateBumdes(id, body)

  return { ok: true }
})
