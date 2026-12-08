<script setup lang="ts">
import type { PengaduanItem } from '#shared/utils/tipe'
import { pesanError } from '#shared/utils/error'

definePageMeta({ layout: 'admin' })

useSeoMeta({ title: 'Pengaduan Warga', robots: 'noindex, nofollow' })

const toast = useToast()

const STATUS_PENGADUAN = [
  { label: 'Baru', value: 'baru', color: 'error' as const },
  { label: 'Diproses', value: 'diproses', color: 'warning' as const },
  { label: 'Selesai', value: 'selesai', color: 'success' as const }
]

const opsiFilter = [
  { label: 'Semua Status', value: 'semua' },
  ...STATUS_PENGADUAN.map(s => ({ label: s.label, value: s.value }))
]

const filter = ref('semua')

const { data, pending, refresh } = await useFetch('/api/admin/pengaduan', {
  query: computed(() => ({ status: filter.value, limit: 100 }))
})

const daftar = computed(() => data.value?.data ?? [])

function warnaStatus(status: string) {
  return STATUS_PENGADUAN.find(s => s.value === status)?.color ?? 'neutral'
}

function labelStatus(status: string) {
  return STATUS_PENGADUAN.find(s => s.value === status)?.label ?? status
}

// --- Detail ---------------------------------------------------------------
const detailTerbuka = ref(false)
const itemDetail = ref<PengaduanItem | null>(null)
const memperbarui = ref(false)

function bukaDetail(item: PengaduanItem) {
  itemDetail.value = item
  detailTerbuka.value = true
}

async function ubahStatus(status: string) {
  if (!itemDetail.value) return
  memperbarui.value = true
  try {
    await $fetch(`/api/admin/pengaduan/${itemDetail.value.id}`, { method: 'PUT', body: { status } })
    itemDetail.value = { ...itemDetail.value, status }
    toast.add({ title: 'Status pengaduan diperbarui.', color: 'success' })
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal memperbarui status',
      description: pesanError(error),
      color: 'error'
    })
  } finally {
    memperbarui.value = false
  }
}

// --- Hapus ----------------------------------------------------------------
const hapusTerbuka = ref(false)
const menghapus = ref(false)
const itemHapus = ref<PengaduanItem | null>(null)

function konfirmasiHapus(item: PengaduanItem) {
  itemHapus.value = item
  hapusTerbuka.value = true
}

