<script setup lang="ts">
import type { GaleriItem } from '#shared/utils/tipe'

const { pengaturan } = usePengaturan()

// Memakai kembali data hasil render server (SSR) saat berpindah halaman,
// sehingga tidak ada permintaan ulang ke API yang bisa dibatalkan (ERR_ABORTED).
function ambilCache<T>(key: string): T | undefined {
  const app = useNuxtApp()
  return (app.payload.data[key] ?? app.static.data[key]) as T | undefined
}

const { data: statistik } = await useFetch('/api/statistik', { getCachedData: ambilCache })
const { data: kegiatan } = await useFetch('/api/kegiatan', { query: { limit: 6 }, getCachedData: ambilCache })
const { data: berita } = await useFetch('/api/berita', { query: { limit: 3 }, getCachedData: ambilCache })
const { data: bumdes } = await useFetch('/api/bumdes', { query: { limit: 3 }, getCachedData: ambilCache })
const { data: pengumuman } = await useFetch('/api/pengumuman', { query: { limit: 3 }, getCachedData: ambilCache })
const { data: galeri } = await useFetch('/api/galeri', { query: { limit: 8 }, getCachedData: ambilCache })

const namaDesa = computed(() => pengaturan.value.nama_desa || 'Desa')
const ringkasKegiatan = computed(() => kegiatan.value?.data ?? [])
const ringkasBerita = computed(() => berita.value?.data ?? [])
const ringkasBumdes = computed(() => bumdes.value?.data ?? [])
const ringkasPengumuman = computed(() => pengumuman.value?.data ?? [])
const ringkasGaleri = computed<GaleriItem[]>(() => galeri.value?.data ?? [])

// Latar hero memakai foto desa bawaan. Bila admin mengunggah gambar hero sendiri
// (pengaturan `gambar_hero`), gambar itu yang dipakai dan foto bawaan menjadi cadangan.
const gambarHero = computed(() => pengaturan.value.gambar_hero || '/img/Pedesaan.jpg')

const statistikDesa = computed(() => [
  { ikon: 'i-lucide-users', label: 'Jumlah Penduduk', nilai: formatAngka(pengaturan.value.jumlah_penduduk) + ' jiwa', warna: 'primary' as const },
  { ikon: 'i-lucide-house', label: 'Kepala Keluarga', nilai: formatAngka(pengaturan.value.jumlah_kk) + ' KK', warna: 'info' as const },
  { ikon: 'i-lucide-map', label: 'Luas Wilayah', nilai: formatAngka(pengaturan.value.luas_wilayah) + ' Ha', warna: 'success' as const },
  { ikon: 'i-lucide-milestone', label: 'Jumlah Dusun', nilai: formatAngka(pengaturan.value.jumlah_dusun) + ' dusun', warna: 'warning' as const }
])

// --- Penampil foto galeri (lightbox) -------------------------------------
const galeriTerpilih = ref<GaleriItem | null>(null)

const penampilTerbuka = computed({
  get: () => !!galeriTerpilih.value,
  set: (value: boolean) => {
    if (!value) galeriTerpilih.value = null
  }
})

function bukaGaleri(item: GaleriItem) {
  galeriTerpilih.value = item
}

