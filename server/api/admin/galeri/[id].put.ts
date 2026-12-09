export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  if (!String(body?.judul || '').trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Judul foto wajib diisi.' })
  }
  if (!String(body?.gambar || '').trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Gambar wajib diunggah.' })
  }

  await updateGaleri(id, body)

  return { ok: true }
})
