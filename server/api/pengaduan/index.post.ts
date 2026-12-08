export default defineEventHandler(async (event) => {
  const body = await readBody<{ nama?: string, kontak?: string, subjek?: string, pesan?: string }>(event)

  const nama = (body?.nama || '').trim()
  const subjek = (body?.subjek || '').trim()
  const pesan = (body?.pesan || '').trim()

  if (!nama || !subjek || !pesan) {
    throw createError({ statusCode: 400, statusMessage: 'Nama, subjek, dan pesan wajib diisi.' })
  }

  const id = await createPengaduan({ nama, kontak: body?.kontak, subjek, pesan })

  return { ok: true, id, pesan: 'Terima kasih, pengaduan Anda telah kami terima.' }
})
