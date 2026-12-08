export default defineEventHandler(async (event) => {
  const query = getQuery(event)

  return findPengumumanList({
    q: query.q as string | undefined,
    publishedOnly: true,
    limit: query.limit ? Number(query.limit) : undefined,
    offset: query.offset ? Number(query.offset) : undefined
  })
})
