const STATUS_VALID = ['baru', 'diproses', 'selesai']

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody<{ status?: string }>(event)

  if (!body?.status || !STATUS_VALID.includes(body.status)) {
    throw createError({ statusCode: 400, statusMessage: 'Status pengaduan tidak valid.' })
  }

  await updatePengaduanStatus(id, body.status)

  return { ok: true }
})
