<script setup lang="ts">
const { pengaturan } = usePengaturan()
const { data: perangkat } = await useFetch('/api/perangkat')

const namaDesa = computed(() => pengaturan.value.nama_desa || 'Desa')

const misi = computed(() =>
  (pengaturan.value.misi || '')
    .split('|')
    .map(item => item.trim())
    .filter(Boolean)
)

const demografi = computed(() => [
  { ikon: 'i-lucide-users', label: 'Jumlah Penduduk', nilai: formatAngka(pengaturan.value.jumlah_penduduk) + ' jiwa', keterangan: 'Total seluruh warga', warna: 'primary' as const },
  { ikon: 'i-lucide-user', label: 'Laki-laki', nilai: formatAngka(pengaturan.value.jumlah_laki_laki) + ' jiwa', warna: 'info' as const },
  { ikon: 'i-lucide-user', label: 'Perempuan', nilai: formatAngka(pengaturan.value.jumlah_perempuan) + ' jiwa', warna: 'success' as const },
  { ikon: 'i-lucide-house', label: 'Kepala Keluarga', nilai: formatAngka(pengaturan.value.jumlah_kk) + ' KK', warna: 'warning' as const },
  { ikon: 'i-lucide-map', label: 'Luas Wilayah', nilai: formatAngka(pengaturan.value.luas_wilayah) + ' Ha', warna: 'primary' as const },
  { ikon: 'i-lucide-milestone', label: 'Jumlah Dusun', nilai: formatAngka(pengaturan.value.jumlah_dusun) + ' dusun', warna: 'neutral' as const }
])

const petaUrl = computed(() => {
  const lat = pengaturan.value.latitude || '-5.5234'
  const lng = pengaturan.value.longitude || '122.4871'
  return `https://www.google.com/maps?q=${lat},${lng}&hl=id&z=14&output=embed`
})

useSeoMeta({
  title: `Profil Desa - ${namaDesa.value}`,
  description: `Profil, visi misi, demografi, dan struktur pemerintahan ${namaDesa.value}.`
})
</script>

