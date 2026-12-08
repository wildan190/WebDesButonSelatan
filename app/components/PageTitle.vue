<script setup lang="ts">
interface Remah {
  label: string
  to?: string
  icon?: string
}

withDefaults(defineProps<{
  judul: string
  deskripsi?: string
  breadcrumb?: Remah[]
}>(), {
  deskripsi: '',
  breadcrumb: () => []
})
</script>

<template>
  <section class="border-b border-default bg-muted">
    <UContainer class="py-10 sm:py-14">
      <UBreadcrumb
        v-if="breadcrumb.length"
        :items="breadcrumb"
        class="mb-4"
      />
      <h1 class="text-3xl font-bold tracking-tight text-highlighted sm:text-4xl">
        {{ judul }}
      </h1>
      <p
        v-if="deskripsi"
        class="mt-3 max-w-3xl text-base text-muted sm:text-lg"
      >
        {{ deskripsi }}
      </p>
    </UContainer>
  </section>
</template>
