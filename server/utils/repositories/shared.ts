import type { ResultSetHeader } from 'mysql2'
import { dbExecute, dbQueryOne } from '../db'

/** Mengubah string kosong menjadi null agar kolom nullable tetap bersih. */
export function nullable(value: unknown): string | null {
  if (value === undefined || value === null) {
    return null
  }
  const text = String(value).trim()
  return text === '' ? null : text
}

/** Mengubah nilai menjadi integer dengan nilai default. */
export function toInt(value: unknown, fallback = 0): number {
  const angka = Number.parseInt(String(value ?? ''), 10)
  return Number.isFinite(angka) ? angka : fallback
}

/** Mengubah nilai menjadi integer atau null bila kosong. */
export function toIntOrNull(value: unknown): number | null {
  if (value === undefined || value === null || value === '') {
    return null
  }
  const angka = Number.parseInt(String(value), 10)
  return Number.isFinite(angka) ? angka : null
}

/** Mengubah nilai menjadi angka desimal. */
export function toNumber(value: unknown, fallback = 0): number {
  const angka = Number(value ?? '')
  return Number.isFinite(angka) ? angka : fallback
}

/** Mengubah nilai menjadi tanggal (YYYY-MM-DD) atau null. */
export function toDateOrNull(value: unknown): string | null {
  const text = nullable(value)
  if (!text) {
    return null
  }
  const date = new Date(text)
  return Number.isNaN(date.getTime()) ? null : text.slice(0, 10)
}

/** Membatasi nilai pada rentang tertentu. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/** Memastikan slug unik pada tabel tertentu. */
export async function ensureUniqueSlug(
  table: 'kegiatan' | 'berita' | 'bumdes' | 'informasi' | 'pengumuman',
  base: string,
  excludeId?: number
): Promise<string> {
  const root = (base || 'item').trim() || 'item'
  let candidate = root
  let counter = 2

  for (;;) {
    const params: unknown[] = [candidate]
    let sql = `SELECT id FROM \`${table}\` WHERE slug = ?`
    if (excludeId) {
      sql += ' AND id <> ?'
      params.push(excludeId)
    }
    const row = await dbQueryOne(sql, params)
    if (!row) {
      return candidate
    }
    candidate = `${root}-${counter++}`
  }
}

/** Menjalankan statement DELETE dan mengembalikan jumlah baris terhapus. */
export async function removeById(table: string, id: number): Promise<number> {
  const result = await dbExecute<ResultSetHeader>(`DELETE FROM \`${table}\` WHERE id = ?`, [id])
  return result.affectedRows
}
