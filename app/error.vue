<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const kode = computed(() => Number(props.error?.statusCode) || 500)
const judul = computed(() => (kode.value === 404 ? 'Halaman Tidak Ditemukan' : 'Terjadi Kesalahan'))
const deskripsi = computed(() => (kode.value === 404
  ? 'Halaman yang Anda cari tidak tersedia atau telah dipindahkan.'
  : 'Maaf, terjadi kesalahan saat memuat halaman. Silakan coba beberapa saat lagi.'))

useHead({ title: `${kode.value} - ${judul.value}` })

function kembaliKeBeranda() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-default px-4 py-16 text-center">
    <img
      src="/img/logo.png"
      alt="Lambang Kabupaten Buton Selatan"
      class="h-20 w-auto"
      width="80"
      height="80"
    >

    <p class="mt-8 text-5xl font-bold text-primary">
      {{ kode }}
    </p>
    <h1 class="mt-3 text-2xl font-bold tracking-tight text-highlighted">
      {{ judul }}
    </h1>
    <p class="mt-3 max-w-md text-base text-muted">
      {{ deskripsi }}
    </p>

    <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
      <UButton
        icon="i-lucide-house"
        label="Kembali ke Beranda"
        @click="kembaliKeBeranda"
      />
      <UButton
        to="/kontak"
        color="neutral"
        variant="outline"
        icon="i-lucide-message-circle"
        label="Hubungi Desa"
      />
    </div>
  </div>
</template>
