/** Kategori kegiatan/proyek pembangunan desa. */
export const KATEGORI_KEGIATAN = [
  { value: 'jalan_desa', label: 'Pembuatan Jalan Desa', icon: 'i-lucide-road' },
  { value: 'jembatan_desa', label: 'Jembatan Desa', icon: 'i-lucide-milestone' },
  { value: 'perpipaan_desa', label: 'Perpipaan Desa', icon: 'i-lucide-droplets' },
  { value: 'bumdes', label: 'BUMDes Desa (Peternakan Itik)', icon: 'i-lucide-store' },
  { value: 'gotong_royong', label: 'Gotong Royong', icon: 'i-lucide-users' },
  { value: 'lainnya', label: 'Lainnya', icon: 'i-lucide-layout-grid' }
] as const

/** Status pelaksanaan kegiatan. */
export const STATUS_KEGIATAN = [
  { value: 'perencanaan', label: 'Perencanaan', color: 'info' },
  { value: 'berjalan', label: 'Berjalan', color: 'warning' },
  { value: 'selesai', label: 'Selesai', color: 'success' },
  { value: 'tertunda', label: 'Tertunda', color: 'error' }
] as const

export type KategoriKegiatan = typeof KATEGORI_KEGIATAN[number]['value']
export type StatusKegiatan = typeof STATUS_KEGIATAN[number]['value']

/** Mengambil label kategori kegiatan berdasarkan nilainya. */
export function labelKategori(value: string | null | undefined): string {
  return KATEGORI_KEGIATAN.find(k => k.value === value)?.label ?? 'Lainnya'
}

/** Mengambil ikon kategori kegiatan berdasarkan nilainya. */
export function ikonKategori(value: string | null | undefined): string {
  return KATEGORI_KEGIATAN.find(k => k.value === value)?.icon ?? 'i-lucide-layout-grid'
}

/** Mengambil label status kegiatan berdasarkan nilainya. */
export function labelStatus(value: string | null | undefined): string {
  return STATUS_KEGIATAN.find(s => s.value === value)?.label ?? 'Perencanaan'
}

/** Mengambil warna badge status kegiatan berdasarkan nilainya. */
export function warnaStatus(value: string | null | undefined): string {
  return STATUS_KEGIATAN.find(s => s.value === value)?.color ?? 'info'
}
