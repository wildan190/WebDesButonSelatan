import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

/**
 * Menghasilkan hash password dengan algoritma scrypt.
 * Format hasil: "<salt>:<hash>" (hex).
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

/**
 * Memverifikasi password terhadap hash tersimpan.
 */
export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = (stored || '').split(':')
  if (!salt || !hash) {
    return false
  }

  const expected = Buffer.from(hash, 'hex')
  const derived = scryptSync(password, salt, expected.length)

  return expected.length === derived.length && timingSafeEqual(expected, derived)
}
