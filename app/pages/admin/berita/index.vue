<script setup lang="ts">
import type { BeritaItem } from '#shared/utils/tipe'
import { pesanError } from '#shared/utils/error'

definePageMeta({ layout: 'admin' })

useSeoMeta({ title: 'Kelola Berita & Pengumuman', robots: 'noindex, nofollow' })

const toast = useToast()

const KATEGORI_BERITA = [
  { label: 'Umum', value: 'umum' },
  { label: 'Pemerintahan', value: 'pemerintahan' },
  { label: 'Pembangunan', value: 'pembangunan' },
  { label: 'Ekonomi', value: 'ekonomi' },
  { label: 'Pengumuman', value: 'pengumuman' },
  { label: 'Kegiatan', value: 'kegiatan' },
  { label: 'Kesehatan', value: 'kesehatan' },
  { label: 'Pendidikan', value: 'pendidikan' },
  { label: 'Sosial', value: 'sosial' }
]

const q = ref('')
const kategori = ref('semua')

const opsiFilterKategori = computed(() => [
  { label: 'Semua Kategori', value: 'semua' },
  ...KATEGORI_BERITA.map(k => ({ label: k.label, value: k.value }))
])

const { data, pending, refresh } = await useFetch('/api/admin/berita', {
  query: computed(() => ({
    q: q.value || undefined,
    kategori: kategori.value,
    limit: 100
  }))
})

const daftar = computed(() => data.value?.data ?? [])

// --- Formulir -------------------------------------------------------------
const formTerbuka = ref(false)
const menyimpan = ref(false)
const unggahMemuat = ref(false)
const berkasRef = ref<HTMLInputElement | null>(null)

function formKosong() {
  return {
    id: null as number | null,
    judul: '',
    kategori: 'umum',
    ringkasan: '',
    isi: '',
    penulis: 'Admin Desa',
    gambar: '',
    tanggal: new Date().toISOString().slice(0, 10),
    published: true
  }
}

const form = reactive(formKosong())
const judulForm = computed(() => (form.id ? 'Ubah Berita' : 'Tambah Berita'))

function bukaTambah() {
  Object.assign(form, formKosong())
  formTerbuka.value = true
}

function bukaUbah(item: BeritaItem) {
  Object.assign(form, {
    id: item.id,
    judul: item.judul || '',
    kategori: item.kategori || 'umum',
    ringkasan: item.ringkasan || '',
    isi: item.isi || '',
    penulis: item.penulis || '',
    gambar: item.gambar || '',
    tanggal: item.tanggal ? String(item.tanggal).slice(0, 10) : new Date().toISOString().slice(0, 10),
    published: Number(item.published) === 1
  })
  formTerbuka.value = true
}

async function simpan() {
  if (!form.judul.trim()) {
    toast.add({ title: 'Judul berita wajib diisi.', color: 'error' })
    return
  }

  menyimpan.value = true
  try {
    if (form.id) {
      await $fetch(`/api/admin/berita/${form.id}`, { method: 'PUT', body: { ...form } })
      toast.add({ title: 'Berita berhasil diperbarui.', color: 'success' })
    } else {
      await $fetch('/api/admin/berita', { method: 'POST', body: { ...form } })
      toast.add({ title: 'Berita berhasil ditambahkan.', color: 'success' })
    }
    formTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menyimpan berita',
      description: pesanError(error),
      color: 'error'
    })
  } finally {
    menyimpan.value = false
  }
}

// --- Hapus ----------------------------------------------------------------
const hapusTerbuka = ref(false)
const menghapus = ref(false)
const itemHapus = ref<BeritaItem | null>(null)

function konfirmasiHapus(item: BeritaItem) {
  itemHapus.value = item
  hapusTerbuka.value = true
}

