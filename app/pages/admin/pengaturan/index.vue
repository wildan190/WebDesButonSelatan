<script setup lang="ts">
import { pesanError } from '#shared/utils/error'

definePageMeta({ layout: 'admin' })

useSeoMeta({ title: 'Pengaturan Desa', robots: 'noindex, nofollow' })

const toast = useToast()
const { refresh: muatUlangPengaturan } = usePengaturan()

const { data, pending } = await useFetch('/api/pengaturan')

const form = reactive<Record<string, string>>({ ...(data.value ?? {}) })

interface FieldPengaturan {
  kunci: string
  label: string
  tipe?: 'text' | 'textarea' | 'number' | 'email' | 'tel'
  placeholder?: string
  help?: string
  baris?: number
}

const bagian: { judul: string, ikon: string, fields: FieldPengaturan[] }[] = [
  {
    judul: 'Identitas Desa',
    ikon: 'i-lucide-building-2',
    fields: [
      { kunci: 'nama_desa', label: 'Nama Desa', placeholder: 'Contoh: Desa Banabungi' },
      { kunci: 'kecamatan', label: 'Kecamatan', placeholder: 'Contoh: Kecamatan Kadatua' },
      { kunci: 'kabupaten', label: 'Kabupaten', placeholder: 'Contoh: Kabupaten Buton Selatan' },
      { kunci: 'provinsi', label: 'Provinsi', placeholder: 'Contoh: Sulawesi Tenggara' },
      { kunci: 'kode_pos', label: 'Kode Pos', placeholder: 'Contoh: 93781' },
      { kunci: 'alamat', label: 'Alamat Kantor', placeholder: 'Alamat lengkap kantor desa', tipe: 'textarea', baris: 2 },
      { kunci: 'telepon', label: 'Telepon', placeholder: '(0402) 123456', tipe: 'tel' },
      { kunci: 'email', label: 'Email', placeholder: 'pemdes@desa.id', tipe: 'email' }
    ]
  },
  {
    judul: 'Pejabat Desa',
    ikon: 'i-lucide-user-cog',
    fields: [
      { kunci: 'kepala_desa', label: 'Nama Kepala Desa', placeholder: 'Nama lengkap dan gelar' },
      { kunci: 'nip_kepala_desa', label: 'NIP Kepala Desa', placeholder: 'Nomor induk pegawai' },
      { kunci: 'sambutan', label: 'Sambutan Kepala Desa', tipe: 'textarea', baris: 4 },
      { kunci: 'jam_pelayanan', label: 'Jam Pelayanan', placeholder: 'Senin - Jumat, 08.00 - 15.00 WITA' }
    ]
  },
  {
    judul: 'Data Demografi',
    ikon: 'i-lucide-users',
    fields: [
      { kunci: 'jumlah_penduduk', label: 'Jumlah Penduduk', placeholder: 'Contoh: 2.480' },
      { kunci: 'jumlah_kk', label: 'Jumlah Kepala Keluarga', placeholder: 'Contoh: 612' },
      { kunci: 'jumlah_laki_laki', label: 'Jumlah Laki-laki', placeholder: 'Contoh: 1.246' },
      { kunci: 'jumlah_perempuan', label: 'Jumlah Perempuan', placeholder: 'Contoh: 1.234' },
      { kunci: 'luas_wilayah', label: 'Luas Wilayah (Ha)', placeholder: 'Contoh: 1.284' },
      { kunci: 'jumlah_dusun', label: 'Jumlah Dusun', placeholder: 'Contoh: 4' }
    ]
  },
  {
    judul: 'Visi & Misi',
    ikon: 'i-lucide-target',
    fields: [
      { kunci: 'visi', label: 'Visi Desa', tipe: 'textarea', baris: 3 },
      {
        kunci: 'misi',
        label: 'Misi Desa',
        tipe: 'textarea',
        baris: 6,
        help: 'Pisahkan setiap poin misi dengan tanda garis tegak (|). Contoh: Misi pertama|Misi kedua'
      }
    ]
  },
  {
    judul: 'Lokasi Peta',
    ikon: 'i-lucide-map-pin',
    fields: [
      { kunci: 'latitude', label: 'Latitude', placeholder: 'Contoh: -5.5234' },
      { kunci: 'longitude', label: 'Longitude', placeholder: 'Contoh: 122.4871' }
    ]
  }
]

const menyimpan = ref(false)

async function simpan() {
  menyimpan.value = true
  try {
    await $fetch('/api/admin/pengaturan', { method: 'PUT', body: { ...form } })
    await muatUlangPengaturan()
    toast.add({ title: 'Pengaturan desa berhasil disimpan.', color: 'success' })
  } catch (error) {
    toast.add({
      title: 'Gagal menyimpan pengaturan',
      description: pesanError(error),
      color: 'error'
    })
  } finally {
    menyimpan.value = false
  }
}
</script>

<template>
  <div>
    <AdminHeader
      judul="Pengaturan Desa"
      deskripsi="Atur profil, kontak, demografi, dan visi misi desa."
    >
      <template #actions>
        <UButton
          icon="i-lucide-save"
          label="Simpan Pengaturan"
          :loading="menyimpan"
          @click="simpan"
        />
      </template>
    </AdminHeader>

    <div
      v-if="pending"
      class="space-y-4"
    >
      <USkeleton
        v-for="n in 3"
        :key="n"
        class="h-48 rounded-xl"
      />
    </div>

    <UForm
      v-else
      :state="form"
      class="space-y-6"
      @submit="simpan"
    >
      <UCard
        v-for="blok in bagian"
        :key="blok.judul"
      >
        <template #header>
          <div class="flex items-center gap-3">
            <span class="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UIcon
                :name="blok.ikon"
                class="size-4"
              />
            </span>
            <h2 class="font-semibold text-highlighted">
              {{ blok.judul }}
            </h2>
          </div>
        </template>

        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField
            v-for="field in blok.fields"
            :key="field.kunci"
            :label="field.label"
            :name="field.kunci"
            :help="field.help"
            :class="field.tipe === 'textarea' && 'sm:col-span-2'"
          >
            <UTextarea
              v-if="field.tipe === 'textarea'"
              v-model="form[field.kunci]"
              :rows="field.baris || 3"
              :placeholder="field.placeholder"
              class="w-full"
            />
            <UInput
              v-else
              v-model="form[field.kunci]"
              :type="field.tipe || 'text'"
              :placeholder="field.placeholder"
              class="w-full"
            />
          </UFormField>
        </div>
      </UCard>

      <div class="flex justify-end">
        <UButton
          type="submit"
          icon="i-lucide-save"
          label="Simpan Pengaturan"
          :loading="menyimpan"
        />
      </div>
    </UForm>
  </div>
</template>
