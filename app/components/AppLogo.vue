<script setup lang="ts">
const { pengaturan } = usePengaturan()

const namaDesa = computed(() => pengaturan.value.nama_desa || 'Sistem Informasi Desa')
const kabupaten = computed(() => pengaturan.value.kabupaten || 'Kabupaten Buton Selatan')
</script>

<template>
  <span class="inline-flex items-center gap-3">
    <img
      src="/img/logo.png"
      alt="Lambang Kabupaten Buton Selatan"
      class="h-10 w-auto shrink-0"
      width="40"
      height="40"
    >
    <span class="hidden flex-col text-left leading-tight sm:flex">
      <span class="text-base font-bold text-highlighted">{{ namaDesa }}</span>
      <span class="text-xs font-medium text-muted uppercase tracking-wide">{{ kabupaten }}</span>
    </span>
  </span>
</template>
