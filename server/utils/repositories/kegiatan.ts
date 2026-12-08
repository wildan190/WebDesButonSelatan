import type { ResultSetHeader } from 'mysql2'
import { dbExecute, dbQuery, dbQueryOne } from '../db'
import { clamp, ensureUniqueSlug, nullable, removeById, toDateOrNull, toInt, toIntOrNull, toNumber } from './shared'

export interface KegiatanRow {
  id: number
  judul: string
  slug: string
  kategori: string
  ringkasan: string | null
  deskripsi: string | null
  lokasi: string | null
  dusun: string | null
  volume: string | null
  anggaran: string
  sumber_dana: string | null
  pelaksana: string | null
  status: string
  progres: number
  tanggal_mulai: string | null
  tanggal_selesai: string | null
  tahun: number | null
  gambar: string | null
  foto: string | null
  published: number
  created_at: string
  updated_at: string
}

/** Data kegiatan dengan kolom foto yang sudah diubah menjadi daftar URL siap pakai. */
export type Kegiatan = Omit<KegiatanRow, 'foto'> & { foto: string[] }

/** Mengubah kolom foto (JSON) menjadi daftar URL. Bila kosong, pakai gambar lama sebagai foto tunggal. */
function ubahFoto(row: KegiatanRow): Kegiatan {
  let daftar: string[] = []

  if (row.foto) {
    try {
      const parsed: unknown = JSON.parse(row.foto)
      if (Array.isArray(parsed)) {
        daftar = parsed.filter((url): url is string => typeof url === 'string' && url.length > 0)
      }
    } catch {
      daftar = []
    }
  }

  if (!daftar.length && row.gambar) {
    daftar = [row.gambar]
  }

  return { ...row, foto: daftar }
}

/** Menormalkan input foto menjadi daftar URL yang valid. */
function normalisasiFoto(input: unknown): string[] {
  const bersihkan = (nilai: unknown[]): string[] =>
    nilai.filter((url): url is string => typeof url === 'string' && url.trim().length > 0)

  if (Array.isArray(input)) {
    return bersihkan(input)
  }
  if (typeof input === 'string' && input.trim()) {
    try {
      const parsed: unknown = JSON.parse(input)
      if (Array.isArray(parsed)) {
        return bersihkan(parsed)
      }
    } catch {
      return [input.trim()]
    }
  }

  return []
}

export interface KegiatanListOptions {
  kategori?: string
  status?: string
  q?: string
  tahun?: number | string
  publishedOnly?: boolean
  limit?: number
  offset?: number
}

export interface KegiatanInput {
  judul?: string
  slug?: string
  kategori?: string
  ringkasan?: string
  deskripsi?: string
  lokasi?: string
  dusun?: string
  volume?: string
  anggaran?: number | string
  sumber_dana?: string
  pelaksana?: string
  status?: string
  progres?: number | string
  tanggal_mulai?: string
  tanggal_selesai?: string
  tahun?: number | string
  gambar?: string
  foto?: string[] | string | null
  published?: boolean | number
}

function buildFilter(options: KegiatanListOptions) {
  const where: string[] = []
  const params: unknown[] = []

  if (options.publishedOnly) {
    where.push('published = 1')
  }
  if (options.kategori && options.kategori !== 'semua') {
    where.push('kategori = ?')
    params.push(options.kategori)
  }
  if (options.status && options.status !== 'semua') {
    where.push('status = ?')
    params.push(options.status)
  }
  if (options.tahun) {
    where.push('tahun = ?')
    params.push(toInt(options.tahun))
  }
  if (options.q) {
    where.push('(judul LIKE ? OR ringkasan LIKE ? OR lokasi LIKE ?)')
    const like = `%${options.q}%`
    params.push(like, like, like)
  }

  return { clause: where.length ? `WHERE ${where.join(' AND ')}` : '', params }
}

