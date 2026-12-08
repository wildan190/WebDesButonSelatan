export default defineEventHandler(async (event) => {
  await requireUser(event)
  const body = await readBody<{ nama?: string, username?: string, password?: string, email?: string, role?: string, aktif?: boolean }>(event)

  const nama = String(body?.nama || '').trim()
  const username = String(body?.username || '').trim()
  const password = String(body?.password || '')

  if (!nama || !username) {
    throw createError({ statusCode: 400, statusMessage: 'Nama dan username wajib diisi.' })
  }
  if (password.length < 6) {
    throw createError({ statusCode: 400, statusMessage: 'Password minimal 6 karakter.' })
  }
  if (await findPenggunaByUsername(username)) {
    throw createError({ statusCode: 409, statusMessage: 'Username sudah digunakan.' })
  }

  const id = await createPengguna({ ...body, nama, username, password })

  return { ok: true, id }
})
