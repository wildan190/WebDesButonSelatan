<script setup lang="ts">
import type { KegiatanItem } from '#shared/utils/tipe'
import { pesanError } from '#shared/utils/error'

definePageMeta({ layout: 'admin' })

useSeoMeta({ title: 'Kelola Kegiatan Pembangunan', robots: 'noindex, nofollow' })

const toast = useToast()

const q = ref('')
const kategori = ref('semua')
const status = ref('semua')

const opsiKategori = [
  { label: 'Semua Kategori', value: 'semua' },
  ...KATEGORI_KEGIATAN.map(k => ({ label: k.label, value: k.value }))
]
const opsiKategoriForm = KATEGORI_KEGIATAN.map(k => ({ label: k.label, value: k.value as string }))
const opsiStatus = [
  { label: 'Semua Status', value: 'semua' },
  ...STATUS_KEGIATAN.map(s => ({ label: s.label, value: s.value }))
]
const opsiStatusForm = STATUS_KEGIATAN.map(s => ({ label: s.label, value: s.value as string }))

const { data, pending, refresh } = await useFetch('/api/admin/kegiatan', {
  query: computed(() => ({
    q: q.value || undefined,
    kategori: kategori.value,
    status: status.value,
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
    kategori: 'jalan_desa',
    ringkasan: '',
    deskripsi: '',
    lokasi: '',
    dusun: '',
    volume: '',
    anggaran: 0,
    sumber_dana: '',
    pelaksana: '',
    status: 'perencanaan',
    progres: 0,
    tanggal_mulai: '',
    tanggal_selesai: '',
    tahun: new Date().getFullYear(),
    foto: [] as string[],
    published: true
  }
}

const form = reactive(formKosong())
const judulForm = computed(() => (form.id ? 'Ubah Kegiatan' : 'Tambah Kegiatan'))

function bukaTambah() {
  Object.assign(form, formKosong())
  formTerbuka.value = true
}

function bukaUbah(item: KegiatanItem) {
  Object.assign(form, {
    id: item.id,
    judul: item.judul || '',
    kategori: item.kategori || 'lainnya',
    ringkasan: item.ringkasan || '',
    deskripsi: item.deskripsi || '',
    lokasi: item.lokasi || '',
    dusun: item.dusun || '',
    volume: item.volume || '',
    anggaran: Number(item.anggaran) || 0,
    sumber_dana: item.sumber_dana || '',
    pelaksana: item.pelaksana || '',
    status: item.status || 'perencanaan',
    progres: Number(item.progres) || 0,
    tanggal_mulai: item.tanggal_mulai ? String(item.tanggal_mulai).slice(0, 10) : '',
    tanggal_selesai: item.tanggal_selesai ? String(item.tanggal_selesai).slice(0, 10) : '',
    tahun: item.tahun || new Date().getFullYear(),
    foto: item.foto?.length ? [...item.foto] : (item.gambar ? [item.gambar] : []),
    published: Number(item.published) === 1
  })
  formTerbuka.value = true
}

async function simpan() {
  if (!form.judul.trim()) {
    toast.add({ title: 'Judul kegiatan wajib diisi.', color: 'error' })
    return
  }

  menyimpan.value = true
  try {
    const payload = { ...form }
    if (form.id) {
      await $fetch(`/api/admin/kegiatan/${form.id}`, { method: 'PUT', body: payload })
      toast.add({ title: 'Kegiatan berhasil diperbarui.', color: 'success' })
    } else {
      await $fetch('/api/admin/kegiatan', { method: 'POST', body: payload })
      toast.add({ title: 'Kegiatan berhasil ditambahkan.', color: 'success' })
    }
    formTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menyimpan kegiatan',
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
const itemHapus = ref<KegiatanItem | null>(null)

function konfirmasiHapus(item: KegiatanItem) {
  itemHapus.value = item
  hapusTerbuka.value = true
}

async function hapus() {
  if (!itemHapus.value) return
  menghapus.value = true
  try {
    await $fetch(`/api/admin/kegiatan/${itemHapus.value.id}`, { method: 'DELETE' })
    toast.add({ title: 'Kegiatan berhasil dihapus.', color: 'success' })
    hapusTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menghapus kegiatan',
      description: pesanError(error),
      color: 'error'
    })
  } finally {
    menghapus.value = false
  }
}

// --- Unggah foto (bisa lebih dari satu) -----------------------------------
function pilihBerkas() {
  berkasRef.value?.click()
}

async function unggahFoto(event: Event) {
  const input = event.target as HTMLInputElement
  const daftarBerkas = Array.from(input.files ?? [])
  if (!daftarBerkas.length) return

  unggahMemuat.value = true
  try {
    for (const berkas of daftarBerkas) {
      const dataBerkas = new FormData()
      dataBerkas.append('file', berkas)
      const hasil = await $fetch<{ url: string }>('/api/admin/upload', { method: 'POST', body: dataBerkas })
      form.foto.push(hasil.url)
    }
    toast.add({ title: `${daftarBerkas.length} foto berhasil diunggah.`, color: 'success' })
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

function hapusFoto(index: number) {
  form.foto.splice(index, 1)
}
</script>

<template>
  <div>
    <AdminHeader
      judul="Kegiatan Pembangunan"
      deskripsi="Kelola data kegiatan dan proyek pembangunan desa."
    >
      <template #actions>
        <UButton
          icon="i-lucide-plus"
          label="Tambah Kegiatan"
          @click="bukaTambah"
        />
      </template>
    </AdminHeader>

    <!-- Filter -->
    <UCard
      class="mb-6"
      :ui="{ body: 'p-4' }"
    >
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <UFormField
          label="Cari"
          class="lg:col-span-2"
        >
          <UInput
            v-model="q"
            icon="i-lucide-search"
            placeholder="Cari judul atau lokasi..."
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
        <UFormField label="Status">
          <USelect
            v-model="status"
            :items="opsiStatus"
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
        <table class="w-full min-w-[860px] text-left text-sm">
          <thead class="border-b border-default bg-muted text-xs uppercase tracking-wide text-muted">
            <tr>
              <th class="w-12 px-4 py-3 font-semibold">
                No
              </th>
              <th class="px-4 py-3 font-semibold">
                Kegiatan
              </th>
              <th class="px-4 py-3 font-semibold">
                Status
              </th>
              <th class="px-4 py-3 font-semibold">
                Progres
              </th>
              <th class="px-4 py-3 font-semibold">
                Anggaran
              </th>
              <th class="px-4 py-3 font-semibold">
                Tahun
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
                <div class="flex items-start gap-3">
                  <span class="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <UIcon
                      :name="ikonKategori(item.kategori)"
                      class="size-4"
                    />
                  </span>
                  <div class="min-w-0">
                    <p class="font-medium text-highlighted">
                      {{ item.judul }}
                    </p>
                    <p class="mt-0.5 text-xs text-muted">
                      {{ labelKategori(item.kategori) }}<span v-if="item.lokasi"> · {{ item.lokasi }}</span>
                    </p>
                    <UBadge
                      v-if="!Number(item.published)"
                      color="warning"
                      variant="soft"
                      size="sm"
                      label="Draf"
                      class="mt-1"
                    />
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">
                <StatusBadge :status="item.status" />
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <UProgress
                    :model-value="Number(item.progres)"
                    size="sm"
                    class="w-20"
                  />
                  <span class="text-xs text-muted">{{ Number(item.progres) }}%</span>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-default">
                {{ formatRupiah(item.anggaran) }}
              </td>
              <td class="px-4 py-3 text-muted">
                {{ item.tahun || '-' }}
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
          Belum ada data kegiatan. Klik "Tambah Kegiatan" untuk memulai.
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
          id="form-kegiatan"
          :state="form"
          class="space-y-5"
          @submit="simpan"
        >
          <UFormField
            label="Judul Kegiatan"
            name="judul"
            required
          >
            <UInput
              v-model="form.judul"
              placeholder="Contoh: Pembuatan Jalan Desa Blok A"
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
              label="Status"
              name="status"
            >
              <USelect
                v-model="form.status"
                :items="opsiStatusForm"
                class="w-full"
              />
            </UFormField>
          </div>

          <UFormField
            label="Ringkasan"
            name="ringkasan"
            help="Ringkasan singkat yang tampil pada daftar kegiatan."
          >
            <UTextarea
              v-model="form.ringkasan"
              :rows="2"
              placeholder="Ringkasan singkat kegiatan..."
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
              placeholder="Penjelasan lengkap kegiatan..."
              class="w-full"
            />
          </UFormField>

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Lokasi"
              name="lokasi"
            >
              <UInput
                v-model="form.lokasi"
                placeholder="Contoh: Dusun II"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Dusun"
              name="dusun"
            >
              <UInput
                v-model="form.dusun"
                placeholder="Contoh: Dusun II"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Volume"
              name="volume"
            >
              <UInput
                v-model="form.volume"
                placeholder="Contoh: 850 meter"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Pelaksana"
              name="pelaksana"
            >
              <UInput
                v-model="form.pelaksana"
                placeholder="Contoh: TPK Desa"
                class="w-full"
              />
            </UFormField>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Anggaran (Rp)"
              name="anggaran"
            >
              <UInput
                v-model.number="form.anggaran"
                type="number"
                min="0"
                step="1000"
                icon="i-lucide-banknote"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Sumber Dana"
              name="sumber_dana"
            >
              <UInput
                v-model="form.sumber_dana"
                placeholder="Contoh: Dana Desa (APBDes) 2026"
                class="w-full"
              />
            </UFormField>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Tanggal Mulai"
              name="tanggal_mulai"
            >
              <UInput
                v-model="form.tanggal_mulai"
                type="date"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Tanggal Selesai"
              name="tanggal_selesai"
            >
              <UInput
                v-model="form.tanggal_selesai"
                type="date"
                class="w-full"
              />
            </UFormField>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Tahun Anggaran"
              name="tahun"
            >
              <UInput
                v-model.number="form.tahun"
                type="number"
                min="2000"
                max="2100"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Progres (%)"
              name="progres"
            >
              <UInput
                v-model.number="form.progres"
                type="number"
                min="0"
                max="100"
                class="w-full"
              />
            </UFormField>
          </div>

          <UFormField
            label="Foto Kegiatan"
            name="foto"
            help="Unggah satu atau beberapa foto sekaligus. Format PNG, JPG, WEBP, atau GIF. Maksimal 5MB per foto."
          >
            <div class="space-y-3">
              <div class="flex flex-wrap items-center gap-3">
                <UButton
                  color="neutral"
                  variant="outline"
                  icon="i-lucide-upload"
                  :loading="unggahMemuat"
                  label="Unggah Foto"
                  @click="pilihBerkas"
                />
                <span class="text-xs text-muted">Bisa pilih lebih dari satu berkas (Ctrl/Cmd + klik).</span>
              </div>
              <input
                ref="berkasRef"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                multiple
                class="hidden"
                @change="unggahFoto"
              >

              <div
                v-if="form.foto.length"
                class="grid grid-cols-2 gap-3 sm:grid-cols-3"
              >
                <div
                  v-for="(url, index) in form.foto"
                  :key="`${url}-${index}`"
                  class="group relative overflow-hidden rounded-lg border border-default"
                >
                  <img
                    :src="url"
                    :alt="`Foto kegiatan ${index + 1}`"
                    class="h-32 w-full object-cover"
                  >
                  <UButton
                    icon="i-lucide-trash-2"
                    color="error"
                    size="xs"
                    class="absolute right-1.5 top-1.5"
                    aria-label="Hapus foto"
                    @click="hapusFoto(index)"
                  />
                </div>
              </div>
              <p
                v-else
                class="text-sm text-muted"
              >
                Belum ada foto diunggah.
              </p>
            </div>
          </UFormField>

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
            form="form-kegiatan"
            label="Simpan"
            :loading="menyimpan"
          />
        </div>
      </template>
    </UModal>

    <!-- Konfirmasi hapus -->
    <ConfirmDialog
      v-model:open="hapusTerbuka"
      judul="Hapus Kegiatan"
      :deskripsi="`Yakin ingin menghapus kegiatan &quot;${itemHapus?.judul ?? ''}&quot;? Tindakan ini tidak dapat dibatalkan.`"
      :loading="menghapus"
      @confirm="hapus"
    />
  </div>
</template>
