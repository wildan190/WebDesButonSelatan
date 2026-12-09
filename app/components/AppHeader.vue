<script setup lang="ts">
const links = [
  { label: 'Beranda', to: '/' },
  { label: 'Profil', to: '/profil' },
  { label: 'Kegiatan', to: '/kegiatan' },
  { label: 'Berita', to: '/berita' },
  { label: 'Pengumuman', to: '/pengumuman' },
  { label: 'BUMDes', to: '/bumdes' },
  { label: 'Informasi', to: '/informasi' },
  { label: 'Galeri', to: '/galeri' },
  { label: 'Kontak', to: '/kontak' }
]

const menuTerbuka = ref(false)

// Menutup menu seluler setiap kali navigasi berpindah halaman.
const route = useRoute()
watch(() => route.fullPath, () => {
  menuTerbuka.value = false
})
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-default bg-default">
    <UContainer class="flex h-16 items-center justify-between gap-4">
      <NuxtLink
        to="/"
        aria-label="Halaman beranda"
      >
        <AppLogo />
      </NuxtLink>

      <UNavigationMenu
        :items="links"
        variant="link"
        class="hidden lg:flex"
      />

      <div class="flex items-center gap-2">
        <UButton
          icon="i-lucide-menu"
          color="neutral"
          variant="ghost"
          size="sm"
          class="lg:hidden"
          aria-label="Buka menu navigasi"
          @click="menuTerbuka = true"
        />
      </div>
    </UContainer>

    <UModal
      v-model:open="menuTerbuka"
      title="Menu Navigasi"
    >
      <template #body>
        <UNavigationMenu
          :items="links"
          orientation="vertical"
        />
      </template>
    </UModal>
  </header>
</template>
