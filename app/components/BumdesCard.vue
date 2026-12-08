<script setup lang="ts">
interface BumdesRingkas {
  id: number
  nama: string
  slug: string
  bidang?: string | null
  deskripsi?: string | null
  produk?: string | null
  gambar?: string | null
}

const props = defineProps<{ item: BumdesRingkas }>()

const daftarProduk = computed(() =>
  (props.item.produk || '')
    .split('|')
    .map(p => p.trim())
    .filter(Boolean)
    .slice(0, 3)
)
</script>

<template>
  <NuxtLink
    :to="`/bumdes/${item.slug}`"
    class="group flex h-full flex-col overflow-hidden rounded-xl border border-default bg-default transition hover:border-primary/50 hover:shadow-md"
  >
    <div class="aspect-[16/9] w-full overflow-hidden bg-muted">
      <img
        v-if="item.gambar"
        :src="item.gambar"
        :alt="item.nama"
        class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        loading="lazy"
      >
      <div
        v-else
        class="flex h-full items-center justify-center"
      >
        <UIcon
          name="i-lucide-store"
          class="size-12 text-primary/40"
        />
      </div>
    </div>

    <div class="flex flex-1 flex-col gap-3 p-5">
      <UBadge
        v-if="item.bidang"
        color="primary"
        variant="soft"
        :label="item.bidang"
        class="self-start"
      />

      <h3 class="text-base font-semibold text-highlighted transition-colors group-hover:text-primary">
        {{ item.nama }}
      </h3>

      <p
        v-if="item.deskripsi"
        class="line-clamp-3 text-sm leading-relaxed text-muted"
      >
        {{ item.deskripsi }}
      </p>

      <div
        v-if="daftarProduk.length"
        class="mt-auto flex flex-wrap gap-1.5 pt-2"
      >
        <UBadge
          v-for="produk in daftarProduk"
          :key="produk"
          color="neutral"
          variant="soft"
          size="sm"
          :label="produk"
        />
      </div>
    </div>
  </NuxtLink>
</template>
