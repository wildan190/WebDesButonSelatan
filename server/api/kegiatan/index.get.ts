export default defineEventHandler(async (event) => {
  const query = getQuery(event)

  return findKegiatanList({
    kategori: query.kategori as string | undefined,
    status: query.status as string | undefined,
    q: query.q as string | undefined,
    tahun: query.tahun as string | undefined,
    publishedOnly: true,
    limit: query.limit ? Number(query.limit) : undefined,
    offset: query.offset ? Number(query.offset) : undefined
  })
})
