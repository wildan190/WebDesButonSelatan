import type { ResultSetHeader } from 'mysql2'
import { dbExecute, dbQuery, dbQueryOne } from '../db'
import { clamp, ensureUniqueSlug, nullable, removeById, toInt } from './shared'

export interface BumdesRow {
  id: number
  nama: string
  slug: string
  bidang: string | null
  deskripsi: string | null
  pengelola: string | null
  kontak: string | null
  produk: string | null
  gambar: string | null
  published: number
  created_at: string
  updated_at: string
}

export interface BumdesInput {
  nama?: string
  slug?: string
  bidang?: string
  deskripsi?: string
  pengelola?: string
  kontak?: string
  produk?: string
  gambar?: string
  published?: boolean | number
}

export async function findBumdesList(options: { publishedOnly?: boolean, limit?: number, offset?: number } = {}) {
  const where = options.publishedOnly ? 'WHERE published = 1' : ''
  const limit = clamp(toInt(options.limit, 24), 1, 100)
  const offset = Math.max(toInt(options.offset, 0), 0)

  const totalRow = await dbQueryOne<{ total: number }>(`SELECT COUNT(*) AS total FROM bumdes ${where}`)
  const data = await dbQuery<BumdesRow>(`SELECT * FROM bumdes ${where} ORDER BY nama ASC LIMIT ? OFFSET ?`, [limit, offset])

  return { data, total: Number(totalRow?.total ?? 0), limit, offset }
}

export function findBumdesBySlug(slug: string): Promise<BumdesRow | null> {
  return dbQueryOne<BumdesRow>('SELECT * FROM bumdes WHERE slug = ? LIMIT 1', [slug])
}

export function findBumdesById(id: number): Promise<BumdesRow | null> {
  return dbQueryOne<BumdesRow>('SELECT * FROM bumdes WHERE id = ? LIMIT 1', [id])
}

export async function createBumdes(input: BumdesInput): Promise<number> {
  const nama = (input.nama || '').trim()
  const slug = await ensureUniqueSlug('bumdes', input.slug?.trim() || slugify(nama))

  const result = await dbExecute<ResultSetHeader>(
    `INSERT INTO bumdes (nama, slug, bidang, deskripsi, pengelola, kontak, produk, gambar, published)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      nama,
      slug,
      nullable(input.bidang),
      nullable(input.deskripsi),
      nullable(input.pengelola),
      nullable(input.kontak),
      nullable(input.produk),
      nullable(input.gambar),
      input.published === false || input.published === 0 ? 0 : 1
    ]
  )

  return result.insertId
}

export async function updateBumdes(id: number, input: BumdesInput): Promise<void> {
  const nama = (input.nama || '').trim()
  const slug = await ensureUniqueSlug('bumdes', input.slug?.trim() || slugify(nama), id)

  await dbExecute(
    `UPDATE bumdes SET nama = ?, slug = ?, bidang = ?, deskripsi = ?, pengelola = ?, kontak = ?, produk = ?, gambar = ?, published = ?
     WHERE id = ?`,
    [
      nama,
      slug,
      nullable(input.bidang),
      nullable(input.deskripsi),
      nullable(input.pengelola),
      nullable(input.kontak),
      nullable(input.produk),
      nullable(input.gambar),
      input.published === false || input.published === 0 ? 0 : 1,
      id
    ]
  )
}

export function deleteBumdes(id: number): Promise<number> {
  return removeById('bumdes', id)
}
