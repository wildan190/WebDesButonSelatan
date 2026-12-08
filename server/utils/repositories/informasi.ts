import type { ResultSetHeader } from 'mysql2'
import { dbExecute, dbQuery, dbQueryOne } from '../db'
import { clamp, ensureUniqueSlug, nullable, removeById, toDateOrNull, toInt } from './shared'

export interface InformasiRow {
  id: number
  judul: string
  slug: string
  kategori: string | null
  ringkasan: string | null
  isi: string | null
  ikon: string | null
  tanggal: string | null
  urutan: number
  published: number
  created_at: string
  updated_at: string
}

export interface InformasiListOptions {
  kategori?: string
  q?: string
  publishedOnly?: boolean
  limit?: number
  offset?: number
}

export interface InformasiInput {
  judul?: string
  slug?: string
  kategori?: string
  ringkasan?: string
  isi?: string
  ikon?: string
  tanggal?: string
  urutan?: number | string
  published?: boolean | number
}

function buildFilter(options: InformasiListOptions) {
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
    where.push('(judul LIKE ? OR ringkasan LIKE ? OR isi LIKE ?)')
    const like = `%${options.q}%`
    params.push(like, like, like)
  }

  return { clause: where.length ? `WHERE ${where.join(' AND ')}` : '', params }
}

export async function findInformasiList(options: InformasiListOptions = {}) {
  const { clause, params } = buildFilter(options)
  const limit = clamp(toInt(options.limit, 50), 1, 200)
  const offset = Math.max(toInt(options.offset, 0), 0)

  const totalRow = await dbQueryOne<{ total: number }>(`SELECT COUNT(*) AS total FROM informasi ${clause}`, params)
  const data = await dbQuery<InformasiRow>(
    `SELECT * FROM informasi ${clause} ORDER BY urutan ASC, tanggal DESC, id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  )

  return { data, total: Number(totalRow?.total ?? 0), limit, offset }
}

export function findInformasiBySlug(slug: string, publishedOnly = true): Promise<InformasiRow | null> {
  return dbQueryOne<InformasiRow>(
    `SELECT * FROM informasi WHERE slug = ? ${publishedOnly ? 'AND published = 1' : ''} LIMIT 1`,
    [slug]
  )
}

export function findInformasiById(id: number): Promise<InformasiRow | null> {
  return dbQueryOne<InformasiRow>('SELECT * FROM informasi WHERE id = ? LIMIT 1', [id])
}

export async function createInformasi(input: InformasiInput): Promise<number> {
  const judul = (input.judul || '').trim()
  const slug = await ensureUniqueSlug('informasi', input.slug?.trim() || slugify(judul))

  const result = await dbExecute<ResultSetHeader>(
    `INSERT INTO informasi (judul, slug, kategori, ringkasan, isi, ikon, tanggal, urutan, published)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      judul,
      slug,
      nullable(input.kategori),
      nullable(input.ringkasan),
      nullable(input.isi),
      nullable(input.ikon),
      toDateOrNull(input.tanggal),
      toInt(input.urutan, 0),
      input.published === false || input.published === 0 ? 0 : 1
    ]
  )

  return result.insertId
}

export async function updateInformasi(id: number, input: InformasiInput): Promise<void> {
  const judul = (input.judul || '').trim()
  const slug = await ensureUniqueSlug('informasi', input.slug?.trim() || slugify(judul), id)

  await dbExecute(
    `UPDATE informasi SET judul = ?, slug = ?, kategori = ?, ringkasan = ?, isi = ?, ikon = ?, tanggal = ?, urutan = ?, published = ?
     WHERE id = ?`,
    [
      judul,
      slug,
      nullable(input.kategori),
      nullable(input.ringkasan),
      nullable(input.isi),
      nullable(input.ikon),
      toDateOrNull(input.tanggal),
      toInt(input.urutan, 0),
      input.published === false || input.published === 0 ? 0 : 1,
      id
    ]
  )
}

export function deleteInformasi(id: number): Promise<number> {
  return removeById('informasi', id)
}

/** Daftar kategori informasi yang sudah dipakai (untuk filter). */
export async function informasiKategoriList(): Promise<string[]> {
  const rows = await dbQuery<{ kategori: string }>(
    'SELECT DISTINCT kategori FROM informasi WHERE published = 1 AND kategori IS NOT NULL ORDER BY kategori'
  )
  return rows.map(r => r.kategori)
}
