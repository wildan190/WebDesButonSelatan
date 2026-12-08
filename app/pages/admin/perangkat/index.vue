<script setup lang="ts">
import type { PerangkatItem } from '#shared/utils/tipe'
import { pesanError } from '#shared/utils/error'

definePageMeta({ layout: 'admin' })

useSeoMeta({ title: 'Kelola Perangkat Desa', robots: 'noindex, nofollow' })

const toast = useToast()

const { data, pending, refresh } = await useFetch('/api/admin/perangkat')
const daftar = computed(() => data.value ?? [])

// --- Formulir -------------------------------------------------------------
const formTerbuka = ref(false)
const menyimpan = ref(false)
const unggahMemuat = ref(false)
const berkasRef = ref<HTMLInputElement | null>(null)

function formKosong() {
  return {
    id: null as number | null,
    nama: '',
    jabatan: '',
    nip: '',
    telepon: '',
    foto: '',
    urutan: 0
  }
}

const form = reactive(formKosong())
const judulForm = computed(() => (form.id ? 'Ubah Perangkat Desa' : 'Tambah Perangkat Desa'))

function bukaTambah() {
  Object.assign(form, formKosong())
  form.urutan = (daftar.value as unknown[]).length + 1
  formTerbuka.value = true
}

function bukaUbah(item: PerangkatItem) {
  Object.assign(form, {
    id: item.id,
    nama: item.nama || '',
    jabatan: item.jabatan || '',
    nip: item.nip || '',
    telepon: item.telepon || '',
    foto: item.foto || '',
    urutan: Number(item.urutan) || 0
  })
  formTerbuka.value = true
}

async function simpan() {
  if (!form.nama.trim() || !form.jabatan.trim()) {
    toast.add({ title: 'Nama dan jabatan wajib diisi.', color: 'error' })
    return
  }

  menyimpan.value = true
  try {
    if (form.id) {
      await $fetch(`/api/admin/perangkat/${form.id}`, { method: 'PUT', body: { ...form } })
      toast.add({ title: 'Data perangkat berhasil diperbarui.', color: 'success' })
    } else {
      await $fetch('/api/admin/perangkat', { method: 'POST', body: { ...form } })
      toast.add({ title: 'Data perangkat berhasil ditambahkan.', color: 'success' })
    }
    formTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menyimpan data perangkat',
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
const itemHapus = ref<PerangkatItem | null>(null)

function konfirmasiHapus(item: PerangkatItem) {
  itemHapus.value = item
  hapusTerbuka.value = true
}

async function hapus() {
  if (!itemHapus.value) return
  menghapus.value = true
  try {
    await $fetch(`/api/admin/perangkat/${itemHapus.value.id}`, { method: 'DELETE' })
    toast.add({ title: 'Data perangkat berhasil dihapus.', color: 'success' })
    hapusTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menghapus data perangkat',
      description: pesanError(error),
      color: 'error'
    })
  } finally {
    menghapus.value = false
  }
}

// --- Unggah foto ----------------------------------------------------------
function pilihBerkas() {
  berkasRef.value?.click()
}

async function unggahFoto(event: Event) {
  const input = event.target as HTMLInputElement
  const berkas = input.files?.[0]
  if (!berkas) return

  unggahMemuat.value = true
  try {
    const dataBerkas = new FormData()
    dataBerkas.append('file', berkas)
    const hasil = await $fetch<{ url: string }>('/api/admin/upload', { method: 'POST', body: dataBerkas })
    form.foto = hasil.url
    toast.add({ title: 'Foto berhasil diunggah.', color: 'success' })
  } catch (error) {
    toast.add({
      title: 'Gagal mengunggah foto',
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
      judul="Perangkat Desa"
      deskripsi="Kelola data aparatur dan perangkat pemerintah desa."
    >
      <template #actions>
        <UButton
          icon="i-lucide-plus"
          label="Tambah Perangkat"
          @click="bukaTambah"
        />
      </template>
    </AdminHeader>

    <div
      v-if="pending"
      class="space-y-2 rounded-xl border border-default bg-default p-4"
    >
      <USkeleton
        v-for="n in 8"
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
                Urutan
              </th>
              <th class="px-4 py-3 font-semibold">
                Nama
              </th>
              <th class="px-4 py-3 font-semibold">
                Jabatan
              </th>
              <th class="px-4 py-3 font-semibold">
                NIP
              </th>
              <th class="px-4 py-3 font-semibold">
                Telepon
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
            >
              <td class="w-12 px-4 py-3 text-muted">
                {{ index + 1 }}
              </td>
              <td class="px-4 py-3 text-muted">
                {{ item.urutan }}
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <UAvatar
                    :src="item.foto || undefined"
                    :alt="item.nama"
                    size="sm"
                    icon="i-lucide-user"
                  />
                  <span class="font-medium text-highlighted">{{ item.nama }}</span>
                </div>
              </td>
              <td class="px-4 py-3 text-default">
                {{ item.jabatan }}
              </td>
              <td class="px-4 py-3 text-muted">
                {{ item.nip || '-' }}
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-muted">
                {{ item.telepon || '-' }}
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
          Belum ada data perangkat desa.
        </p>
      </div>
    </div>

    <!-- Modal formulir -->
    <UModal
      v-model:open="formTerbuka"
      :title="judulForm"
      scrollable
      :ui="{ content: 'max-w-xl' }"
    >
      <template #body>
        <UForm
          id="form-perangkat"
          :state="form"
          class="space-y-5"
          @submit="simpan"
        >
          <UFormField
            label="Nama Lengkap"
            name="nama"
            required
          >
            <UInput
              v-model="form.nama"
              placeholder="Nama lengkap dan gelar"
              class="w-full"
            />
          </UFormField>

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Jabatan"
              name="jabatan"
              required
            >
              <UInput
                v-model="form.jabatan"
                placeholder="Contoh: Kepala Desa"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Urutan Tampil"
              name="urutan"
            >
              <UInput
                v-model.number="form.urutan"
                type="number"
                min="0"
                class="w-full"
              />
            </UFormField>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="NIP"
              name="nip"
            >
              <UInput
                v-model="form.nip"
                placeholder="Nomor Induk Pegawai"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Telepon"
              name="telepon"
            >
              <UInput
                v-model="form.telepon"
                icon="i-lucide-phone"
                placeholder="0812-3456-7890"
                class="w-full"
              />
            </UFormField>
          </div>

          <UFormField
            label="Foto"
            name="foto"
            help="Format PNG, JPG, WEBP, atau GIF. Maksimal 5MB."
          >
            <div class="flex items-center gap-2">
              <UInput
                v-model="form.foto"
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
              @change="unggahFoto"
            >
          </UFormField>

          <div
            v-if="form.foto"
            class="overflow-hidden rounded-lg border border-default"
          >
            <img
              :src="form.foto"
              alt="Pratinjau foto perangkat"
              class="max-h-40 object-cover"
            >
          </div>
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
            form="form-perangkat"
            label="Simpan"
            :loading="menyimpan"
          />
        </div>
      </template>
    </UModal>

    <!-- Konfirmasi hapus -->
    <ConfirmDialog
      v-model:open="hapusTerbuka"
      judul="Hapus Perangkat Desa"
      :deskripsi="`Yakin ingin menghapus data &quot;${itemHapus?.nama ?? ''}&quot;? Tindakan ini tidak dapat dibatalkan.`"
      :loading="menghapus"
      @confirm="hapus"
    />
  </div>
</template>
