import { randomBytes } from 'node:crypto'
import type { H3Event } from 'h3'
import { dbExecute, dbQueryOne } from './db'

export interface SessionUser {
  id: number
  nama: string
  username: string
  email: string | null
  role: string
}

interface SessionRow {
  id: string
  user_id: number
  expires_at: string
  nama: string
  username: string
  email: string | null
  role: string
  aktif: number
}

/** Membuat sesi login baru dan menyimpan cookie pada response. */
export async function createSession(event: H3Event, userId: number): Promise<string> {
  const config = useRuntimeConfig()
  const id = randomBytes(32).toString('hex')
  const ttl = Number(config.sessionTtlSeconds) || 28800

  await dbExecute(
    'INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? SECOND))',
    [id, userId, ttl]
  )

  setCookie(event, config.sessionCookie, id, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: ttl,
    // Tandai Secure hanya bila permintaan benar-benar lewat HTTPS.
    // Bila dipaksa Secure di atas HTTP, browser membuang cookie sehingga login selalu gagal.
    secure: getRequestProtocol(event) === 'https'
  })

  return id
}

/** Mengambil pengguna dari sesi aktif (atau null bila belum login). */
export async function getSessionUser(event: H3Event): Promise<SessionUser | null> {
  const config = useRuntimeConfig()
  const id = getCookie(event, config.sessionCookie)
  if (!id) {
    return null
  }

  const row = await dbQueryOne<SessionRow>(
    `SELECT s.id, s.user_id, s.expires_at, u.nama, u.username, u.email, u.role, u.aktif
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.id = ? AND s.expires_at > NOW()
     LIMIT 1`,
    [id]
  )

  if (!row || !row.aktif) {
    return null
  }

  return {
    id: row.user_id,
    nama: row.nama,
    username: row.username,
    email: row.email,
    role: row.role
  }
}

/** Menghapus sesi aktif dan cookie-nya. */
export async function destroySession(event: H3Event): Promise<void> {
  const config = useRuntimeConfig()
  const id = getCookie(event, config.sessionCookie)

  if (id) {
    await dbExecute('DELETE FROM sessions WHERE id = ?', [id])
  }

  deleteCookie(event, config.sessionCookie, { path: '/' })
}
