<script setup lang="ts">
interface BeritaRingkas {
  id: number
  judul: string
  slug: string
  kategori: string
  ringkasan?: string | null
  gambar?: string | null
  tanggal: string
  penulis?: string | null
}

const props = defineProps<{ item: BeritaRingkas }>()

const tanggal = computed(() => formatTanggal(props.item.tanggal))
</script>

<template>
  <NuxtLink
    :to="`/berita/${item.slug}`"
    class="group flex h-full flex-col overflow-hidden rounded-xl border border-default bg-default transition hover:border-primary/50 hover:shadow-md"
  >
    <div class="aspect-[16/10] w-full overflow-hidden bg-muted">
      <img
        v-if="item.gambar"
        :src="item.gambar"
        :alt="item.judul"
        class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        loading="lazy"
      >
      <div
        v-else
        class="flex h-full items-center justify-center"
      >
        <UIcon
          name="i-lucide-newspaper"
          class="size-12 text-primary/40"
        />
      </div>
    </div>

    <div class="flex flex-1 flex-col gap-3 p-5">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
        <UBadge
          color="neutral"
          variant="soft"
          :label="item.kategori || 'Umum'"
        />
        <span class="inline-flex items-center gap-1">
          <UIcon
            name="i-lucide-calendar"
            class="size-3.5"
          />
          {{ tanggal }}
        </span>
      </div>

      <h3 class="line-clamp-2 text-base font-semibold text-highlighted transition-colors group-hover:text-primary">
        {{ item.judul }}
      </h3>

      <p
        v-if="item.ringkasan"
        class="line-clamp-3 text-sm leading-relaxed text-muted"
      >
        {{ item.ringkasan }}
      </p>

      <span class="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-medium text-primary">
        Baca selengkapnya
        <UIcon
          name="i-lucide-arrow-right"
          class="size-4 transition-transform group-hover:translate-x-0.5"
        />
      </span>
    </div>
  </NuxtLink>
</template>
