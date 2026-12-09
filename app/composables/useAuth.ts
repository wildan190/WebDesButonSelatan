export interface AuthUser {
  id: number
  nama: string
  username: string
  email: string | null
  role: string
}

/**
 * State autentikasi admin (di-cache pada useState agar sinkron antara server & klien).
 */
export function useAuth() {
  const user = useState<AuthUser | null>('auth:user', () => null)
  const checked = useState<boolean>('auth:checked', () => false)

  // Meneruskan cookie saat SSR, berperilaku seperti $fetch di sisi klien.
  const requestFetch = import.meta.server ? useRequestFetch() : $fetch

  async function ensureUser(force = false): Promise<AuthUser | null> {
    if (checked.value && !force) {
      return user.value
    }

    try {
      const data = await requestFetch<{ user: AuthUser | null }>('/api/auth/me')
      user.value = data.user
    } catch {
      user.value = null
    }

    checked.value = true
    return user.value
  }

  async function login(identifier: string, password: string): Promise<AuthUser> {
    const data = await requestFetch<{ user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: { username: identifier, password }
    })
    user.value = data.user
    checked.value = true
    return data.user
  }

  async function logout(): Promise<void> {
    try {
      await requestFetch('/api/auth/logout', { method: 'POST' })
    } finally {
      user.value = null
      checked.value = true
      await navigateTo('/admin/login')
    }
  }

  const isAuthenticated = computed(() => Boolean(user.value))

  return { user, isAuthenticated, ensureUser, login, logout }
}
