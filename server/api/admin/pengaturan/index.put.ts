export default defineEventHandler(async (event) => {
  await requireUser(event)
  const body = await readBody<Record<string, unknown>>(event)

  if (!body || typeof body !== 'object') {
    throw createError({ statusCode: 400, statusMessage: 'Data pengaturan tidak valid.' })
  }

  const values: Record<string, string> = {}
  for (const [key, value] of Object.entries(body)) {
    values[key] = value === null || value === undefined ? '' : String(value)
  }

  await savePengaturan(values)

  return { ok: true }
})
