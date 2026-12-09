import type { ResultSetHeader } from 'mysql2'
import { dbExecute, dbQuery, dbQueryOne } from '../db'
import { hashPassword } from '../password'
import { nullable, removeById } from './shared'

export interface PenggunaRow {
  id: number
  nama: string
  username: string
  email: string | null
  role: string
  aktif: number
  created_at: string
  updated_at: string
}

export interface PenggunaInput {
  nama?: string
  username?: string
  email?: string
  password?: string
  role?: string
  aktif?: boolean | number
}

export function findPenggunaList(): Promise<PenggunaRow[]> {
  return dbQuery<PenggunaRow>(
    'SELECT id, nama, username, email, role, aktif, created_at, updated_at FROM users ORDER BY id ASC'
  )
}

export function findPenggunaById(id: number): Promise<PenggunaRow | null> {
  return dbQueryOne<PenggunaRow>(
    'SELECT id, nama, username, email, role, aktif, created_at, updated_at FROM users WHERE id = ? LIMIT 1',
    [id]
  )
}

export function findPenggunaByUsername(username: string) {
  return dbQueryOne<PenggunaRow & { password: string }>('SELECT * FROM users WHERE username = ? LIMIT 1', [username])
}

/** Mencari pengguna berdasarkan username atau email (untuk login). */
export function findPenggunaByLogin(identifier: string) {
  return dbQueryOne<PenggunaRow & { password: string }>(
    'SELECT * FROM users WHERE username = ? OR email = ? LIMIT 1',
    [identifier, identifier]
  )
}

/** Mencari pengguna berdasarkan email (untuk cek keunikan). */
export function findPenggunaByEmail(email: string) {
  return dbQueryOne<PenggunaRow>('SELECT id, nama, username, email, role, aktif FROM users WHERE email = ? LIMIT 1', [email])
}

/** Mengambil hash password milik pengguna tertentu. */
export function findPenggunaPassword(id: number) {
  return dbQueryOne<{ password: string }>('SELECT password FROM users WHERE id = ? LIMIT 1', [id])
}

export async function countPengguna(): Promise<number> {
  const row = await dbQueryOne<{ total: number }>('SELECT COUNT(*) AS total FROM users')
  return Number(row?.total ?? 0)
}

export async function createPengguna(input: PenggunaInput): Promise<number> {
  const result = await dbExecute<ResultSetHeader>(
    'INSERT INTO users (nama, username, email, password, role, aktif) VALUES (?, ?, ?, ?, ?, ?)',
    [
      (input.nama || '').trim(),
      (input.username || '').trim(),
      nullable(input.email),
      hashPassword(input.password || ''),
      input.role || 'admin',
      input.aktif === false || input.aktif === 0 ? 0 : 1
    ]
  )
  return result.insertId
}

export async function updatePengguna(id: number, input: PenggunaInput): Promise<void> {
  await dbExecute(
    'UPDATE users SET nama = ?, username = ?, email = ?, role = ?, aktif = ? WHERE id = ?',
    [
      (input.nama || '').trim(),
      (input.username || '').trim(),
      nullable(input.email),
      input.role || 'admin',
      input.aktif === false || input.aktif === 0 ? 0 : 1,
      id
    ]
  )

  if (input.password) {
    await dbExecute('UPDATE users SET password = ? WHERE id = ?', [hashPassword(input.password), id])
  }
}

export function deletePengguna(id: number): Promise<number> {
  return removeById('users', id)
}

/** Memperbarui profil akun sendiri (nama, username, email). */
export async function updatePenggunaProfil(
  id: number,
  input: { nama: string, username: string, email?: string | null }
): Promise<void> {
  await dbExecute(
    'UPDATE users SET nama = ?, username = ?, email = ? WHERE id = ?',
    [input.nama.trim(), input.username.trim(), nullable(input.email), id]
  )
}

/** Mengganti password akun sendiri. */
export async function updatePenggunaPassword(id: number, password: string): Promise<void> {
  await dbExecute('UPDATE users SET password = ? WHERE id = ?', [hashPassword(password), id])
}
