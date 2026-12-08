<script setup lang="ts">
import type { BumdesItem } from '#shared/utils/tipe'
import { pesanError } from '#shared/utils/error'

definePageMeta({ layout: 'admin' })

useSeoMeta({ title: 'Kelola BUMDes', robots: 'noindex, nofollow' })

const toast = useToast()

const { data, pending, refresh } = await useFetch('/api/admin/bumdes')
const daftar = computed(() => data.value?.data ?? [])

// --- Formulir -------------------------------------------------------------
const formTerbuka = ref(false)
const menyimpan = ref(false)
const unggahMemuat = ref(false)
const berkasRef = ref<HTMLInputElement | null>(null)

function formKosong() {
  return {
    id: null as number | null,
    nama: '',
    bidang: '',
    deskripsi: '',
    pengelola: '',
    kontak: '',
    produk: '',
    gambar: '',
    published: true
  }
}

const form = reactive(formKosong())
const judulForm = computed(() => (form.id ? 'Ubah Unit BUMDes' : 'Tambah Unit BUMDes'))

function bukaTambah() {
  Object.assign(form, formKosong())
  formTerbuka.value = true
}

function bukaUbah(item: BumdesItem) {
  Object.assign(form, {
    id: item.id,
    nama: item.nama || '',
    bidang: item.bidang || '',
    deskripsi: item.deskripsi || '',
    pengelola: item.pengelola || '',
    kontak: item.kontak || '',
    produk: item.produk || '',
    gambar: item.gambar || '',
    published: Number(item.published) === 1
  })
  formTerbuka.value = true
}

async function simpan() {
  if (!form.nama.trim()) {
    toast.add({ title: 'Nama unit BUMDes wajib diisi.', color: 'error' })
    return
  }

  menyimpan.value = true
  try {
    if (form.id) {
      await $fetch(`/api/admin/bumdes/${form.id}`, { method: 'PUT', body: { ...form } })
      toast.add({ title: 'Unit BUMDes berhasil diperbarui.', color: 'success' })
    } else {
      await $fetch('/api/admin/bumdes', { method: 'POST', body: { ...form } })
      toast.add({ title: 'Unit BUMDes berhasil ditambahkan.', color: 'success' })
    }
    formTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menyimpan unit BUMDes',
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
const itemHapus = ref<BumdesItem | null>(null)

function konfirmasiHapus(item: BumdesItem) {
  itemHapus.value = item
  hapusTerbuka.value = true
}

async function hapus() {
  if (!itemHapus.value) return
  menghapus.value = true
  try {
    await $fetch(`/api/admin/bumdes/${itemHapus.value.id}`, { method: 'DELETE' })
    toast.add({ title: 'Unit BUMDes berhasil dihapus.', color: 'success' })
    hapusTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menghapus unit BUMDes',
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
      judul="BUMDes"
      deskripsi="Kelola unit usaha dan produk Badan Usaha Milik Desa."
    >
      <template #actions>
        <UButton
          icon="i-lucide-plus"
          label="Tambah Unit"
          @click="bukaTambah"
        />
      </template>
    </AdminHeader>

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
        <table class="w-full min-w-[760px] text-left text-sm">
          <thead class="border-b border-default bg-muted text-xs uppercase tracking-wide text-muted">
            <tr>
              <th class="w-12 px-4 py-3 font-semibold">
                No
              </th>
              <th class="px-4 py-3 font-semibold">
                Nama Unit
              </th>
              <th class="px-4 py-3 font-semibold">
                Bidang
              </th>
              <th class="px-4 py-3 font-semibold">
                Pengelola
              </th>
              <th class="px-4 py-3 font-semibold">
                Kontak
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
                  {{ item.nama }}
                </p>
                <p
                  v-if="item.produk"
                  class="mt-0.5 line-clamp-1 text-xs text-muted"
                >
                  {{ item.produk.split('|').join(', ') }}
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
                  v-if="item.bidang"
                  color="neutral"
                  variant="soft"
                  size="sm"
                  :label="item.bidang"
                />
                <span
                  v-else
                  class="text-muted"
                >-</span>
              </td>
              <td class="px-4 py-3 text-default">
                {{ item.pengelola || '-' }}
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-muted">
                {{ item.kontak || '-' }}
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
          Belum ada unit BUMDes. Klik "Tambah Unit" untuk memulai.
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
          id="form-bumdes"
          :state="form"
          class="space-y-5"
          @submit="simpan"
        >
          <UFormField
            label="Nama Unit Usaha"
            name="nama"
            required
          >
            <UInput
              v-model="form.nama"
              placeholder="Contoh: Unit Peternakan Itik Petelur"
              class="w-full"
            />
          </UFormField>

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Bidang Usaha"
              name="bidang"
            >
              <UInput
                v-model="form.bidang"
                placeholder="Contoh: Peternakan"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Pengelola"
              name="pengelola"
            >
              <UInput
                v-model="form.pengelola"
                placeholder="Contoh: BUMDes Desa"
                class="w-full"
              />
            </UFormField>
          </div>

          <UFormField
            label="Kontak"
            name="kontak"
          >
            <UInput
              v-model="form.kontak"
              icon="i-lucide-phone"
              placeholder="Contoh: 0812-3456-7890"
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Deskripsi"
            name="deskripsi"
          >
            <UTextarea
              v-model="form.deskripsi"
              :rows="4"
              placeholder="Penjelasan unit usaha..."
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Produk / Layanan"
            name="produk"
            help="Pisahkan setiap produk dengan tanda garis tegak (|). Contoh: Telur itik segar|Daging itik"
          >
            <UTextarea
              v-model="form.produk"
              :rows="2"
              placeholder="Telur itik segar|Daging itik|Bibit itik"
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
              alt="Pratinjau gambar unit BUMDes"
              class="max-h-56 w-full object-cover"
            >
          </div>

          <USwitch
            v-model="form.published"
            label="Tampilkan di situs publik"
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
            form="form-bumdes"
            label="Simpan"
            :loading="menyimpan"
          />
        </div>
      </template>
    </UModal>

    <!-- Konfirmasi hapus -->
    <ConfirmDialog
      v-model:open="hapusTerbuka"
      judul="Hapus Unit BUMDes"
      :deskripsi="`Yakin ingin menghapus unit &quot;${itemHapus?.nama ?? ''}&quot;? Tindakan ini tidak dapat dibatalkan.`"
      :loading="menghapus"
      @confirm="hapus"
    />
  </div>
</template>
