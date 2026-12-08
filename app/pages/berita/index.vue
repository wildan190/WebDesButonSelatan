<script setup lang="ts">
const route = useRoute()

const kategori = ref((route.query.kategori as string) || 'semua')
const q = ref('')
const page = ref(1)
const perPage = 9

const { data: kategoriTersedia } = await useFetch('/api/berita/kategori')

const opsiKategori = computed(() => [
  { label: 'Semua Kategori', value: 'semua' },
  ...(kategoriTersedia.value || []).map(k => ({ label: k, value: k }))
])

const { data, pending } = await useFetch('/api/berita', {
  query: computed(() => ({
    kategori: kategori.value,
    q: q.value || undefined,
    limit: perPage,
    offset: (page.value - 1) * perPage
  }))
})

const daftar = computed(() => data.value?.data ?? [])
const total = computed(() => data.value?.total ?? 0)

watch([kategori, q], () => {
  page.value = 1
})

useSeoMeta({
  title: 'Berita & Pengumuman Desa',
  description: 'Berita, pengumuman, dan informasi terbaru seputar pemerintahan desa.'
})
</script>

<template>
  <div>
    <PageTitle
      judul="Berita & Pengumuman"
      deskripsi="Kabar terbaru, pengumuman resmi, dan informasi kegiatan desa."
      :breadcrumb="[{ label: 'Beranda', to: '/' }, { label: 'Berita' }]"
    />

    <section class="py-12">
      <UContainer>
        <div class="grid gap-4 sm:grid-cols-3">
          <UFormField
            label="Cari berita"
            class="sm:col-span-2"
          >
            <UInput
              v-model="q"
              icon="i-lucide-search"
              placeholder="Cari judul atau isi berita..."
              class="w-full"
            />
          </UFormField>
          <UFormField label="Kategori">
            <USelect
              v-model="kategori"
              :items="opsiKategori"
              class="w-full"
            />
          </UFormField>
        </div>

        <p class="mt-6 text-sm text-muted">
          Menampilkan <span class="font-semibold text-highlighted">{{ total }}</span> berita
        </p>

        <div
          v-if="pending"
          class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div
            v-for="n in 6"
            :key="n"
            class="rounded-xl border border-default p-5"
          >
            <USkeleton class="h-40 w-full rounded-lg" />
            <USkeleton class="mt-4 h-5 w-3/4" />
            <USkeleton class="mt-2 h-4 w-full" />
          </div>
        </div>

        <div
          v-else-if="daftar.length"
          class="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <BeritaCard
            v-for="item in daftar"
            :key="item.id"
            :item="item"
          />
        </div>

        <div
          v-else
          class="mt-6"
        >
          <UAlert
            color="neutral"
            variant="soft"
            icon="i-lucide-search-x"
            title="Berita tidak ditemukan"
            description="Silakan ubah kata kunci atau filter pencarian Anda."
          />
        </div>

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
  </div>
</template>
