<script setup lang="ts">
const { pengaturan } = usePengaturan()

const namaDesa = computed(() => pengaturan.value.nama_desa || 'Sistem Informasi Desa')
const tahun = new Date().getFullYear()

const tautan = [
  { label: 'Profil Desa', to: '/profil' },
  { label: 'Kegiatan Pembangunan', to: '/kegiatan' },
  { label: 'Berita & Pengumuman', to: '/berita' },
  { label: 'Pengumuman', to: '/pengumuman' },
  { label: 'BUMDes', to: '/bumdes' },
  { label: 'Informasi Publik', to: '/informasi' },
  { label: 'Pengaduan & Kontak', to: '/kontak' }
]
</script>

<template>
  <footer class="border-t border-default bg-muted">
    <UContainer class="py-12">
      <div class="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div class="lg:col-span-2">
          <AppLogo />
          <p class="mt-4 max-w-md text-sm leading-relaxed text-muted">
            Portal resmi {{ namaDesa }}. Media informasi, transparansi pembangunan,
            dan pelayanan publik bagi seluruh masyarakat desa.
          </p>
          <dl class="mt-5 space-y-2 text-sm">
            <div class="flex items-start gap-2.5">
              <UIcon
                name="i-lucide-map-pin"
                class="mt-0.5 size-4 shrink-0 text-primary"
              />
              <dd class="text-muted">
                {{ pengaturan.alamat || '-' }}
              </dd>
            </div>
            <div class="flex items-start gap-2.5">
              <UIcon
                name="i-lucide-phone"
                class="mt-0.5 size-4 shrink-0 text-primary"
              />
              <dd class="text-muted">
                {{ pengaturan.telepon || '-' }}
              </dd>
            </div>
            <div class="flex items-start gap-2.5">
              <UIcon
                name="i-lucide-mail"
                class="mt-0.5 size-4 shrink-0 text-primary"
              />
              <dd class="text-muted">
                {{ pengaturan.email || '-' }}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <h3 class="text-sm font-semibold text-highlighted">
            Tautan Cepat
          </h3>
          <ul class="mt-4 space-y-2.5">
            <li
              v-for="item in tautan"
              :key="item.to"
            >
              <NuxtLink
                :to="item.to"
                class="text-sm text-muted transition-colors hover:text-primary"
              >
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="text-sm font-semibold text-highlighted">
            Pelayanan
          </h3>
          <p class="mt-4 flex items-center gap-2 text-sm text-muted">
            <UIcon
              name="i-lucide-clock"
              class="size-4 text-primary"
            />
            {{ pengaturan.jam_pelayanan || 'Senin - Jumat, 08.00 - 15.00 WITA' }}
          </p>
          <p class="mt-3 text-sm text-muted">
            {{ pengaturan.kecamatan || '' }}
          </p>
          <p class="text-sm text-muted">
            {{ pengaturan.kabupaten || '' }} - {{ pengaturan.provinsi || '' }}
          </p>
        </div>
      </div>
    </UContainer>

    <div class="border-t border-default">
      <UContainer class="flex flex-col items-center justify-between gap-2 py-5 text-sm text-muted sm:flex-row">
        <p>&copy; {{ tahun }} Pemerintah {{ namaDesa }}. Seluruh hak cipta dilindungi.</p>
        <p>Dikelola secara digital oleh Pemerintah Desa.</p>
      </UContainer>
    </div>
  </footer>
</template>
