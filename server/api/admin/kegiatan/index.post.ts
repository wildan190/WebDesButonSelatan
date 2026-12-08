export default defineEventHandler(async (event) => {
  await requireUser(event)
  const body = await readBody(event)

  if (!String(body?.judul || '').trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Judul kegiatan wajib diisi.' })
  }

  const id = await createKegiatan(body)

  return { ok: true, id }
})