useSeo({
  judul: `${namaDesa.value} - Sistem Informasi Desa`,
  tanpaSufiks: true,
  gambar: gambarHero.value,
  deskripsi: `Portal resmi ${namaDesa.value}, ${pengaturan.value.kecamatan || ''}, ${pengaturan.value.kabupaten || ''}. Informasi pembangunan, berita, dan pelayanan desa.`
})
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden">
      <img
        :src="gambarHero"
        alt="Pemandangan Desa Banabungi"
        class="absolute inset-0 size-full object-cover"
        loading="eager"
      >
      <div class="absolute inset-0 bg-gradient-to-r from-black/85 via-black/70 to-black/40" />

      <UContainer class="relative py-16 lg:py-24">
        <div class="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <UBadge
              color="primary"
              variant="solid"
              icon="i-lucide-badge-check"
            >
              Portal Resmi Pemerintah Desa
            </UBadge>
            <h1 class="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Selamat Datang di<br class="hidden sm:block">
              <span class="text-primary">{{ namaDesa }}</span>
            </h1>
            <p class="mt-5 max-w-xl text-lg leading-relaxed text-white/80">
              {{ pengaturan.sambutan || 'Media informasi dan transparansi pembangunan desa bagi seluruh masyarakat.' }}
            </p>
            <div class="mt-8 flex flex-wrap gap-3">
              <UButton
                to="/kegiatan"
                size="lg"
                icon="i-lucide-hard-hat"
              >
                Lihat Kegiatan Pembangunan
              </UButton>
              <UButton
                to="/profil"
                size="lg"
                color="neutral"
                variant="soft"
                icon="i-lucide-info"
              >
                Profil Desa
              </UButton>
            </div>
            <p class="mt-6 flex items-center gap-2 text-sm text-white/80">
              <UIcon
                name="i-lucide-map-pin"
                class="size-4 shrink-0 text-primary"
              />
              {{ pengaturan.alamat || '' }}
            </p>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <StatCard
              v-for="item in statistikDesa"
              :key="item.label"
              :ikon="item.ikon"
              :label="item.label"
              :nilai="item.nilai"
              :warna="item.warna"
              transparan
            />
          </div>
        </div>
      </UContainer>
    </section>

    <!-- Kategori kegiatan -->
    <section class="py-16">
      <UContainer>
        <SectionTitle
          eyebrow="Program Pembangunan"
          judul="Kategori Kegiatan Desa"
          deskripsi="Jenis kegiatan pembangunan dan pemberdayaan yang dikelola Pemerintah Desa."
          center
        />
        <div class="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <NuxtLink
            v-for="kategori in KATEGORI_KEGIATAN"
            :key="kategori.value"
            :to="`/kegiatan?kategori=${kategori.value}`"
            class="group flex flex-col items-center gap-3 rounded-xl border border-default bg-default p-5 text-center transition hover:border-primary/50 hover:bg-primary/5"
          >
            <span class="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-inverted">
              <UIcon
                :name="kategori.icon"
                class="size-6"
              />
            </span>
            <span class="text-sm font-medium text-highlighted">{{ kategori.label }}</span>
          </NuxtLink>
        </div>
      </UContainer>
    </section>

    <!-- Pengumuman -->
    <section class="py-16">
      <UContainer>
        <SectionTitle
          eyebrow="Pemberitahuan"
          judul="Pengumuman Desa"
          deskripsi="Pengumuman dan pemberitahuan resmi dari Pemerintah Desa untuk seluruh masyarakat."
        >
          <template #actions>
            <UButton
              to="/pengumuman"
              color="neutral"
              variant="outline"
              trailing-icon="i-lucide-arrow-right"
            >
              Semua Pengumuman
            </UButton>
          </template>
        </SectionTitle>

        <div
          v-if="ringkasPengumuman.length"
          class="mt-10 space-y-4"
        >
          <NuxtLink
            v-for="item in ringkasPengumuman"
            :key="item.id"
            :to="`/pengumuman/${item.slug}`"
            class="group flex items-start gap-4 rounded-xl border border-default bg-default p-5 transition hover:border-primary/50 hover:shadow-sm sm:p-6"
          >
            <span
              class="flex size-11 shrink-0 items-center justify-center rounded-lg"
              :class="item.penting ? 'bg-error/10 text-error' : 'bg-primary/10 text-primary'"
            >
              <UIcon
                :name="item.penting ? 'i-lucide-megaphone' : 'i-lucide-bell'"
                class="size-5"
              />
            </span>

            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <UBadge
                  v-if="item.penting"
                  color="error"
                  variant="soft"
                  size="sm"
                  label="Penting"
                />
                <span class="inline-flex items-center gap-1.5 text-xs text-muted">
                  <UIcon
                    name="i-lucide-calendar"
                    class="size-3.5"
                  />
                  {{ item.tanggal ? formatTanggal(item.tanggal) : '-' }}
                </span>
              </div>

              <h3 class="mt-2 text-base font-semibold text-highlighted transition-colors group-hover:text-primary">
                {{ item.judul }}
              </h3>

              <p
                v-if="item.ringkasan"
                class="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted"
              >
                {{ item.ringkasan }}
              </p>
            </div>

            <UIcon
              name="i-lucide-chevron-right"
              class="mt-1 size-5 shrink-0 text-dimmed transition-transform group-hover:translate-x-0.5"
            />
          </NuxtLink>
        </div>
        <div
          v-else
          class="mt-10"
        >
          <UAlert
            color="neutral"
            variant="soft"
            icon="i-lucide-info"
            title="Belum ada pengumuman"
            description="Pemerintah desa belum menerbitkan pengumuman."
          />
        </div>
      </UContainer>
    </section>

    <!-- Ringkasan kegiatan -->
    <section class="border-y border-default bg-muted py-16">
      <UContainer>
        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            ikon="i-lucide-layers"
            label="Total Kegiatan"
            :nilai="formatAngka(statistik?.kegiatan.total || 0)"
            warna="primary"
          />
          <StatCard
            ikon="i-lucide-circle-check"
            label="Kegiatan Selesai"
            :nilai="formatAngka(statistik?.kegiatan.selesai || 0)"
            warna="success"
          />
          <StatCard
            ikon="i-lucide-loader"
            label="Sedang Berjalan"
            :nilai="formatAngka(statistik?.kegiatan.berjalan || 0)"
            warna="warning"
          />
        </div>
      </UContainer>
    </section>

    <!-- Kegiatan terbaru -->
    <section class="py-16">
      <UContainer>
        <SectionTitle
          eyebrow="Pembangunan"
          judul="Kegiatan Pembangunan Terbaru"
          deskripsi="Dokumentasi kegiatan pembangunan infrastruktur dan pemberdayaan masyarakat desa."
        >
          <template #actions>
            <UButton
              to="/kegiatan"
              color="neutral"
              variant="outline"
              trailing-icon="i-lucide-arrow-right"
            >
              Semua Kegiatan
            </UButton>
          </template>
        </SectionTitle>

        <div
          v-if="ringkasKegiatan.length"
          class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <KegiatanCard
            v-for="item in ringkasKegiatan"
            :key="item.id"
            :item="item"
          />
        </div>
        <div
          v-else
          class="mt-10"
        >
          <UAlert
            color="neutral"
            variant="soft"
            icon="i-lucide-info"
            title="Belum ada kegiatan"
            description="Data kegiatan pembangunan desa belum tersedia."
          />
        </div>
      </UContainer>
    </section>

    <!-- Berita terbaru -->
    <section class="border-y border-default bg-muted py-16">
      <UContainer>
        <SectionTitle
          eyebrow="Informasi"
          judul="Berita & Pengumuman"
          deskripsi="Kabar terbaru seputar pemerintahan dan kegiatan desa."
        >
          <template #actions>
            <UButton
              to="/berita"
              color="neutral"
              variant="outline"
              trailing-icon="i-lucide-arrow-right"
            >
              Semua Berita
            </UButton>
          </template>
        </SectionTitle>

        <div
          v-if="ringkasBerita.length"
          class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <BeritaCard
            v-for="item in ringkasBerita"
            :key="item.id"
            :item="item"
          />
        </div>
        <div
          v-else
          class="mt-10"
        >
          <UAlert
            color="neutral"
            variant="soft"
            icon="i-lucide-info"
            title="Belum ada berita"
          />
        </div>
      </UContainer>
    </section>

    <!-- BUMDes -->
    <section class="py-16">
      <UContainer>
        <SectionTitle
          eyebrow="Ekonomi Desa"
          judul="Unit Usaha BUMDes"
          deskripsi="Badan Usaha Milik Desa yang menggerakkan perekonomian dan pendapatan asli desa."
        >
          <template #actions>
            <UButton
              to="/bumdes"
              color="neutral"
              variant="outline"
              trailing-icon="i-lucide-arrow-right"
            >
              Semua Unit Usaha
            </UButton>
          </template>
        </SectionTitle>

        <div
          v-if="ringkasBumdes.length"
          class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <BumdesCard
            v-for="item in ringkasBumdes"
            :key="item.id"
            :item="item"
          />
        </div>
        <div
          v-else
          class="mt-10"
        >
          <UAlert
            color="neutral"
            variant="soft"
            icon="i-lucide-info"
            title="Belum ada unit BUMDes"
          />
        </div>
      </UContainer>
    </section>

    <!-- Galeri -->
    <section class="border-y border-default bg-muted py-16">
      <UContainer>
        <SectionTitle
          eyebrow="Dokumentasi"
          judul="Galeri Desa"
          deskripsi="Dokumentasi visual kegiatan, pembangunan, dan potret keseharian masyarakat desa."
        >
          <template #actions>
            <UButton
              to="/galeri"
              color="neutral"
              variant="outline"
              trailing-icon="i-lucide-arrow-right"
            >
              Semua Galeri
            </UButton>
          </template>
        </SectionTitle>

        <div
          v-if="ringkasGaleri.length"
          class="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        >
          <button
            v-for="item in ringkasGaleri"
            :key="item.id"
            type="button"
            class="group relative aspect-square overflow-hidden rounded-xl border border-default bg-default text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            @click="bukaGaleri(item)"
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
        <div
          v-else
          class="mt-10"
        >
          <UAlert
            color="neutral"
            variant="soft"
            icon="i-lucide-image-off"
            title="Belum ada foto"
            description="Galeri desa belum memiliki foto."
          />
        </div>
      </UContainer>
    </section>

    <!-- CTA -->
    <section class="border-t border-default py-16">
      <UContainer>
        <div class="overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary-700 px-8 py-12 text-center">
          <h2 class="text-2xl font-bold text-inverted sm:text-3xl">
            Punya Aspirasi atau Pengaduan?
          </h2>
          <p class="mx-auto mt-3 max-w-2xl text-base text-inverted opacity-90">
            Sampaikan aspirasi, saran, dan pengaduan Anda kepada Pemerintah {{ namaDesa }}.
            Kami siap menindaklanjuti setiap laporan masyarakat.
          </p>
          <div class="mt-7 flex flex-wrap justify-center gap-3">
            <UButton
              to="/kontak"
              size="lg"
              color="neutral"
              variant="solid"
              icon="i-lucide-send"
            >
              Kirim Pengaduan
            </UButton>
            <UButton
              to="/informasi"
              size="lg"
              color="neutral"
              variant="outline"
              icon="i-lucide-file-text"
            >
              Informasi Publik
            </UButton>
          </div>
        </div>
      </UContainer>
    </section>

    <!-- Penampil foto galeri -->
    <UModal
      v-model:open="penampilTerbuka"
      :ui="{ content: 'max-w-3xl' }"
    >
      <template #body>
        <div v-if="galeriTerpilih">
          <img
            :src="galeriTerpilih.gambar"
            :alt="galeriTerpilih.judul"
            class="max-h-[70vh] w-full rounded-lg object-contain"
          >
          <div class="mt-4 space-y-2">
            <h2 class="text-lg font-semibold text-highlighted">
              {{ galeriTerpilih.judul }}
            </h2>
            <div class="flex flex-wrap items-center gap-3 text-sm text-muted">
              <UBadge
                v-if="galeriTerpilih.kategori"
                color="primary"
                variant="soft"
                :label="labelKategoriGaleri(galeriTerpilih.kategori)"
              />
              <span v-if="galeriTerpilih.tanggal">{{ formatTanggal(galeriTerpilih.tanggal) }}</span>
            </div>
            <p
              v-if="galeriTerpilih.deskripsi"
              class="text-sm leading-relaxed text-muted"
            >
              {{ galeriTerpilih.deskripsi }}
            </p>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