async function hapus() {
  if (!itemHapus.value) return
  menghapus.value = true
  try {
    await $fetch(`/api/admin/pengaduan/${itemHapus.value.id}`, { method: 'DELETE' })
    toast.add({ title: 'Pengaduan berhasil dihapus.', color: 'success' })
    hapusTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menghapus pengaduan',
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
      judul="Pengaduan Warga"
      deskripsi="Kelola pengaduan, aspirasi, dan masukan dari masyarakat."
    />

    <UCard
      class="mb-6"
      :ui="{ body: 'p-4' }"
    >
      <UFormField
        label="Filter Status"
        class="max-w-xs"
      >
        <USelect
          v-model="filter"
          :items="opsiFilter"
          class="w-full"
        />
      </UFormField>
    </UCard>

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
        <table class="w-full min-w-[820px] text-left text-sm">
          <thead class="border-b border-default bg-muted text-xs uppercase tracking-wide text-muted">
            <tr>
              <th class="w-12 px-4 py-3 font-semibold">
                No
              </th>
              <th class="px-4 py-3 font-semibold">
                Subjek
              </th>
              <th class="px-4 py-3 font-semibold">
                Pengirim
              </th>
              <th class="px-4 py-3 font-semibold">
                Tanggal
              </th>
              <th class="px-4 py-3 font-semibold">
                Status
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
                <button
                  type="button"
                  class="text-left"
                  @click="bukaDetail(item)"
                >
                  <span class="font-medium text-highlighted hover:text-primary">{{ item.subjek }}</span>
                </button>
                <p class="mt-0.5 line-clamp-1 text-xs text-muted">
                  {{ item.pesan }}
                </p>
              </td>
              <td class="px-4 py-3">
                <p class="text-default">
                  {{ item.nama }}
                </p>
                <p class="mt-0.5 text-xs text-muted">
                  {{ item.kontak || '-' }}
                </p>
              </td>
              <td class="px-4 py-3 whitespace-nowrap text-muted">
                {{ formatTanggal(item.created_at) }}
              </td>
              <td class="px-4 py-3">
                <UBadge
                  :color="warnaStatus(item.status)"
                  variant="soft"
                  size="sm"
                  :label="labelStatus(item.status)"
                />
              </td>
              <td class="px-4 py-3">
                <div class="flex justify-end gap-1">
                  <UButton
                    icon="i-lucide-eye"
                    color="neutral"
                    variant="ghost"
                    size="sm"
                    aria-label="Lihat"
                    @click="bukaDetail(item)"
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
          Belum ada pengaduan masuk.
        </p>
      </div>
    </div>

    <!-- Modal detail -->
    <UModal
      v-model:open="detailTerbuka"
      title="Detail Pengaduan"
      scrollable
      :ui="{ content: 'max-w-2xl' }"
    >
      <template #body>
        <div
          v-if="itemDetail"
          class="space-y-5"
        >
          <div class="flex flex-wrap items-center gap-2">
            <UBadge
              :color="warnaStatus(itemDetail.status)"
              variant="soft"
              :label="labelStatus(itemDetail.status)"
            />
            <span class="inline-flex items-center gap-1.5 text-sm text-muted">
              <UIcon
                name="i-lucide-calendar"
                class="size-4"
              />
              {{ formatTanggal(itemDetail.created_at) }}
            </span>
          </div>

          <div>
            <h3 class="text-lg font-semibold text-highlighted">
              {{ itemDetail.subjek }}
            </h3>
          </div>

          <dl class="grid gap-4 rounded-lg border border-default bg-muted p-4 sm:grid-cols-2">
            <div>
              <dt class="text-xs font-medium uppercase tracking-wide text-muted">
                Nama
              </dt>
              <dd class="mt-1 text-sm text-highlighted">
                {{ itemDetail.nama }}
              </dd>
            </div>
            <div>
              <dt class="text-xs font-medium uppercase tracking-wide text-muted">
                Kontak
              </dt>
              <dd class="mt-1 text-sm text-highlighted">
                {{ itemDetail.kontak || '-' }}
              </dd>
            </div>
          </dl>

          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Pesan
            </p>
            <p class="mt-2 whitespace-pre-line text-sm leading-relaxed text-default">
              {{ itemDetail.pesan }}
            </p>
          </div>

          <div class="border-t border-default pt-5">
            <p class="mb-2 text-sm font-medium text-highlighted">
              Ubah Status
            </p>
            <div class="flex flex-wrap gap-2">
              <UButton
                v-for="s in STATUS_PENGADUAN"
                :key="s.value"
                :label="s.label"
                :color="s.value === itemDetail.status ? s.color : 'neutral'"
                :variant="s.value === itemDetail.status ? 'solid' : 'outline'"
                size="sm"
                :loading="memperbarui && s.value !== itemDetail.status"
                @click="ubahStatus(s.value)"
              />
            </div>
          </div>
        </div>
      </template>

      <template #footer>
        <div class="flex w-full justify-end">
          <UButton
            label="Tutup"
            color="neutral"
            variant="ghost"
            @click="detailTerbuka = false"
          />
        </div>
      </template>
    </UModal>

    <!-- Konfirmasi hapus -->
    <ConfirmDialog
      v-model:open="hapusTerbuka"
      judul="Hapus Pengaduan"
      :deskripsi="`Yakin ingin menghapus pengaduan &quot;${itemHapus?.subjek ?? ''}&quot;? Tindakan ini tidak dapat dibatalkan.`"
      :loading="menghapus"
      @confirm="hapus"
    />
  </div>
</template>
