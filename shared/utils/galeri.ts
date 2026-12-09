/** Kategori foto galeri desa. */
export const KATEGORI_GALERI = [
  { value: 'infrastruktur', label: 'Infrastruktur' },
  { value: 'kegiatan', label: 'Kegiatan & Acara' },
  { value: 'pemerintahan', label: 'Pemerintahan' },
  { value: 'potensi_desa', label: 'Potensi Desa' },
  { value: 'lainnya', label: 'Lainnya' }
] as const

export type KategoriGaleri = typeof KATEGORI_GALERI[number]['value']

/** Mengambil label kategori galeri berdasarkan nilainya. */
export function labelKategoriGaleri(value: string | null | undefined): string {
  return KATEGORI_GALERI.find(k => k.value === value)?.label ?? 'Lainnya'
}
