import type { ResultSetHeader } from 'mysql2'
import { dbExecute, dbQuery, dbQueryOne } from '../db'
import { clamp, ensureUniqueSlug, nullable, removeById, toDateOrNull, toInt } from './shared'

export interface BeritaRow {
  id: number
  judul: string
  slug: string
  kategori: string
  ringkasan: string | null
  isi: string | null
  penulis: string | null
  gambar: string | null
  tanggal: string
  views: number
  published: number
  created_at: string
  updated_at: string
}

export interface BeritaListOptions {
  kategori?: string
  q?: string
  publishedOnly?: boolean
  limit?: number
  offset?: number
}

export interface BeritaInput {
  judul?: string
  slug?: string
  kategori?: string
  ringkasan?: string
  isi?: string
  penulis?: string
  gambar?: string
  tanggal?: string
  published?: boolean | number
}

function buildFilter(options: BeritaListOptions) {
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

export async function findBeritaList(options: BeritaListOptions = {}) {
  const { clause, params } = buildFilter(options)
  const limit = clamp(toInt(options.limit, 9), 1, 100)
  const offset = Math.max(toInt(options.offset, 0), 0)

  const totalRow = await dbQueryOne<{ total: number }>(`SELECT COUNT(*) AS total FROM berita ${clause}`, params)
  const data = await dbQuery<BeritaRow>(
    `SELECT * FROM berita ${clause} ORDER BY tanggal DESC, id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  )

  return { data, total: Number(totalRow?.total ?? 0), limit, offset }
}

export function findBeritaBySlug(slug: string, publishedOnly = true): Promise<BeritaRow | null> {
  return dbQueryOne<BeritaRow>(
    `SELECT * FROM berita WHERE slug = ? ${publishedOnly ? 'AND published = 1' : ''} LIMIT 1`,
    [slug]
  )
}

export function findBeritaById(id: number): Promise<BeritaRow | null> {
  return dbQueryOne<BeritaRow>('SELECT * FROM berita WHERE id = ? LIMIT 1', [id])
}

export async function findBeritaSerupa(kategori: string, excludeId: number, limit = 3) {
  return dbQuery<BeritaRow>(
    `SELECT * FROM berita WHERE published = 1 AND id <> ? AND (kategori = ? OR ? = '')
     ORDER BY tanggal DESC LIMIT ?`,
    [excludeId, kategori, kategori, clamp(limit, 1, 10)]
  )
}

export async function incrementBeritaViews(id: number): Promise<void> {
  await dbExecute('UPDATE berita SET views = views + 1 WHERE id = ?', [id])
}

export async function createBerita(input: BeritaInput): Promise<number> {
  const judul = (input.judul || '').trim()
  const slug = await ensureUniqueSlug('berita', input.slug?.trim() || slugify(judul))

  const result = await dbExecute<ResultSetHeader>(
    `INSERT INTO berita (judul, slug, kategori, ringkasan, isi, penulis, gambar, tanggal, published)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      judul,
      slug,
      input.kategori || 'umum',
      nullable(input.ringkasan),
      nullable(input.isi),
      nullable(input.penulis),
      nullable(input.gambar),
      toDateOrNull(input.tanggal) || new Date().toISOString().slice(0, 10),
      input.published === false || input.published === 0 ? 0 : 1
    ]
  )

  return result.insertId
}

export async function updateBerita(id: number, input: BeritaInput): Promise<void> {
  const judul = (input.judul || '').trim()
  const slug = await ensureUniqueSlug('berita', input.slug?.trim() || slugify(judul), id)

  await dbExecute(
    `UPDATE berita SET judul = ?, slug = ?, kategori = ?, ringkasan = ?, isi = ?, penulis = ?, gambar = ?, tanggal = ?, published = ?
     WHERE id = ?`,
    [
      judul,
      slug,
      input.kategori || 'umum',
      nullable(input.ringkasan),
      nullable(input.isi),
      nullable(input.penulis),
      nullable(input.gambar),
      toDateOrNull(input.tanggal) || new Date().toISOString().slice(0, 10),
      input.published === false || input.published === 0 ? 0 : 1,
      id
    ]
  )
}

export function deleteBerita(id: number): Promise<number> {
  return removeById('berita', id)
}

/** Daftar kategori berita yang sudah dipakai (untuk filter). */
export async function beritaKategoriList(): Promise<string[]> {
  const rows = await dbQuery<{ kategori: string }>(
    'SELECT DISTINCT kategori FROM berita WHERE published = 1 AND kategori IS NOT NULL ORDER BY kategori'
  )
  return rows.map(r => r.kategori)
}
