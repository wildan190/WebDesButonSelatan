export default defineEventHandler(async (event) => {
  await requireUser(event)
  const body = await readBody(event)

  if (!String(body?.judul || '').trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Judul informasi wajib diisi.' })
  }

  const id = await createInformasi(body)

  return { ok: true, id }
})
