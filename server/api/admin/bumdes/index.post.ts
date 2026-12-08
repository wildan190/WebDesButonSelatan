export default defineEventHandler(async (event) => {
  await requireUser(event)
  const body = await readBody(event)

  if (!String(body?.nama || '').trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Nama unit BUMDes wajib diisi.' })
  }

  const id = await createBumdes(body)

  return { ok: true, id }
})
