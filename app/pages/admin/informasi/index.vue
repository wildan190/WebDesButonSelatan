<script setup lang="ts">
import type { InformasiItem } from '#shared/utils/tipe'
import { pesanError } from '#shared/utils/error'

definePageMeta({ layout: 'admin' })

useSeoMeta({ title: 'Kelola Informasi Publik', robots: 'noindex, nofollow' })

const toast = useToast()

const q = ref('')
const kategori = ref('semua')

const { data, pending, refresh } = await useFetch('/api/admin/informasi', {
  query: computed(() => ({
    q: q.value || undefined,
    kategori: kategori.value,
    limit: 100
  }))
})

const daftar = computed<InformasiItem[]>(() => data.value?.data ?? [])

// Daftar kategori yang sudah dipakai, untuk pilihan filter.
const opsiFilterKategori = computed(() => {
  const unik = new Set<string>()
  for (const item of daftar.value) {
    if (item.kategori) unik.add(item.kategori)
  }
  return [
    { label: 'Semua Kategori', value: 'semua' },
    ...[...unik].map(k => ({ label: k, value: k }))
  ]
})

// --- Formulir -------------------------------------------------------------
const formTerbuka = ref(false)
const menyimpan = ref(false)

function formKosong() {
  return {
    id: null as number | null,
    judul: '',
    kategori: '',
    ringkasan: '',
    isi: '',
    ikon: 'i-lucide-file-text',
    tanggal: new Date().toISOString().slice(0, 10),
    urutan: 0,
    published: true
  }
}

const form = reactive(formKosong())
const judulForm = computed(() => (form.id ? 'Ubah Informasi' : 'Tambah Informasi'))

function bukaTambah() {
  Object.assign(form, formKosong())
  formTerbuka.value = true
}

function bukaUbah(item: InformasiItem) {
  Object.assign(form, {
    id: item.id,
    judul: item.judul || '',
    kategori: item.kategori || '',
    ringkasan: item.ringkasan || '',
    isi: item.isi || '',
    ikon: item.ikon || 'i-lucide-file-text',
    tanggal: item.tanggal ? String(item.tanggal).slice(0, 10) : new Date().toISOString().slice(0, 10),
    urutan: Number(item.urutan) || 0,
    published: Number(item.published) === 1
  })
  formTerbuka.value = true
}

async function simpan() {
  if (!form.judul.trim()) {
    toast.add({ title: 'Judul informasi wajib diisi.', color: 'error' })
    return
  }

  menyimpan.value = true
  try {
    if (form.id) {
      await $fetch(`/api/admin/informasi/${form.id}`, { method: 'PUT', body: { ...form } })
      toast.add({ title: 'Informasi berhasil diperbarui.', color: 'success' })
    } else {
      await $fetch('/api/admin/informasi', { method: 'POST', body: { ...form } })
      toast.add({ title: 'Informasi berhasil ditambahkan.', color: 'success' })
    }
    formTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menyimpan informasi',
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
const itemHapus = ref<InformasiItem | null>(null)

function konfirmasiHapus(item: InformasiItem) {
  itemHapus.value = item
  hapusTerbuka.value = true
}

async function hapus() {
  if (!itemHapus.value) return
  menghapus.value = true
  try {
    await $fetch(`/api/admin/informasi/${itemHapus.value.id}`, { method: 'DELETE' })
    toast.add({ title: 'Informasi berhasil dihapus.', color: 'success' })
    hapusTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menghapus informasi',
      description: pesanError(error),
      color: 'error'
    })
  } finally {
    menghapus.value = false
  }
}
</script>

<template>
  <div>
    <AdminHeader
      judul="Informasi Publik"
      deskripsi="Kelola dokumen, artikel, dan panduan layanan yang tampil pada halaman Informasi Publik."
    >
      <template #actions>
        <UButton
          icon="i-lucide-plus"
          label="Tambah Informasi"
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
            placeholder="Cari judul atau isi informasi..."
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
                Judul
              </th>
              <th class="px-4 py-3 font-semibold">
                Kategori
              </th>
              <th class="px-4 py-3 font-semibold">
                Tanggal
              </th>
              <th class="px-4 py-3 font-semibold">
                Urutan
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
                <div class="flex items-start gap-2">
                  <UIcon
                    :name="item.ikon || 'i-lucide-file-text'"
                    class="mt-0.5 size-4 shrink-0 text-muted"
                  />
                  <div>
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
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">
                <UBadge
                  v-if="item.kategori"
                  color="neutral"
                  variant="soft"
                  size="sm"
                  :label="item.kategori"
                />
                <span
                  v-else
                  class="text-muted"
                >-</span>
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-muted">
                {{ item.tanggal ? formatTanggal(item.tanggal) : '-' }}
              </td>
              <td class="px-4 py-3 text-muted">
                {{ Number(item.urutan) }}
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
          Belum ada informasi. Klik "Tambah Informasi" untuk memulai.
        </p>
      </div>
    </div>

    <!-- Modal formulir -->
    <UModal
      v-model:open="formTerbuka"
      :title="judulForm"
      scrollable
      :ui="{ content: 'max-w-4xl' }"
    >
      <template #body>
        <UForm
          id="form-informasi"
          :state="form"
          class="space-y-5"
          @submit="simpan"
        >
          <UFormField
            label="Judul Informasi"
            name="judul"
            required
          >
            <UInput
              v-model="form.judul"
              placeholder="Judul dokumen atau informasi"
              class="w-full"
            />
          </UFormField>

          <div class="grid gap-4 sm:grid-cols-3">
            <UFormField
              label="Kategori"
              name="kategori"
              help="Contoh: Keuangan, Pemerintahan."
            >
              <UInput
                v-model="form.kategori"
                placeholder="Kategori"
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
            <UFormField
              label="Urutan"
              name="urutan"
              help="Angka kecil tampil lebih dahulu."
            >
              <UInput
                v-model="form.urutan"
                type="number"
                class="w-full"
              />
            </UFormField>
          </div>

          <UFormField
            label="Ringkasan"
            name="ringkasan"
            help="Ringkasan singkat yang tampil pada daftar informasi publik."
          >
            <UTextarea
              v-model="form.ringkasan"
              :rows="2"
              placeholder="Ringkasan singkat..."
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Isi Informasi"
            name="isi"
            help="Mendukung format Markdown: ## Judul, - daftar, 1. bernomor, **tebal**, tabel, dan tautan."
          >
            <UTextarea
              v-model="form.isi"
              :rows="14"
              placeholder="Tulis isi informasi lengkap di sini menggunakan format Markdown..."
              class="w-full font-mono text-sm"
            />
          </UFormField>

          <UFormField
            label="Ikon"
            name="ikon"
            help="Nama ikon Lucide, contoh: i-lucide-file-text, i-lucide-wallet, i-lucide-scale."
          >
            <UInput
              v-model="form.ikon"
              placeholder="i-lucide-file-text"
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
            form="form-informasi"
            label="Simpan"
            :loading="menyimpan"
          />
        </div>
      </template>
    </UModal>

    <!-- Konfirmasi hapus -->
    <ConfirmDialog
      v-model:open="hapusTerbuka"
      judul="Hapus Informasi"
      :deskripsi="`Yakin ingin menghapus informasi &quot;${itemHapus?.judul ?? ''}&quot;? Tindakan ini tidak dapat dibatalkan.`"
      :loading="menghapus"
      @confirm="hapus"
    />
  </div>
</template>
