import type { ResultSetHeader } from 'mysql2'
import { dbExecute, dbQuery, dbQueryOne } from '../db'
import { clamp, ensureUniqueSlug, nullable, removeById, toDateOrNull, toInt } from './shared'

export interface PengumumanRow {
  id: number
  judul: string
  slug: string
  ringkasan: string | null
  isi: string | null
  penting: number
  tanggal: string | null
  urutan: number
  published: number
  created_at: string
  updated_at: string
}

export interface PengumumanListOptions {
  q?: string
  publishedOnly?: boolean
  pentingOnly?: boolean
  limit?: number
  offset?: number
}

export interface PengumumanInput {
  judul?: string
  slug?: string
  ringkasan?: string
  isi?: string
  penting?: boolean | number
  tanggal?: string
  urutan?: number | string
  published?: boolean | number
}

function buildFilter(options: PengumumanListOptions) {
  const where: string[] = []
  const params: unknown[] = []

  if (options.publishedOnly) {
    where.push('published = 1')
  }
  if (options.pentingOnly) {
    where.push('penting = 1')
  }
  if (options.q) {
    where.push('(judul LIKE ? OR ringkasan LIKE ? OR isi LIKE ?)')
    const like = `%${options.q}%`
    params.push(like, like, like)
  }

  return { clause: where.length ? `WHERE ${where.join(' AND ')}` : '', params }
}

export async function findPengumumanList(options: PengumumanListOptions = {}) {
  const { clause, params } = buildFilter(options)
  const limit = clamp(toInt(options.limit, 50), 1, 200)
  const offset = Math.max(toInt(options.offset, 0), 0)

  const totalRow = await dbQueryOne<{ total: number }>(`SELECT COUNT(*) AS total FROM pengumuman ${clause}`, params)
  const data = await dbQuery<PengumumanRow>(
    `SELECT * FROM pengumuman ${clause} ORDER BY penting DESC, urutan ASC, tanggal DESC, id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  )

  return { data, total: Number(totalRow?.total ?? 0), limit, offset }
}

export function findPengumumanBySlug(slug: string, publishedOnly = true): Promise<PengumumanRow | null> {
  return dbQueryOne<PengumumanRow>(
    `SELECT * FROM pengumuman WHERE slug = ? ${publishedOnly ? 'AND published = 1' : ''} LIMIT 1`,
    [slug]
  )
}

export function findPengumumanById(id: number): Promise<PengumumanRow | null> {
  return dbQueryOne<PengumumanRow>('SELECT * FROM pengumuman WHERE id = ? LIMIT 1', [id])
}

export async function createPengumuman(input: PengumumanInput): Promise<number> {
  const judul = (input.judul || '').trim()
  const slug = await ensureUniqueSlug('pengumuman', input.slug?.trim() || slugify(judul))

  const result = await dbExecute<ResultSetHeader>(
    `INSERT INTO pengumuman (judul, slug, ringkasan, isi, penting, tanggal, urutan, published)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      judul,
      slug,
      nullable(input.ringkasan),
      nullable(input.isi),
      input.penting ? 1 : 0,
      toDateOrNull(input.tanggal),
      toInt(input.urutan, 0),
      input.published === false || input.published === 0 ? 0 : 1
    ]
  )

  return result.insertId
}

export async function updatePengumuman(id: number, input: PengumumanInput): Promise<void> {
  const judul = (input.judul || '').trim()
  const slug = await ensureUniqueSlug('pengumuman', input.slug?.trim() || slugify(judul), id)

  await dbExecute(
    `UPDATE pengumuman SET judul = ?, slug = ?, ringkasan = ?, isi = ?, penting = ?, tanggal = ?, urutan = ?, published = ?
     WHERE id = ?`,
    [
      judul,
      slug,
      nullable(input.ringkasan),
      nullable(input.isi),
      input.penting ? 1 : 0,
      toDateOrNull(input.tanggal),
      toInt(input.urutan, 0),
      input.published === false || input.published === 0 ? 0 : 1,
      id
    ]
  )
}

export function deletePengumuman(id: number): Promise<number> {
  return removeById('pengumuman', id)
}