<template>
  <div>
    <PageTitle
      judul="Profil Desa"
      :deskripsi="`Mengenal lebih dekat pemerintahan, potensi, dan masyarakat ${namaDesa}.`"
      :breadcrumb="[{ label: 'Beranda', to: '/' }, { label: 'Profil Desa' }]"
    />

    <!-- Tentang desa -->
    <section class="py-16">
      <UContainer>
        <div class="grid gap-12 lg:grid-cols-3">
          <div class="lg:col-span-2">
            <h2 class="text-2xl font-bold text-highlighted">
              Tentang {{ namaDesa }}
            </h2>
            <div class="mt-5 space-y-4 text-base leading-relaxed text-muted">
              <p>{{ pengaturan.sambutan }}</p>
              <p>
                {{ namaDesa }} merupakan salah satu desa di {{ pengaturan.kecamatan }},
                {{ pengaturan.kabupaten }}, {{ pengaturan.provinsi }}.
                Desa ini terdiri dari {{ pengaturan.jumlah_dusun || '4' }} dusun dengan luas wilayah
                sekitar {{ formatAngka(pengaturan.luas_wilayah) }} hektare.
              </p>
            </div>

            <div class="mt-8 grid gap-5 sm:grid-cols-2">
              <div class="rounded-xl border border-default bg-primary/5 p-6">
                <div class="flex items-center gap-2 text-primary">
                  <UIcon
                    name="i-lucide-target"
                    class="size-5"
                  />
                  <h3 class="font-semibold">
                    Visi
                  </h3>
                </div>
                <p class="mt-3 text-sm leading-relaxed text-muted">
                  {{ pengaturan.visi || 'Belum diisi.' }}
                </p>
              </div>

              <div class="rounded-xl border border-default p-6">
                <div class="flex items-center gap-2 text-primary">
                  <UIcon
                    name="i-lucide-list-checks"
                    class="size-5"
                  />
                  <h3 class="font-semibold">
                    Misi
                  </h3>
                </div>
                <ul class="mt-3 space-y-2">
                  <li
                    v-for="(item, index) in misi"
                    :key="index"
                    class="flex gap-2 text-sm leading-relaxed text-muted"
                  >
                    <UIcon
                      name="i-lucide-check"
                      class="mt-0.5 size-4 shrink-0 text-primary"
                    />
                    <span>{{ item }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <aside class="space-y-4">
            <div class="rounded-xl border border-default bg-muted p-6">
              <h3 class="font-semibold text-highlighted">
                Informasi Desa
              </h3>
              <dl class="mt-4 space-y-3 text-sm">
                <div class="flex justify-between gap-3">
                  <dt class="text-muted">
                    Kecamatan
                  </dt>
                  <dd class="text-right font-medium text-highlighted">
                    {{ pengaturan.kecamatan || '-' }}
                  </dd>
                </div>
                <div class="flex justify-between gap-3">
                  <dt class="text-muted">
                    Kabupaten
                  </dt>
                  <dd class="text-right font-medium text-highlighted">
                    {{ pengaturan.kabupaten || '-' }}
                  </dd>
                </div>
                <div class="flex justify-between gap-3">
                  <dt class="text-muted">
                    Provinsi
                  </dt>
                  <dd class="text-right font-medium text-highlighted">
                    {{ pengaturan.provinsi || '-' }}
                  </dd>
                </div>
                <div class="flex justify-between gap-3">
                  <dt class="text-muted">
                    Kode Pos
                  </dt>
                  <dd class="text-right font-medium text-highlighted">
                    {{ pengaturan.kode_pos || '-' }}
                  </dd>
                </div>
                <div class="flex justify-between gap-3">
                  <dt class="text-muted">
                    Jam Pelayanan
                  </dt>
                  <dd class="text-right font-medium text-highlighted">
                    {{ pengaturan.jam_pelayanan || '-' }}
                  </dd>
                </div>
              </dl>
            </div>

            <div class="rounded-xl border border-default p-6">
              <h3 class="font-semibold text-highlighted">
                Kepala Desa
              </h3>
              <div class="mt-4 flex items-center gap-3">
                <UAvatar
                  :alt="pengaturan.kepala_desa || 'Kepala Desa'"
                  size="lg"
                  icon="i-lucide-user"
                />
                <div>
                  <p class="font-medium text-highlighted">
                    {{ pengaturan.kepala_desa || '-' }}
                  </p>
                  <p class="text-xs text-muted">
                    NIP. {{ pengaturan.nip_kepala_desa || '-' }}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </UContainer>
    </section>

    <!-- Demografi -->
    <section class="border-y border-default bg-muted py-16">
      <UContainer>
        <SectionTitle
          eyebrow="Data Statistik"
          judul="Demografi & Wilayah"
          deskripsi="Data kependudukan dan wilayah desa."
          center
        />
        <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            v-for="item in demografi"
            :key="item.label"
            :ikon="item.ikon"
            :label="item.label"
            :nilai="item.nilai"
            :keterangan="item.keterangan"
            :warna="item.warna"
          />
        </div>
      </UContainer>
    </section>

    <!-- Pemerintah desa -->
    <section class="py-16">
      <UContainer>
        <SectionTitle
          eyebrow="Aparatur"
          judul="Pemerintah Desa"
          deskripsi="Struktur organisasi dan aparatur Pemerintah Desa."
          center
        />
        <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="orang in (perangkat || [])"
            :key="orang.id"
            class="flex flex-col items-center rounded-xl border border-default bg-default p-6 text-center transition hover:shadow-md"
          >
            <UAvatar
              :src="orang.foto || undefined"
              :alt="orang.nama"
              size="xl"
              icon="i-lucide-user"
            />
            <p class="mt-4 font-semibold text-highlighted">
              {{ orang.nama }}
            </p>
            <p class="mt-1 text-sm font-medium text-primary">
              {{ orang.jabatan }}
            </p>
            <p
              v-if="orang.nip"
              class="mt-1 text-xs text-dimmed"
            >
              NIP. {{ orang.nip }}
            </p>
            <p
              v-if="orang.telepon"
              class="mt-3 flex items-center gap-1.5 text-xs text-muted"
            >
              <UIcon
                name="i-lucide-phone"
                class="size-3.5"
              />
              {{ orang.telepon }}
            </p>
          </div>
        </div>
        <div
          v-if="!perangkat?.length"
          class="mt-10"
        >
          <UAlert
            color="neutral"
            variant="soft"
            icon="i-lucide-info"
            title="Data perangkat desa belum tersedia"
          />
        </div>
      </UContainer>
    </section>

    <!-- Peta lokasi -->
    <section class="border-t border-default py-16">
      <UContainer>
        <SectionTitle
          eyebrow="Lokasi"
          judul="Peta Wilayah Desa"
          deskripsi="Lokasi kantor dan wilayah administratif desa."
        />
        <div class="mt-8 overflow-hidden rounded-xl border border-default">
          <iframe
            :src="petaUrl"
            title="Peta lokasi desa"
            class="h-[420px] w-full"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
          />
        </div>
      </UContainer>
    </section>
  </div>
</template>
