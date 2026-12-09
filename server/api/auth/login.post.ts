export default defineEventHandler(async (event) => {
  const body = await readBody<{ username?: string, password?: string }>(event)
  const identifier = (body?.username || '').trim()
  const password = body?.password || ''

  if (!identifier || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Username/email dan password wajib diisi.' })
  }

  const user = await findPenggunaByLogin(identifier)
  if (!user || !user.aktif || !verifyPassword(password, user.password)) {
    throw createError({ statusCode: 401, statusMessage: 'Username/email atau password salah.' })
  }

  await createSession(event, user.id)

  return {
    user: {
      id: user.id,
      nama: user.nama,
      username: user.username,
      email: user.email,
      role: user.role
    }
  }
})
