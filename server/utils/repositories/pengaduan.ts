import type { ResultSetHeader } from 'mysql2'
import { dbExecute, dbQuery, dbQueryOne } from '../db'
import { clamp, nullable, removeById, toInt } from './shared'

export interface PengaduanRow {
  id: number
  nama: string
  kontak: string | null
  subjek: string
  pesan: string
  status: string
  created_at: string
  updated_at: string
}

export interface PengaduanInput {
  nama?: string
  kontak?: string
  subjek?: string
  pesan?: string
}

export async function findPengaduanList(options: { status?: string, limit?: number, offset?: number } = {}) {
  const where: string[] = []
  const params: unknown[] = []

  if (options.status && options.status !== 'semua') {
    where.push('status = ?')
    params.push(options.status)
  }

  const clause = where.length ? `WHERE ${where.join(' AND ')}` : ''
  const limit = clamp(toInt(options.limit, 20), 1, 100)
  const offset = Math.max(toInt(options.offset, 0), 0)

  const totalRow = await dbQueryOne<{ total: number }>(`SELECT COUNT(*) AS total FROM pengaduan ${clause}`, params)
  const data = await dbQuery<PengaduanRow>(
    `SELECT * FROM pengaduan ${clause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  )

  return { data, total: Number(totalRow?.total ?? 0), limit, offset }
}

export function findPengaduanById(id: number): Promise<PengaduanRow | null> {
  return dbQueryOne<PengaduanRow>('SELECT * FROM pengaduan WHERE id = ? LIMIT 1', [id])
}

export async function createPengaduan(input: PengaduanInput): Promise<number> {
  const result = await dbExecute<ResultSetHeader>(
    'INSERT INTO pengaduan (nama, kontak, subjek, pesan) VALUES (?, ?, ?, ?)',
    [
      (input.nama || '').trim(),
      nullable(input.kontak),
      (input.subjek || '').trim(),
      (input.pesan || '').trim()
    ]
  )
  return result.insertId
}

export async function updatePengaduanStatus(id: number, status: string): Promise<void> {
  await dbExecute('UPDATE pengaduan SET status = ? WHERE id = ?', [status, id])
}

export function deletePengaduan(id: number): Promise<number> {
  return removeById('pengaduan', id)
}

export async function pengaduanStats() {
  const rows = await dbQuery<{ status: string, total: number }>(
    'SELECT status, COUNT(*) AS total FROM pengaduan GROUP BY status'
  )
  const byStatus = (status: string) => Number(rows.find(r => r.status === status)?.total ?? 0)
  return {
    total: rows.reduce((acc, r) => acc + Number(r.total), 0),
    baru: byStatus('baru'),
    diproses: byStatus('diproses'),
    selesai: byStatus('selesai')
  }
}
