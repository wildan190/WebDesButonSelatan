export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{ nama?: string, username?: string, email?: string }>(event)

  const nama = String(body?.nama || '').trim()
  const username = String(body?.username || '').trim()
  const email = nullable(body?.email)

  if (!nama || !username) {
    throw createError({ statusCode: 400, statusMessage: 'Nama dan username wajib diisi.' })
  }
  if (!/^[a-zA-Z0-9._-]{3,60}$/.test(username)) {
    throw createError({ statusCode: 400, statusMessage: 'Username hanya boleh huruf, angka, titik, garis bawah, dan strip (3-60 karakter).' })
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createError({ statusCode: 400, statusMessage: 'Format email tidak valid.' })
  }

  const pemilikUsername = await findPenggunaByUsername(username)
  if (pemilikUsername && pemilikUsername.id !== user.id) {
    throw createError({ statusCode: 409, statusMessage: 'Username sudah digunakan.' })
  }

  if (email) {
    const pemilikEmail = await findPenggunaByEmail(email)
    if (pemilikEmail && pemilikEmail.id !== user.id) {
      throw createError({ statusCode: 409, statusMessage: 'Email sudah digunakan.' })
    }
  }

  await updatePenggunaProfil(user.id, { nama, username, email })

  return { ok: true }
})
