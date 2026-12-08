export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))

  if (id === user.id) {
    throw createError({ statusCode: 400, statusMessage: 'Anda tidak dapat menghapus akun sendiri.' })
  }

  await deletePengguna(id)

  return { ok: true }
})
