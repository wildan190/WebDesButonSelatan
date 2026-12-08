import { dbExecute, dbQuery } from '../db'
import { nullable } from './shared'

export type PengaturanMap = Record<string, string>

/** Mengambil seluruh pengaturan desa sebagai objek key-value. */
export async function getPengaturan(): Promise<PengaturanMap> {
  const rows = await dbQuery<{ kunci: string, nilai: string | null }>('SELECT kunci, nilai FROM pengaturan')
  const map: PengaturanMap = {}
  for (const row of rows) {
    map[row.kunci] = row.nilai ?? ''
  }
  return map
}

/** Menyimpan (upsert) sekumpulan pengaturan sekaligus. */
export async function savePengaturan(values: PengaturanMap): Promise<void> {
  const entries = Object.entries(values)
  for (const [kunci, nilai] of entries) {
    await dbExecute(
      'INSERT INTO pengaturan (kunci, nilai) VALUES (?, ?) ON DUPLICATE KEY UPDATE nilai = VALUES(nilai)',
      [kunci, nullable(nilai)]
    )
  }
}
