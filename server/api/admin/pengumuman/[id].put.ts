export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  if (!String(body?.judul || '').trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Judul pengumuman wajib diisi.' })
  }

  await updatePengumuman(id, body)

  return { ok: true }
})