async function hapus() {
  if (!itemHapus.value) return
  menghapus.value = true
  try {
    await $fetch(`/api/admin/berita/${itemHapus.value.id}`, { method: 'DELETE' })
    toast.add({ title: 'Berita berhasil dihapus.', color: 'success' })
    hapusTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menghapus berita',
      description: pesanError(error),
      color: 'error'
    })
  } finally {
    menghapus.value = false
  }
}

// --- Unggah gambar --------------------------------------------------------
function pilihBerkas() {
  berkasRef.value?.click()
}

async function unggahGambar(event: Event) {
  const input = event.target as HTMLInputElement
  const berkas = input.files?.[0]
  if (!berkas) return

  unggahMemuat.value = true
  try {
    const dataBerkas = new FormData()
    dataBerkas.append('file', berkas)
    const hasil = await $fetch<{ url: string }>('/api/admin/upload', { method: 'POST', body: dataBerkas })
    form.gambar = hasil.url
    toast.add({ title: 'Gambar berhasil diunggah.', color: 'success' })
  } catch (error) {
    toast.add({
      title: 'Gagal mengunggah gambar',
      description: pesanError(error),
      color: 'error'
    })
  } finally {
    unggahMemuat.value = false
    input.value = ''
  }
}
</script>

<template>
  <div>
    <AdminHeader
      judul="Berita & Pengumuman"
      deskripsi="Kelola berita, pengumuman, dan informasi kegiatan desa."
    >
      <template #actions>
        <UButton
          icon="i-lucide-plus"
          label="Tambah Berita"
          @click="bukaTambah"
        />
      </template>
    </AdminHeader>

    <!-- Filter -->
    <UCard
      class="mb-6"
      :ui="{ body: 'p-4' }"
    >
      <div class="grid gap-3 sm:grid-cols-2">
        <UFormField label="Cari">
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
            :items="opsiFilterKategori"
            class="w-full"
          />
        </UFormField>
      </div>
    </UCard>

    <!-- Tabel -->
    <div
      v-if="pending"
      class="space-y-2 rounded-xl border border-default bg-default p-4"
    >
      <USkeleton
        v-for="n in 6"
        :key="n"
        class="h-12 w-full"
      />
    </div>

    <div
      v-else
      class="overflow-hidden rounded-xl border border-default bg-default"
    >
      <div class="overflow-x-auto">
        <table class="w-full min-w-[760px] text-left text-sm">
          <thead class="border-b border-default bg-muted text-xs uppercase tracking-wide text-muted">
            <tr>
              <th class="w-12 px-4 py-3 font-semibold">
                No
              </th>
              <th class="px-4 py-3 font-semibold">
                Judul
              </th>
              <th class="px-4 py-3 font-semibold">
                Kategori
              </th>
              <th class="px-4 py-3 font-semibold">
                Tanggal
              </th>
              <th class="px-4 py-3 font-semibold">
                Dilihat
              </th>
              <th class="px-4 py-3 text-right font-semibold">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            <tr
              v-for="(item, index) in daftar"
              :key="item.id"
              class="align-top"
            >
              <td class="w-12 px-4 py-3 text-muted">
                {{ index + 1 }}
              </td>
              <td class="px-4 py-3">
                <p class="font-medium text-highlighted">
                  {{ item.judul }}
                </p>
                <p class="mt-0.5 text-xs text-muted">
                  {{ item.penulis || '-' }}
                </p>
                <UBadge
                  v-if="!Number(item.published)"
                  color="warning"
                  variant="soft"
                  size="sm"
                  label="Draf"
                  class="mt-1"
                />
              </td>
              <td class="px-4 py-3">
                <UBadge
                  color="neutral"
                  variant="soft"
                  size="sm"
                  :label="item.kategori"
                  class="capitalize"
                />
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-muted">
                {{ formatTanggal(item.tanggal) }}
              </td>
              <td class="px-4 py-3 text-muted">
                {{ Number(item.views) }}
              </td>
              <td class="px-4 py-3">
                <div class="flex justify-end gap-1">
                  <UButton
                    icon="i-lucide-pencil"
                    color="neutral"
                    variant="ghost"
                    size="sm"
                    aria-label="Ubah"
                    @click="bukaUbah(item)"
                  />
                  <UButton
                    icon="i-lucide-trash-2"
                    color="error"
                    variant="ghost"
                    size="sm"
                    aria-label="Hapus"
                    @click="konfirmasiHapus(item)"
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="!daftar.length"
        class="px-4 py-12 text-center"
      >
        <UIcon
          name="i-lucide-inbox"
          class="mx-auto size-10 text-dimmed"
        />
        <p class="mt-3 text-sm text-muted">
          Belum ada berita. Klik "Tambah Berita" untuk memulai.
        </p>
      </div>
    </div>

    <!-- Modal formulir -->
    <UModal
      v-model:open="formTerbuka"
      :title="judulForm"
      scrollable
      :ui="{ content: 'max-w-3xl' }"
    >
      <template #body>
        <UForm
          id="form-berita"
          :state="form"
          class="space-y-5"
          @submit="simpan"
        >
          <UFormField
            label="Judul Berita"
            name="judul"
            required
          >
            <UInput
              v-model="form.judul"
              placeholder="Judul berita atau pengumuman"
              class="w-full"
            />
          </UFormField>

          <div class="grid gap-4 sm:grid-cols-3">
            <UFormField
              label="Kategori"
              name="kategori"
            >
              <USelect
                v-model="form.kategori"
                :items="KATEGORI_BERITA"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Penulis"
              name="penulis"
            >
              <UInput
                v-model="form.penulis"
                placeholder="Nama penulis"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Tanggal"
              name="tanggal"
            >
              <UInput
                v-model="form.tanggal"
                type="date"
                class="w-full"
              />
            </UFormField>
          </div>

          <UFormField
            label="Ringkasan"
            name="ringkasan"
            help="Ringkasan singkat yang tampil pada daftar berita."
          >
            <UTextarea
              v-model="form.ringkasan"
              :rows="2"
              placeholder="Ringkasan singkat berita..."
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Isi Berita"
            name="isi"
          >
            <UTextarea
              v-model="form.isi"
              :rows="10"
              placeholder="Tulis isi berita lengkap di sini..."
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Gambar"
            name="gambar"
            help="Format PNG, JPG, WEBP, atau GIF. Maksimal 5MB."
          >
            <div class="flex items-center gap-2">
              <UInput
                v-model="form.gambar"
                placeholder="/uploads/gambar.jpg"
                class="flex-1"
              />
              <UButton
                color="neutral"
                variant="outline"
                icon="i-lucide-upload"
                :loading="unggahMemuat"
                label="Unggah"
                @click="pilihBerkas"
              />
            </div>
            <input
              ref="berkasRef"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              class="hidden"
              @change="unggahGambar"
            >
          </UFormField>

          <div
            v-if="form.gambar"
            class="overflow-hidden rounded-lg border border-default"
          >
            <img
              :src="form.gambar"
              alt="Pratinjau gambar berita"
              class="max-h-56 w-full object-cover"
            >
          </div>

          <USwitch
            v-model="form.published"
            label="Terbitkan di situs publik"
          />
        </UForm>
      </template>

      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton
            label="Batal"
            color="neutral"
            variant="ghost"
            @click="formTerbuka = false"
          />
          <UButton
            type="submit"
            form="form-berita"
            label="Simpan"
            :loading="menyimpan"
          />
        </div>
      </template>
    </UModal>

    <!-- Konfirmasi hapus -->
    <ConfirmDialog
      v-model:open="hapusTerbuka"
      judul="Hapus Berita"
      :deskripsi="`Yakin ingin menghapus berita &quot;${itemHapus?.judul ?? ''}&quot;? Tindakan ini tidak dapat dibatalkan.`"
      :loading="menghapus"
      @confirm="hapus"
    />
  </div>
</template>
