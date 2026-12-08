export default defineEventHandler(async (event) => {
  await requireUser(event)
  const query = getQuery(event)

  return findKegiatanList({
    kategori: query.kategori as string | undefined,
    status: query.status as string | undefined,
    q: query.q as string | undefined,
    limit: query.limit ? Number(query.limit) : 50,
    offset: query.offset ? Number(query.offset) : undefined
  })
})
