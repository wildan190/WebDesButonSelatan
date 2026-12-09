<script setup lang="ts">
const { user, ensureUser, logout } = useAuth()
await ensureUser()

// Area admin tidak boleh diindeks mesin pencari agar tidak terekspos ke publik.
useHead({
  meta: [{ name: 'robots', content: 'noindex, nofollow' }]
})

const menu = [
  { label: 'Dashboard', icon: 'i-lucide-layout-dashboard', to: '/admin' },
  { label: 'Kegiatan Pembangunan', icon: 'i-lucide-hard-hat', to: '/admin/kegiatan' },
  { label: 'Berita & Pengumuman', icon: 'i-lucide-newspaper', to: '/admin/berita' },
  { label: 'Pengumuman', icon: 'i-lucide-megaphone', to: '/admin/pengumuman' },
  { label: 'Informasi Publik', icon: 'i-lucide-file-text', to: '/admin/informasi' },
  { label: 'Galeri', icon: 'i-lucide-images', to: '/admin/galeri' },
  { label: 'BUMDes', icon: 'i-lucide-store', to: '/admin/bumdes' },
  { label: 'Perangkat Desa', icon: 'i-lucide-users', to: '/admin/perangkat' },
  { label: 'Pengaduan Warga', icon: 'i-lucide-message-square-warning', to: '/admin/pengaduan' },
  { label: 'Pengguna', icon: 'i-lucide-user-cog', to: '/admin/pengguna' },
  { label: 'Pengaturan Desa', icon: 'i-lucide-settings', to: '/admin/pengaturan' },
  { label: 'Akun Saya', icon: 'i-lucide-user-round-cog', to: '/admin/akun' }
]

// Spasi antar item menu dibuat lebih lega agar sidebar tidak terasa mepet.
const uiMenu = {
  list: 'flex flex-col gap-1',
  link: 'px-3 py-2.5'
}

const menuPengguna = [
  [
    { label: 'Akun Saya', icon: 'i-lucide-user-round-cog', to: '/admin/akun' },
    { label: 'Lihat Situs', icon: 'i-lucide-external-link', to: '/' }
  ],
  [{ label: 'Keluar', icon: 'i-lucide-log-out', onSelect: () => logout() }]
]

const menuTerbuka = ref(false)

const route = useRoute()
watch(() => route.fullPath, () => {
  menuTerbuka.value = false
})
</script>

<template>
  <div class="min-h-screen bg-muted">
    <aside class="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-default bg-default lg:flex">
      <div class="flex h-16 items-center border-b border-default px-5">
        <NuxtLink
          to="/admin"
          aria-label="Dashboard admin"
        >
          <AppLogo />
        </NuxtLink>
      </div>

      <nav class="flex-1 overflow-y-auto px-3 py-4">
        <UNavigationMenu
          :items="menu"
          orientation="vertical"
          highlight
          :ui="uiMenu"
          class="w-full"
        />
      </nav>

      <div class="border-t border-default px-3 py-4">
        <div class="flex items-center gap-3 rounded-lg px-2 py-2">
          <UAvatar
            :alt="user?.nama || 'Admin'"
            size="sm"
            :icon="'i-lucide-user'"
          />
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-highlighted">
              {{ user?.nama }}
            </p>
            <p class="truncate text-xs text-muted">
              {{ user?.role }}
            </p>
          </div>
          <UButton
            icon="i-lucide-log-out"
            color="neutral"
            variant="ghost"
            size="sm"
            aria-label="Keluar"
            @click="logout()"
          />
        </div>
      </div>
    </aside>

    <header class="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-default bg-default px-4 lg:hidden">
      <UButton
        icon="i-lucide-menu"
        color="neutral"
        variant="ghost"
        aria-label="Buka menu"
        @click="menuTerbuka = true"
      />
      <NuxtLink
        to="/admin"
        aria-label="Dashboard admin"
      >
        <AppLogo />
      </NuxtLink>
      <UDropdownMenu :items="menuPengguna">
        <UAvatar
          :alt="user?.nama || 'Admin'"
          size="sm"
          :icon="'i-lucide-user'"
          class="cursor-pointer"
        />
      </UDropdownMenu>
    </header>

    <UModal
      v-model:open="menuTerbuka"
      title="Menu Admin"
    >
      <template #body>
        <UNavigationMenu
          :items="menu"
          orientation="vertical"
          :ui="uiMenu"
          class="w-full"
        />
      </template>
    </UModal>

    <div class="lg:pl-72">
      <div class="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <slot />
      </div>
    </div>
  </div>
</template>