export async function findKegiatanList(options: KegiatanListOptions = {}) {
  const { clause, params } = buildFilter(options)
  const limit = clamp(toInt(options.limit, 12), 1, 100)
  const offset = Math.max(toInt(options.offset, 0), 0)

  const totalRow = await dbQueryOne<{ total: number }>(`SELECT COUNT(*) AS total FROM kegiatan ${clause}`, params)
  const rows = await dbQuery<KegiatanRow>(
    `SELECT * FROM kegiatan ${clause} ORDER BY COALESCE(tanggal_mulai, created_at) DESC, id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  )

  return { data: rows.map(ubahFoto), total: Number(totalRow?.total ?? 0), limit, offset }
}

export async function findKegiatanBySlug(slug: string, publishedOnly = true): Promise<Kegiatan | null> {
  const row = await dbQueryOne<KegiatanRow>(
    `SELECT * FROM kegiatan WHERE slug = ? ${publishedOnly ? 'AND published = 1' : ''} LIMIT 1`,
    [slug]
  )
  return row ? ubahFoto(row) : null
}

export async function findKegiatanById(id: number): Promise<Kegiatan | null> {
  const row = await dbQueryOne<KegiatanRow>('SELECT * FROM kegiatan WHERE id = ? LIMIT 1', [id])
  return row ? ubahFoto(row) : null
}

export async function findKegiatanSerupa(kategori: string, excludeId: number, limit = 3): Promise<Kegiatan[]> {
  const rows = await dbQuery<KegiatanRow>(
    `SELECT * FROM kegiatan WHERE published = 1 AND kategori = ? AND id <> ?
     ORDER BY COALESCE(tanggal_mulai, created_at) DESC LIMIT ?`,
    [kategori, excludeId, clamp(limit, 1, 10)]
  )
  return rows.map(ubahFoto)
}

export async function createKegiatan(input: KegiatanInput): Promise<number> {
  const judul = (input.judul || '').trim()
  const slug = await ensureUniqueSlug('kegiatan', input.slug?.trim() || slugify(judul))
  const foto = normalisasiFoto(input.foto)

  const result = await dbExecute<ResultSetHeader>(
    `INSERT INTO kegiatan
      (judul, slug, kategori, ringkasan, deskripsi, lokasi, dusun, volume, anggaran, sumber_dana, pelaksana, status, progres, tanggal_mulai, tanggal_selesai, tahun, gambar, foto, published)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      judul,
      slug,
      input.kategori || 'lainnya',
      nullable(input.ringkasan),
      nullable(input.deskripsi),
      nullable(input.lokasi),
      nullable(input.dusun),
      nullable(input.volume),
      toNumber(input.anggaran, 0),
      nullable(input.sumber_dana),
      nullable(input.pelaksana),
      input.status || 'perencanaan',
      clamp(toInt(input.progres, 0), 0, 100),
      toDateOrNull(input.tanggal_mulai),
      toDateOrNull(input.tanggal_selesai),
      toIntOrNull(input.tahun),
      foto[0] ?? nullable(input.gambar),
      foto.length ? JSON.stringify(foto) : null,
      input.published === false || input.published === 0 ? 0 : 1
    ]
  )

  return result.insertId
}

export async function updateKegiatan(id: number, input: KegiatanInput): Promise<void> {
  const judul = (input.judul || '').trim()
  const slug = await ensureUniqueSlug('kegiatan', input.slug?.trim() || slugify(judul), id)
  const foto = normalisasiFoto(input.foto)

  await dbExecute(
    `UPDATE kegiatan SET
      judul = ?, slug = ?, kategori = ?, ringkasan = ?, deskripsi = ?, lokasi = ?, dusun = ?, volume = ?,
      anggaran = ?, sumber_dana = ?, pelaksana = ?, status = ?, progres = ?, tanggal_mulai = ?, tanggal_selesai = ?,
      tahun = ?, gambar = ?, foto = ?, published = ?
     WHERE id = ?`,
    [
      judul,
      slug,
      input.kategori || 'lainnya',
      nullable(input.ringkasan),
      nullable(input.deskripsi),
      nullable(input.lokasi),
      nullable(input.dusun),
      nullable(input.volume),
      toNumber(input.anggaran, 0),
      nullable(input.sumber_dana),
      nullable(input.pelaksana),
      input.status || 'perencanaan',
      clamp(toInt(input.progres, 0), 0, 100),
      toDateOrNull(input.tanggal_mulai),
      toDateOrNull(input.tanggal_selesai),
      toIntOrNull(input.tahun),
      foto[0] ?? nullable(input.gambar),
      foto.length ? JSON.stringify(foto) : null,
      input.published === false || input.published === 0 ? 0 : 1,
      id
    ]
  )
}

export function deleteKegiatan(id: number): Promise<number> {
  return removeById('kegiatan', id)
}

/** Statistik ringkas kegiatan untuk dashboard. */
export async function kegiatanStats() {
  const rows = await dbQuery<{ status: string, total: number, anggaran: string }>(
    `SELECT status, COUNT(*) AS total, COALESCE(SUM(anggaran), 0) AS anggaran FROM kegiatan GROUP BY status`
  )

  const perKategori = await dbQuery<{ kategori: string, total: number }>(
    'SELECT kategori, COUNT(*) AS total FROM kegiatan GROUP BY kategori'
  )

  const byStatus = (status: string) => Number(rows.find(r => r.status === status)?.total ?? 0)

  return {
    total: rows.reduce((acc, r) => acc + Number(r.total), 0),
    anggaran: rows.reduce((acc, r) => acc + Number(r.anggaran), 0),
    perencanaan: byStatus('perencanaan'),
    berjalan: byStatus('berjalan'),
    selesai: byStatus('selesai'),
    tertunda: byStatus('tertunda'),
    perKategori
  }
}
