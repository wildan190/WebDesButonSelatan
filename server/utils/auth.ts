import type { H3Event } from 'h3'
import type { SessionUser } from './session'

/** Memastikan permintaan berasal dari pengguna yang sudah login. */
export async function requireUser(event: H3Event): Promise<SessionUser> {
  const user = await getSessionUser(event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Sesi berakhir, silakan masuk kembali.' })
  }
  return user
}
