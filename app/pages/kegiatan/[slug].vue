<script setup lang="ts">
const route = useRoute()

const { data: kegiatan } = await useFetch(`/api/kegiatan/${route.params.slug}`)

if (!kegiatan.value) {
  throw createError({ statusCode: 404, statusMessage: 'Kegiatan tidak ditemukan.' })
}

const item = computed(() => kegiatan.value!)
const progres = computed(() => Math.min(Math.max(Number(item.value.progres) || 0, 0), 100))

const daftarFoto = computed<string[]>(() => {
  if (item.value.foto?.length) return item.value.foto
  return item.value.gambar ? [item.value.gambar] : []
})
const fotoAktif = ref(0)

const informasi = computed(() => [
  { ikon: 'i-lucide-map-pin', label: 'Lokasi', nilai: item.value.lokasi },
  { ikon: 'i-lucide-milestone', label: 'Dusun', nilai: item.value.dusun },
  { ikon: 'i-lucide-ruler', label: 'Volume', nilai: item.value.volume },
  { ikon: 'i-lucide-user-check', label: 'Pelaksana', nilai: item.value.pelaksana },
  { ikon: 'i-lucide-banknote', label: 'Sumber Dana', nilai: item.value.sumber_dana },
  { ikon: 'i-lucide-calendar-days', label: 'Tahun Anggaran', nilai: item.value.tahun ? String(item.value.tahun) : null }
].filter(r => r.nilai))

useSeo({
  judul: item.value.judul,
  deskripsi: item.value.ringkasan || item.value.judul,
  gambar: item.value.gambar,
  tipe: 'article',
  terbit: item.value.tanggal_mulai
})
</script>

<template>
  <div>
    <PageTitle
      :judul="item.judul"
      :breadcrumb="[{ label: 'Beranda', to: '/' }, { label: 'Kegiatan', to: '/kegiatan' }, { label: labelKategori(item.kategori) }]"
    />

    <section class="py-12">
      <UContainer>
        <div class="grid gap-10 lg:grid-cols-3">
          <!-- Konten utama -->
          <div class="lg:col-span-2">
            <div v-if="daftarFoto.length">
              <div class="overflow-hidden rounded-xl border border-default">
                <img
                  :src="daftarFoto[fotoAktif]"
                  :alt="item.judul"
                  class="max-h-[460px] w-full object-cover"
                >
              </div>
              <div
                v-if="daftarFoto.length > 1"
                class="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6"
              >
                <button
                  v-for="(foto, index) in daftarFoto"
                  :key="`${foto}-${index}`"
                  type="button"
                  class="overflow-hidden rounded-lg border transition"
                  :class="index === fotoAktif ? 'border-primary ring-2 ring-primary/30' : 'border-default hover:border-primary/50'"
                  :aria-label="`Tampilkan foto ${index + 1}`"
                  @click="fotoAktif = index"
                >
                  <img
                    :src="foto"
                    :alt="`Foto ${index + 1}`"
                    class="h-16 w-full object-cover"
                    loading="lazy"
                  >
                </button>
              </div>
            </div>
            <div
              v-else
              class="flex h-64 items-center justify-center rounded-xl border border-default bg-muted"
            >
              <UIcon
                :name="ikonKategori(item.kategori)"
                class="size-16 text-primary/40"
              />
            </div>

            <div class="mt-6 flex flex-wrap items-center gap-2">
              <UBadge
                color="primary"
                variant="soft"
                :icon="ikonKategori(item.kategori)"
                :label="labelKategori(item.kategori)"
              />
            </div>

            <h1 class="mt-4 text-2xl font-bold text-highlighted sm:text-3xl">
              {{ item.judul }}
            </h1>

            <p
              v-if="item.ringkasan"
              class="mt-4 text-lg text-muted"
            >
              {{ item.ringkasan }}
            </p>

            <div
              v-if="item.deskripsi"
              class="mt-6 space-y-4 text-base leading-relaxed text-muted"
            >
              <p
                v-for="(paragraf, index) in item.deskripsi.split('\n').filter(Boolean)"
                :key="index"
              >
                {{ paragraf }}
              </p>
            </div>
          </div>

          <!-- Sidebar -->
          <aside class="space-y-6">
            <div class="rounded-xl border border-default p-6">
              <h2 class="font-semibold text-highlighted">
                Detail Kegiatan
              </h2>
              <dl class="mt-4 space-y-4">
                <div
                  v-for="info in informasi"
                  :key="info.label"
                >
                  <dt class="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted">
                    <UIcon
                      :name="info.ikon"
                      class="size-3.5"
                    />
                    {{ info.label }}
                  </dt>
                  <dd class="mt-1 text-sm font-medium text-highlighted">
                    {{ info.nilai }}
                  </dd>
                </div>
              </dl>
            </div>

            <div class="rounded-xl border border-default p-6">
              <h2 class="font-semibold text-highlighted">
                Progres Pelaksanaan
              </h2>
              <div class="mt-4">
                <span class="text-3xl font-bold text-primary">{{ progres }}%</span>
              </div>
              <UProgress
                :model-value="progres"
                class="mt-3"
              />
            </div>

            <div class="rounded-xl border border-default p-6">
              <h2 class="font-semibold text-highlighted">
                Jadwal Pelaksanaan
              </h2>
              <dl class="mt-4 space-y-3 text-sm">
                <div class="flex justify-between gap-3">
                  <dt class="text-muted">
                    Mulai
                  </dt>
                  <dd class="font-medium text-highlighted">
                    {{ formatTanggal(item.tanggal_mulai) }}
                  </dd>
                </div>
                <div class="flex justify-between gap-3">
                  <dt class="text-muted">
                    Target Selesai
                  </dt>
                  <dd class="font-medium text-highlighted">
                    {{ formatTanggal(item.tanggal_selesai) }}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>

        <!-- Kegiatan serupa -->
        <div
          v-if="item.serupa?.length"
          class="mt-16 border-t border-default pt-12"
        >
          <SectionTitle judul="Kegiatan Serupa" />
          <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <KegiatanCard
              v-for="lain in item.serupa"
              :key="lain.id"
              :item="lain"
            />
          </div>
        </div>
      </UContainer>
    </section>
  </div>
</template>
