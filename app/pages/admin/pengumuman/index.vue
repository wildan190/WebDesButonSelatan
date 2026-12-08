<script setup lang="ts">
import type { PengumumanItem } from '#shared/utils/tipe'
import { pesanError } from '#shared/utils/error'

definePageMeta({ layout: 'admin' })

useSeoMeta({ title: 'Kelola Pengumuman', robots: 'noindex, nofollow' })

const toast = useToast()

const q = ref('')

const { data, pending, refresh } = await useFetch('/api/admin/pengumuman', {
  query: computed(() => ({
    q: q.value || undefined,
    limit: 100
  }))
})

const daftar = computed<PengumumanItem[]>(() => data.value?.data ?? [])

// --- Formulir -------------------------------------------------------------
const formTerbuka = ref(false)
const menyimpan = ref(false)

function formKosong() {
  return {
    id: null as number | null,
    judul: '',
    ringkasan: '',
    isi: '',
    penting: false,
    tanggal: new Date().toISOString().slice(0, 10),
    urutan: 0,
    published: true
  }
}

const form = reactive(formKosong())
const judulForm = computed(() => (form.id ? 'Ubah Pengumuman' : 'Tambah Pengumuman'))

function bukaTambah() {
  Object.assign(form, formKosong())
  formTerbuka.value = true
}

function bukaUbah(item: PengumumanItem) {
  Object.assign(form, {
    id: item.id,
    judul: item.judul || '',
    ringkasan: item.ringkasan || '',
    isi: item.isi || '',
    penting: Number(item.penting) === 1,
    tanggal: item.tanggal ? String(item.tanggal).slice(0, 10) : new Date().toISOString().slice(0, 10),
    urutan: Number(item.urutan) || 0,
    published: Number(item.published) === 1
  })
  formTerbuka.value = true
}

async function simpan() {
  if (!form.judul.trim()) {
    toast.add({ title: 'Judul pengumuman wajib diisi.', color: 'error' })
    return
  }

  menyimpan.value = true
  try {
    if (form.id) {
      await $fetch(`/api/admin/pengumuman/${form.id}`, { method: 'PUT', body: { ...form } })
      toast.add({ title: 'Pengumuman berhasil diperbarui.', color: 'success' })
    } else {
      await $fetch('/api/admin/pengumuman', { method: 'POST', body: { ...form } })
      toast.add({ title: 'Pengumuman berhasil ditambahkan.', color: 'success' })
    }
    formTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menyimpan pengumuman',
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
const itemHapus = ref<PengumumanItem | null>(null)

function konfirmasiHapus(item: PengumumanItem) {
  itemHapus.value = item
  hapusTerbuka.value = true
}

async function hapus() {
  if (!itemHapus.value) return
  menghapus.value = true
  try {
    await $fetch(`/api/admin/pengumuman/${itemHapus.value.id}`, { method: 'DELETE' })
    toast.add({ title: 'Pengumuman berhasil dihapus.', color: 'success' })
    hapusTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menghapus pengumuman',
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
      judul="Pengumuman"
      deskripsi="Kelola pengumuman dan pemberitahuan resmi desa yang tampil di situs publik."
    >
      <template #actions>
        <UButton
          icon="i-lucide-plus"
          label="Tambah Pengumuman"
          @click="bukaTambah"
        />
      </template>
    </AdminHeader>

    <!-- Filter -->
    <UCard
      class="mb-6"
      :ui="{ body: 'p-4' }"
    >
      <UFormField label="Cari">
        <UInput
          v-model="q"
          icon="i-lucide-search"
          placeholder="Cari judul atau isi pengumuman..."
          class="w-full sm:max-w-md"
        />
      </UFormField>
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
        <table class="w-full min-w-[680px] text-left text-sm">
          <thead class="border-b border-default bg-muted text-xs uppercase tracking-wide text-muted">
            <tr>
              <th class="w-12 px-4 py-3 font-semibold">
                No
              </th>
              <th class="px-4 py-3 font-semibold">
                Judul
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
                <div>
                  <p class="font-medium text-highlighted">
                    {{ item.judul }}
                  </p>
                  <div class="mt-1 flex flex-wrap gap-1">
                    <UBadge
                      v-if="Number(item.penting)"
                      color="error"
                      variant="soft"
                      size="sm"
                      label="Penting"
                    />
                    <UBadge
                      v-if="!Number(item.published)"
                      color="warning"
                      variant="soft"
                      size="sm"
                      label="Draf"
                    />
                  </div>
                </div>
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
          Belum ada pengumuman. Klik "Tambah Pengumuman" untuk memulai.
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
          id="form-pengumuman"
          :state="form"
          class="space-y-5"
          @submit="simpan"
        >
          <UFormField
            label="Judul Pengumuman"
            name="judul"
            required
          >
            <UInput
              v-model="form.judul"
              placeholder="Judul pengumuman"
              class="w-full"
            />
          </UFormField>

          <div class="grid gap-4 sm:grid-cols-2">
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
            help="Ringkasan singkat yang tampil pada daftar pengumuman."
          >
            <UTextarea
              v-model="form.ringkasan"
              :rows="2"
              placeholder="Ringkasan singkat pengumuman..."
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Isi Pengumuman"
            name="isi"
            help="Mendukung format Markdown: ## Judul, - daftar, 1. bernomor, **tebal**, tabel, dan tautan."
          >
            <UTextarea
              v-model="form.isi"
              :rows="12"
              placeholder="Tulis isi pengumuman lengkap di sini menggunakan format Markdown..."
              class="w-full font-mono text-sm"
            />
          </UFormField>

          <div class="flex flex-col gap-4 sm:flex-row sm:gap-8">
            <USwitch
              v-model="form.penting"
              label="Tandai sebagai penting"
            />
            <USwitch
              v-model="form.published"
              label="Terbitkan di situs publik"
            />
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
            form="form-pengumuman"
            label="Simpan"
            :loading="menyimpan"
          />
        </div>
      </template>
    </UModal>

    <!-- Konfirmasi hapus -->
    <ConfirmDialog
      v-model:open="hapusTerbuka"
      judul="Hapus Pengumuman"
      :deskripsi="`Yakin ingin menghapus pengumuman &quot;${itemHapus?.judul ?? ''}&quot;? Tindakan ini tidak dapat dibatalkan.`"
      :loading="menghapus"
      @confirm="hapus"
    />
  </div>
</template>
