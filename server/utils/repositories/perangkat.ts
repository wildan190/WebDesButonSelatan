import type { ResultSetHeader } from 'mysql2'
import { dbExecute, dbQuery, dbQueryOne } from '../db'
import { nullable, removeById, toInt } from './shared'

export interface PerangkatRow {
  id: number
  nama: string
  jabatan: string
  nip: string | null
  telepon: string | null
  foto: string | null
  urutan: number
  created_at: string
  updated_at: string
}

export interface PerangkatInput {
  nama?: string
  jabatan?: string
  nip?: string
  telepon?: string
  foto?: string
  urutan?: number | string
}

export function findPerangkatList(): Promise<PerangkatRow[]> {
  return dbQuery<PerangkatRow>('SELECT * FROM perangkat ORDER BY urutan ASC, id ASC')
}

export function findPerangkatById(id: number): Promise<PerangkatRow | null> {
  return dbQueryOne<PerangkatRow>('SELECT * FROM perangkat WHERE id = ? LIMIT 1', [id])
}

export async function createPerangkat(input: PerangkatInput): Promise<number> {
  const result = await dbExecute<ResultSetHeader>(
    'INSERT INTO perangkat (nama, jabatan, nip, telepon, foto, urutan) VALUES (?, ?, ?, ?, ?, ?)',
    [
      (input.nama || '').trim(),
      (input.jabatan || '').trim(),
      nullable(input.nip),
      nullable(input.telepon),
      nullable(input.foto),
      toInt(input.urutan, 0)
    ]
  )
  return result.insertId
}

export async function updatePerangkat(id: number, input: PerangkatInput): Promise<void> {
  await dbExecute(
    'UPDATE perangkat SET nama = ?, jabatan = ?, nip = ?, telepon = ?, foto = ?, urutan = ? WHERE id = ?',
    [
      (input.nama || '').trim(),
      (input.jabatan || '').trim(),
      nullable(input.nip),
      nullable(input.telepon),
      nullable(input.foto),
      toInt(input.urutan, 0),
      id
    ]
  )
}

export function deletePerangkat(id: number): Promise<number> {
  return removeById('perangkat', id)
}
