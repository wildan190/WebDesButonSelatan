<script setup lang="ts">
/** Kepala halaman pada panel admin: judul, deskripsi, dan slot aksi. */
withDefaults(defineProps<{
  judul: string
  deskripsi?: string
}>(), {
  deskripsi: ''
})
</script>

<template>
  <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div class="min-w-0">
      <h1 class="text-xl font-bold tracking-tight text-highlighted sm:text-2xl">
        {{ judul }}
      </h1>
      <p
        v-if="deskripsi"
        class="mt-1 text-sm text-muted"
      >
        {{ deskripsi }}
      </p>
    </div>
    <div
      v-if="$slots.actions"
      class="flex shrink-0 flex-wrap items-center gap-2"
    >
      <slot name="actions" />
    </div>
  </div>
</template>
