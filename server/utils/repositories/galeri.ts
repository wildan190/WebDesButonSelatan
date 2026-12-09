import type { ResultSetHeader } from 'mysql2'
import { dbExecute, dbQuery, dbQueryOne } from '../db'
import { clamp, nullable, removeById, toDateOrNull, toInt } from './shared'

export interface GaleriRow {
  id: number
  judul: string
  kategori: string | null
  deskripsi: string | null
  gambar: string
  tanggal: string | null
  published: number
  created_at: string
  updated_at: string
}

export interface GaleriListOptions {
  kategori?: string
  q?: string
  publishedOnly?: boolean
  limit?: number
  offset?: number
}

export interface GaleriInput {
  judul?: string
  kategori?: string
  deskripsi?: string
  gambar?: string
  tanggal?: string
  published?: boolean | number
}

function buildFilter(options: GaleriListOptions) {
  const where: string[] = []
  const params: unknown[] = []

  if (options.publishedOnly) {
    where.push('published = 1')
  }
  if (options.kategori && options.kategori !== 'semua') {
    where.push('kategori = ?')
    params.push(options.kategori)
  }
  if (options.q) {
    where.push('(judul LIKE ? OR deskripsi LIKE ?)')
    const like = `%${options.q}%`
    params.push(like, like)
  }

  return { clause: where.length ? `WHERE ${where.join(' AND ')}` : '', params }
}

export async function findGaleriList(options: GaleriListOptions = {}) {
  const { clause, params } = buildFilter(options)
  const limit = clamp(toInt(options.limit, 24), 1, 200)
  const offset = Math.max(toInt(options.offset, 0), 0)

  const totalRow = await dbQueryOne<{ total: number }>(`SELECT COUNT(*) AS total FROM galeri ${clause}`, params)
  const data = await dbQuery<GaleriRow>(
    `SELECT * FROM galeri ${clause} ORDER BY COALESCE(tanggal, created_at) DESC, id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  )

  return { data, total: Number(totalRow?.total ?? 0), limit, offset }
}

export async function createGaleri(input: GaleriInput): Promise<number> {
  const result = await dbExecute<ResultSetHeader>(
    `INSERT INTO galeri (judul, kategori, deskripsi, gambar, tanggal, published)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      (input.judul || '').trim(),
      nullable(input.kategori),
      nullable(input.deskripsi),
      nullable(input.gambar) ?? '',
      toDateOrNull(input.tanggal),
      input.published === false || input.published === 0 ? 0 : 1
    ]
  )

  return result.insertId
}

export async function updateGaleri(id: number, input: GaleriInput): Promise<void> {
  await dbExecute(
    `UPDATE galeri SET judul = ?, kategori = ?, deskripsi = ?, gambar = ?, tanggal = ?, published = ?
     WHERE id = ?`,
    [
      (input.judul || '').trim(),
      nullable(input.kategori),
      nullable(input.deskripsi),
      nullable(input.gambar) ?? '',
      toDateOrNull(input.tanggal),
      input.published === false || input.published === 0 ? 0 : 1,
      id
    ]
  )
}

export function deleteGaleri(id: number): Promise<number> {
  return removeById('galeri', id)
}
