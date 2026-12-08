export type PengaturanDesa = Record<string, string>

/**
 * Menyimpan pengaturan/profil desa agar tidak perlu dimuat ulang pada setiap halaman.
 */
export function usePengaturan() {
  const pengaturan = useState<PengaturanDesa>('desa:pengaturan', () => ({}))
  const loaded = useState<boolean>('desa:pengaturan:loaded', () => false)

  async function ensure(): Promise<PengaturanDesa> {
    if (loaded.value) {
      return pengaturan.value
    }

    try {
      pengaturan.value = await $fetch<PengaturanDesa>('/api/pengaturan')
    } catch {
      pengaturan.value = {}
    }

    loaded.value = true
    return pengaturan.value
  }

  async function refresh(): Promise<PengaturanDesa> {
    pengaturan.value = await $fetch<PengaturanDesa>('/api/pengaturan')
    loaded.value = true
    return pengaturan.value
  }

  const nilai = (kunci: string, fallback = '') => computed(() => pengaturan.value[kunci] || fallback)

  return { pengaturan, ensure, refresh, nilai }
}
