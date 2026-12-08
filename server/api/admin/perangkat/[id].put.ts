export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  if (!String(body?.nama || '').trim() || !String(body?.jabatan || '').trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Nama dan jabatan wajib diisi.' })
  }

  await updatePerangkat(id, body)

  return { ok: true }
})
