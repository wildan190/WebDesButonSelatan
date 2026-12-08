/** Memformat angka menjadi Rupiah, contoh: 325000000 -> "Rp 325.000.000". */
export function formatRupiah(value: number | string | null | undefined): string {
  const angka = Number(value ?? 0)
  if (!Number.isFinite(angka)) {
    return 'Rp 0'
  }

  return 'Rp ' + angka.toLocaleString('id-ID', { maximumFractionDigits: 0 })
}

/** Memformat tanggal (ISO/Date) menjadi format Indonesia, contoh: "10 Maret 2026". */
export function formatTanggal(value: string | Date | null | undefined): string {
  if (!value) {
    return '-'
  }

  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return '-'
  }

  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Mengubah teks menjadi slug URL. */
export function slugify(text: string): string {
  return (text || '')
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 200)
}

/** Memotong teks menjadi ringkasan singkat. */
export function excerpt(text: string, length = 160): string {
  const clean = (text || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
  return clean.length > length ? clean.slice(0, length).trimEnd() + '…' : clean
}

/** Memformat angka dengan pemisah ribuan. */
export function formatAngka(value: number | string | null | undefined): string {
  const angka = Number(value ?? 0)
  return Number.isFinite(angka) ? angka.toLocaleString('id-ID') : '0'
}
