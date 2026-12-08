import { extname } from 'node:path'
import { randomBytes } from 'node:crypto'

const ALLOWED_EXT = ['.png', '.jpg', '.jpeg', '.webp', '.gif']
const TIPE: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif'
}
const MAX_SIZE = 5 * 1024 * 1024

export default defineEventHandler(async (event) => {
  await requireUser(event)

  const parts = await readMultipartFormData(event)
  const file = parts?.find(part => part.name === 'file' && part.filename)

  if (!file) {
    throw createError({ statusCode: 400, statusMessage: 'Berkas gambar tidak ditemukan.' })
  }

  const ext = extname(file.filename || '').toLowerCase()
  if (!ALLOWED_EXT.includes(ext)) {
    throw createError({ statusCode: 400, statusMessage: 'Format gambar harus PNG, JPG, WEBP, atau GIF.' })
  }
  if (file.data.length > MAX_SIZE) {
    throw createError({ statusCode: 400, statusMessage: 'Ukuran gambar maksimal 5MB.' })
  }

  const nama = `${Date.now()}-${randomBytes(6).toString('hex')}${ext}`
  const url = await unggahKeObjectStorage(file.data, `uploads/${nama}`, TIPE[ext] || 'application/octet-stream')

  return { url, nama }
})
