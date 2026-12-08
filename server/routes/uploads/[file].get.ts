import { readFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'

const TIPE: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif'
}

export default defineEventHandler(async (event) => {
  const file = getRouterParam(event, 'file') || ''

  if (!/^[A-Za-z0-9._-]+$/.test(file)) {
    throw createError({ statusCode: 400, statusMessage: 'Nama berkas tidak valid.' })
  }

  try {
    const data = await readFile(resolve(process.cwd(), '.data/uploads', file))
    setResponseHeader(event, 'Content-Type', TIPE[extname(file).toLowerCase()] || 'application/octet-stream')
    setResponseHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
    return data
  } catch {
    throw createError({ statusCode: 404, statusMessage: 'Berkas tidak ditemukan.' })
  }
})
