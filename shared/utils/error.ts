/**
 * Mengambil pesan kesalahan yang ramah dibaca dari error bawaan $fetch/Nitro (createError).
 */
export function pesanError(error: unknown, fallback = 'Terjadi kesalahan. Silakan coba lagi.'): string {
  if (typeof error === 'string') {
    return error
  }

  if (error && typeof error === 'object') {
    const err = error as { data?: { statusMessage?: string }, statusMessage?: string, message?: string }
    return err.data?.statusMessage || err.statusMessage || err.message || fallback
  }

  return fallback
}
