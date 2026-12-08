export default defineEventHandler(async (event) => {
  await requireUser(event)
  const body = await readBody(event)

  if (!String(body?.nama || '').trim() || !String(body?.jabatan || '').trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Nama dan jabatan wajib diisi.' })
  }

  const id = await createPerangkat(body)

  return { ok: true, id }
})
