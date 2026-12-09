export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{ passwordLama?: string, passwordBaru?: string }>(event)

  const passwordLama = String(body?.passwordLama || '')
  const passwordBaru = String(body?.passwordBaru || '')

  if (!passwordLama || !passwordBaru) {
    throw createError({ statusCode: 400, statusMessage: 'Password lama dan password baru wajib diisi.' })
  }
  if (passwordBaru.length < 6) {
    throw createError({ statusCode: 400, statusMessage: 'Password baru minimal 6 karakter.' })
  }
  if (passwordLama === passwordBaru) {
    throw createError({ statusCode: 400, statusMessage: 'Password baru harus berbeda dari password lama.' })
  }

  const row = await findPenggunaPassword(user.id)
  if (!row || !verifyPassword(passwordLama, row.password)) {
    throw createError({ statusCode: 400, statusMessage: 'Password lama salah.' })
  }

  await updatePenggunaPassword(user.id, passwordBaru)

  return { ok: true }
})
