<script setup lang="ts">
// Profil desa dimuat sekali agar dapat dipakai header, footer, dan halaman.
const { ensure } = usePengaturan()
await ensure()
</script>

<template>
  <div class="flex min-h-screen flex-col bg-default">
    <AppHeader />

    <main class="flex-1">
      <slot />
    </main>

    <AppFooter />
  </div>
</template>
