/**
 * Middleware penjaga area admin: mengalihkan ke halaman login bila belum masuk.
 * Diterapkan secara global, namun hanya bereaksi pada rute /admin.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  if (!to.path.startsWith('/admin') || to.path === '/admin/login') {
    return
  }

  const { user, ensureUser } = useAuth()
  await ensureUser(true)

  if (!user.value) {
    return navigateTo('/admin/login')
  }
})
