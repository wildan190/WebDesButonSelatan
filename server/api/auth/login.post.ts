export default defineEventHandler(async (event) => {
  const body = await readBody<{ username?: string, password?: string }>(event)
  const username = (body?.username || '').trim()
  const password = body?.password || ''

  if (!username || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Username dan password wajib diisi.' })
  }

  const user = await findPenggunaByUsername(username)
  if (!user || !user.aktif || !verifyPassword(password, user.password)) {
    throw createError({ statusCode: 401, statusMessage: 'Username atau password salah.' })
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
