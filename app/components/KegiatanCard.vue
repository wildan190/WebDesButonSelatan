<script setup lang="ts">
interface KegiatanRingkas {
  id: number
  judul: string
  slug: string
  kategori: string
  ringkasan?: string | null
  anggaran?: string | number | null
  status: string
  progres: number
  gambar?: string | null
  foto?: string[] | null
}

const props = defineProps<{ item: KegiatanRingkas }>()

const ikon = computed(() => ikonKategori(props.item.kategori))
const kategoriLabel = computed(() => labelKategori(props.item.kategori))
const progres = computed(() => Math.min(Math.max(Number(props.item.progres) || 0, 0), 100))
const sampul = computed(() => props.item.foto?.[0] || props.item.gambar || null)
</script>

<template>
  <NuxtLink
    :to="`/kegiatan/${item.slug}`"
    class="group flex h-full flex-col overflow-hidden rounded-xl border border-default bg-default transition hover:border-primary/50 hover:shadow-md"
  >
    <div class="aspect-[16/10] w-full overflow-hidden bg-muted">
      <img
        v-if="sampul"
        :src="sampul"
        :alt="item.judul"
        class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        loading="lazy"
      >
      <div
        v-else
        class="flex h-full items-center justify-center"
      >
        <UIcon
          :name="ikon"
          class="size-12 text-primary/40"
        />
      </div>
    </div>

    <div class="flex flex-1 flex-col gap-3 p-5">
      <UBadge
        color="primary"
        variant="soft"
        :label="kategoriLabel"
        class="self-start"
      />

      <h3 class="line-clamp-2 text-base font-semibold text-highlighted transition-colors group-hover:text-primary">
        {{ item.judul }}
      </h3>

      <p
        v-if="item.ringkasan"
        class="line-clamp-2 text-sm leading-relaxed text-muted"
      >
        {{ item.ringkasan }}
      </p>

      <div class="mt-auto space-y-3 pt-2">
        <div>
          <div class="mb-1.5 flex items-center justify-between text-xs">
            <span class="text-muted">Progres pelaksanaan</span>
            <span class="font-semibold text-highlighted">{{ progres }}%</span>
          </div>
          <UProgress
            :model-value="progres"
            size="sm"
          />
        </div>
      </div>
    </div>
  </NuxtLink>
</template>
