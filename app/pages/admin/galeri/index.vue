<script setup lang="ts">
import type { GaleriItem } from '#shared/utils/tipe'
import { pesanError } from '#shared/utils/error'

definePageMeta({ layout: 'admin' })

useSeoMeta({ title: 'Kelola Galeri', robots: 'noindex, nofollow' })

const toast = useToast()

const q = ref('')
const kategori = ref('semua')

const { data, pending, refresh } = await useFetch('/api/admin/galeri', {
  query: computed(() => ({
    q: q.value || undefined,
    kategori: kategori.value,
    limit: 100
  }))
})

const daftar = computed<GaleriItem[]>(() => data.value?.data ?? [])

const opsiKategori = [
  { label: 'Semua Kategori', value: 'semua' },
  ...KATEGORI_GALERI.map(k => ({ label: k.label, value: k.value }))
]

const opsiKategoriForm = KATEGORI_GALERI.map(k => ({ label: k.label, value: k.value as string }))

// --- Formulir -------------------------------------------------------------
const formTerbuka = ref(false)
const menyimpan = ref(false)
const unggahMemuat = ref(false)
const berkasRef = ref<HTMLInputElement | null>(null)

function formKosong() {
  return {
    id: null as number | null,
    judul: '',
    kategori: KATEGORI_GALERI[0].value as string,
    deskripsi: '',
    gambar: '',
    tanggal: new Date().toISOString().slice(0, 10),
    published: true
  }
}

const form = reactive(formKosong())
const judulForm = computed(() => (form.id ? 'Ubah Foto Galeri' : 'Tambah Foto Galeri'))

function bukaTambah() {
  Object.assign(form, formKosong())
  formTerbuka.value = true
}

function bukaUbah(item: GaleriItem) {
  Object.assign(form, {
    id: item.id,
    judul: item.judul || '',
    kategori: item.kategori || KATEGORI_GALERI[0].value,
    deskripsi: item.deskripsi || '',
    gambar: item.gambar || '',
    tanggal: item.tanggal ? String(item.tanggal).slice(0, 10) : new Date().toISOString().slice(0, 10),
    published: Number(item.published) === 1
  })
  formTerbuka.value = true
}

async function simpan() {
  if (!form.judul.trim()) {
    toast.add({ title: 'Judul foto wajib diisi.', color: 'error' })
    return
  }
  if (!form.gambar.trim()) {
    toast.add({ title: 'Gambar wajib diunggah.', color: 'error' })
    return
  }

  menyimpan.value = true
  try {
    if (form.id) {
      await $fetch(`/api/admin/galeri/${form.id}`, { method: 'PUT', body: { ...form } })
      toast.add({ title: 'Foto galeri berhasil diperbarui.', color: 'success' })
    } else {
      await $fetch('/api/admin/galeri', { method: 'POST', body: { ...form } })
      toast.add({ title: 'Foto galeri berhasil ditambahkan.', color: 'success' })
    }
    formTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menyimpan foto galeri',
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
const itemHapus = ref<GaleriItem | null>(null)

function konfirmasiHapus(item: GaleriItem) {
  itemHapus.value = item
  hapusTerbuka.value = true
}

async function hapus() {
  if (!itemHapus.value) return
  menghapus.value = true
  try {
    await $fetch(`/api/admin/galeri/${itemHapus.value.id}`, { method: 'DELETE' })
    toast.add({ title: 'Foto galeri berhasil dihapus.', color: 'success' })
    hapusTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menghapus foto galeri',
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
      judul="Galeri"
      deskripsi="Kelola dokumentasi foto kegiatan dan potret desa yang tampil pada halaman Galeri."
    >
      <template #actions>
        <UButton
          icon="i-lucide-plus"
          label="Tambah Foto"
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
            placeholder="Cari judul foto..."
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
    </UCard>

    <!-- Tabel -->
    <div
      v-if="pending"
      class="space-y-2 rounded-xl border border-default bg-default p-4"
    >
      <USkeleton
        v-for="n in 5"
        :key="n"
        class="h-12 w-full"
      />
    </div>

    <div
      v-else
      class="overflow-hidden rounded-xl border border-default bg-default"
    >
      <div class="overflow-x-auto">
        <table class="w-full min-w-[720px] text-left text-sm">
          <thead class="border-b border-default bg-muted text-xs uppercase tracking-wide text-muted">
            <tr>
              <th class="w-12 px-4 py-3 font-semibold">
                No
              </th>
              <th class="px-4 py-3 font-semibold">
                Foto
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
                <img
                  :src="item.gambar"
                  :alt="item.judul"
                  class="h-12 w-16 rounded-md border border-default object-cover"
                  loading="lazy"
                >
              </td>
              <td class="px-4 py-3">
                <p class="font-medium text-highlighted">
                  {{ item.judul }}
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
                  v-if="item.kategori"
                  color="neutral"
                  variant="soft"
                  size="sm"
                  :label="labelKategoriGaleri(item.kategori)"
                />
                <span
                  v-else
                  class="text-muted"
                >-</span>
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-muted">
                {{ item.tanggal ? formatTanggal(item.tanggal) : '-' }}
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
          name="i-lucide-image-off"
          class="mx-auto size-10 text-dimmed"
        />
        <p class="mt-3 text-sm text-muted">
          Belum ada foto galeri. Klik "Tambah Foto" untuk memulai.
        </p>
      </div>
    </div>

    <!-- Modal formulir -->
    <UModal
      v-model:open="formTerbuka"
      :title="judulForm"
      scrollable
      :ui="{ content: 'max-w-2xl' }"
    >
      <template #body>
        <UForm
          id="form-galeri"
          :state="form"
          class="space-y-5"
          @submit="simpan"
        >
          <UFormField
            label="Judul Foto"
            name="judul"
            required
          >
            <UInput
              v-model="form.judul"
              placeholder="Contoh: Gotong royong pembersihan saluran air"
              class="w-full"
            />
          </UFormField>

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Kategori"
              name="kategori"
            >
              <USelect
                v-model="form.kategori"
                :items="opsiKategoriForm"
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
            label="Gambar"
            name="gambar"
            required
            help="Format PNG, JPG, WEBP, atau GIF. Maksimal 5MB."
          >
            <div class="flex items-center gap-2">
              <UInput
                v-model="form.gambar"
                placeholder="/uploads/foto.jpg"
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
              alt="Pratinjau gambar galeri"
              class="max-h-56 w-full object-cover"
            >
          </div>

          <UFormField
            label="Deskripsi"
            name="deskripsi"
            help="Keterangan singkat yang tampil saat foto dibuka."
          >
            <UTextarea
              v-model="form.deskripsi"
              :rows="3"
              placeholder="Deskripsi singkat foto..."
              class="w-full"
            />
          </UFormField>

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
            form="form-galeri"
            label="Simpan"
            :loading="menyimpan"
          />
        </div>
      </template>
    </UModal>

    <!-- Konfirmasi hapus -->
    <ConfirmDialog
      v-model:open="hapusTerbuka"
      judul="Hapus Foto Galeri"
      :deskripsi="`Yakin ingin menghapus foto &quot;${itemHapus?.judul ?? ''}&quot;? Tindakan ini tidak dapat dibatalkan.`"
      :loading="menghapus"
      @confirm="hapus"
    />
  </div>
</template>
