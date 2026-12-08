<script setup lang="ts">
import { pesanError } from '#shared/utils/error'

const { pengaturan } = usePengaturan()
const toast = useToast()

const form = reactive({
  nama: '',
  kontak: '',
  subjek: '',
  pesan: ''
})

const mengirim = ref(false)

const informasiKontak = computed(() => [
  { ikon: 'i-lucide-map-pin', label: 'Alamat Kantor', nilai: pengaturan.value.alamat },
  { ikon: 'i-lucide-phone', label: 'Telepon', nilai: pengaturan.value.telepon },
  { ikon: 'i-lucide-mail', label: 'Email', nilai: pengaturan.value.email },
  { ikon: 'i-lucide-clock', label: 'Jam Pelayanan', nilai: pengaturan.value.jam_pelayanan }
].filter(r => r.nilai))

const petaUrl = computed(() => {
  const lat = pengaturan.value.latitude || '-5.5234'
  const lng = pengaturan.value.longitude || '122.4871'
  return `https://www.google.com/maps?q=${lat},${lng}&hl=id&z=14&output=embed`
})

async function kirim() {
  if (!form.nama.trim() || !form.subjek.trim() || !form.pesan.trim()) {
    toast.add({
      title: 'Data belum lengkap',
      description: 'Nama, subjek, dan pesan wajib diisi.',
      color: 'error',
      icon: 'i-lucide-circle-alert'
    })
    return
  }

  mengirim.value = true
  try {
    const hasil = await $fetch<{ pesan: string }>('/api/pengaduan', {
      method: 'POST',
      body: { ...form }
    })
    toast.add({
      title: 'Pengaduan terkirim',
      description: hasil.pesan,
      color: 'success',
      icon: 'i-lucide-circle-check'
    })
    form.nama = ''
    form.kontak = ''
    form.subjek = ''
    form.pesan = ''
  } catch (error) {
    toast.add({
      title: 'Gagal mengirim',
      description: pesanError(error, 'Terjadi kesalahan, silakan coba lagi.'),
      color: 'error',
      icon: 'i-lucide-circle-alert'
    })
  } finally {
    mengirim.value = false
  }
}

useSeoMeta({
  title: 'Kontak & Pengaduan - Sistem Informasi Desa',
  description: 'Hubungi Pemerintah Desa dan sampaikan aspirasi atau pengaduan Anda.'
})
</script>

<template>
  <div>
    <PageTitle
      judul="Kontak & Pengaduan"
      deskripsi="Hubungi Pemerintah Desa dan sampaikan aspirasi, saran, maupun pengaduan Anda."
      :breadcrumb="[{ label: 'Beranda', to: '/' }, { label: 'Kontak' }]"
    />

    <section class="py-12">
      <UContainer>
        <div class="grid gap-10 lg:grid-cols-3">
          <!-- Formulir pengaduan -->
          <div class="lg:col-span-2">
            <h2 class="text-xl font-bold text-highlighted">
              Kirim Pengaduan / Aspirasi
            </h2>
            <p class="mt-2 text-sm text-muted">
              Lengkapi formulir di bawah ini. Pengaduan Anda akan ditindaklanjuti oleh Pemerintah Desa.
            </p>

            <form
              class="mt-6 space-y-5"
              @submit.prevent="kirim"
            >
              <div class="grid gap-5 sm:grid-cols-2">
                <UFormField
                  label="Nama Lengkap"
                  required
                >
                  <UInput
                    v-model="form.nama"
                    placeholder="Nama Anda"
                    class="w-full"
                  />
                </UFormField>
                <UFormField
                  label="Kontak"
                  help="Nomor HP atau email (opsional)"
                >
                  <UInput
                    v-model="form.kontak"
                    placeholder="08xx atau email"
                    class="w-full"
                  />
                </UFormField>
              </div>

              <UFormField
                label="Subjek"
                required
              >
                <UInput
                  v-model="form.subjek"
                  placeholder="Contoh: Perbaikan jalan dusun"
                  class="w-full"
                />
              </UFormField>

              <UFormField
                label="Pesan"
                required
              >
                <UTextarea
                  v-model="form.pesan"
                  :rows="6"
                  placeholder="Tuliskan pengaduan atau aspirasi Anda..."
                  class="w-full"
                />
              </UFormField>

              <UButton
                type="submit"
                color="primary"
                icon="i-lucide-send"
                :loading="mengirim"
              >
                Kirim Pengaduan
              </UButton>
            </form>
          </div>

          <!-- Informasi kontak -->
          <aside class="space-y-6">
            <div class="rounded-xl border border-default p-6">
              <h2 class="font-semibold text-highlighted">
                Informasi Kontak
              </h2>
              <dl class="mt-4 space-y-4">
                <div
                  v-for="info in informasiKontak"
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

            <div class="overflow-hidden rounded-xl border border-default">
              <iframe
                :src="petaUrl"
                title="Peta lokasi kantor desa"
                class="h-64 w-full"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
              />
            </div>
          </aside>
        </div>
      </UContainer>
    </section>
  </div>
</template>
