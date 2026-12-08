export default defineEventHandler(async (event) => {
  await requireUser(event)
  const query = getQuery(event)

  return findBeritaList({
    kategori: query.kategori as string | undefined,
    q: query.q as string | undefined,
    limit: query.limit ? Number(query.limit) : 50,
    offset: query.offset ? Number(query.offset) : undefined
  })
})
