<script setup lang="ts">
const props = withDefaults(defineProps<{
  judul: string
  deskripsi?: string
  center?: boolean
  eyebrow?: string
}>(), {
  deskripsi: '',
  center: false,
  eyebrow: ''
})

// Kelas dipisah agar tidak ada utilitas flex yang saling bertabrakan
// (mis. sm:flex-row vs sm:flex-col) yang membuat judul tidak benar-benar terpusat.
const kelasPembungkus = computed(() =>
  props.center
    ? 'flex flex-col items-center gap-4 text-center'
    : 'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'
)
</script>

<template>
  <div :class="kelasPembungkus">
    <div>
      <p
        v-if="eyebrow"
        class="mb-2 text-sm font-semibold uppercase tracking-wide text-primary"
      >
        {{ eyebrow }}
      </p>
      <h2 class="text-2xl font-bold tracking-tight text-highlighted sm:text-3xl">
        {{ judul }}
      </h2>
      <p
        v-if="deskripsi"
        class="mt-2 max-w-2xl text-base text-muted"
        :class="center && 'mx-auto'"
      >
        {{ deskripsi }}
      </p>
    </div>
    <div
      v-if="$slots.actions"
      class="shrink-0"
    >
      <slot name="actions" />
    </div>
  </div>
</template>
