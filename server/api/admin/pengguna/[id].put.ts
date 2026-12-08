export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody<{ nama?: string, username?: string, password?: string, email?: string, role?: string, aktif?: boolean }>(event)

  const nama = String(body?.nama || '').trim()
  const username = String(body?.username || '').trim()

  if (!nama || !username) {
    throw createError({ statusCode: 400, statusMessage: 'Nama dan username wajib diisi.' })
  }
  if (body?.password && body.password.length < 6) {
    throw createError({ statusCode: 400, statusMessage: 'Password minimal 6 karakter.' })
  }

  const existing = await findPenggunaByUsername(username)
  if (existing && existing.id !== id) {
    throw createError({ statusCode: 409, statusMessage: 'Username sudah digunakan.' })
  }

  await updatePengguna(id, { ...body, nama, username })

  return { ok: true }
})
