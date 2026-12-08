export default defineEventHandler(async (event) => {
  await requireUser(event)
  const query = getQuery(event)

  return findPengaduanList({
    status: query.status as string | undefined,
    limit: query.limit ? Number(query.limit) : 50,
    offset: query.offset ? Number(query.offset) : undefined
  })
})
