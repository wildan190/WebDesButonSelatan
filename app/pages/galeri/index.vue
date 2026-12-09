<script setup lang="ts">
interface GaleriFoto {
  id: number
  judul: string
  kategori: string | null
  deskripsi: string | null
  gambar: string
  tanggal: string | null
}

const kategori = ref('semua')
const page = ref(1)
const perPage = 12

const opsiKategori = [
  { label: 'Semua Kategori', value: 'semua' },
  ...KATEGORI_GALERI.map(k => ({ label: k.label, value: k.value }))
]

const { data, pending } = await useFetch('/api/galeri', {
  query: computed(() => ({
    kategori: kategori.value,
    limit: perPage,
    offset: (page.value - 1) * perPage
  }))
})

const daftar = computed<GaleriFoto[]>(() => data.value?.data ?? [])
const total = computed(() => data.value?.total ?? 0)

watch(kategori, () => {
  page.value = 1
})

// --- Penampil foto (lightbox) --------------------------------------------
const terpilih = ref<GaleriFoto | null>(null)

const penampilTerbuka = computed({
  get: () => !!terpilih.value,
  set: (value: boolean) => {
    if (!value) terpilih.value = null
  }
})

function buka(item: GaleriFoto) {
  terpilih.value = item
}

useSeo({
  judul: 'Galeri Desa',
  deskripsi: 'Dokumentasi foto kegiatan, infrastruktur, dan potret keseharian masyarakat desa.'
})
</script>

<template>
  <div>
    <PageTitle
      judul="Galeri Desa"
      deskripsi="Dokumentasi visual kegiatan, pembangunan, dan potret keseharian masyarakat desa."
      :breadcrumb="[{ label: 'Beranda', to: '/' }, { label: 'Galeri' }]"
    />

    <section class="py-12">
      <UContainer>
        <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <p class="text-sm text-muted">
            Menampilkan <span class="font-semibold text-highlighted">{{ total }}</span> foto
          </p>
          <UFormField
            label="Kategori"
            class="sm:w-64"
          >
            <USelect
              v-model="kategori"
              :items="opsiKategori"
              class="w-full"
            />
          </UFormField>
        </div>

        <!-- Memuat -->
        <div
          v-if="pending"
          class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        >
          <USkeleton
            v-for="n in 8"
            :key="n"
            class="aspect-square w-full rounded-xl"
          />
        </div>

        <!-- Daftar foto -->
        <div
          v-else-if="daftar.length"
          class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        >
          <button
            v-for="item in daftar"
            :key="item.id"
            type="button"
            class="group relative aspect-square overflow-hidden rounded-xl border border-default bg-muted text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            @click="buka(item)"
          >
            <img
              :src="item.gambar"
              :alt="item.judul"
              class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            >
            <div class="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/10 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <p class="line-clamp-2 text-sm font-semibold text-white">
                {{ item.judul }}
              </p>
            </div>
            <UIcon
              name="i-lucide-expand"
              class="absolute right-3 top-3 size-5 text-white opacity-0 drop-shadow transition-opacity duration-300 group-hover:opacity-100"
            />
          </button>
        </div>

        <!-- Kosong -->
        <UAlert
          v-else
          color="neutral"
          variant="soft"
          icon="i-lucide-image-off"
          title="Belum ada foto"
          description="Galeri desa belum memiliki foto pada kategori ini."
        />

        <div
          v-if="total > perPage"
          class="mt-10 flex justify-center"
        >
          <UPagination
            v-model:page="page"
            :total="total"
            :items-per-page="perPage"
          />
        </div>
      </UContainer>
    </section>

    <!-- Penampil foto -->
    <UModal
      v-model:open="penampilTerbuka"
      :ui="{ content: 'max-w-3xl' }"
    >
      <template #body>
        <div v-if="terpilih">
          <img
            :src="terpilih.gambar"
            :alt="terpilih.judul"
            class="max-h-[70vh] w-full rounded-lg object-contain"
          >
          <div class="mt-4 space-y-2">
            <h2 class="text-lg font-semibold text-highlighted">
              {{ terpilih.judul }}
            </h2>
            <div class="flex flex-wrap items-center gap-3 text-sm text-muted">
              <UBadge
                v-if="terpilih.kategori"
                color="primary"
                variant="soft"
                :label="labelKategoriGaleri(terpilih.kategori)"
              />
              <span v-if="terpilih.tanggal">{{ formatTanggal(terpilih.tanggal) }}</span>
            </div>
            <p
              v-if="terpilih.deskripsi"
              class="text-sm leading-relaxed text-muted"
            >
              {{ terpilih.deskripsi }}
            </p>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
