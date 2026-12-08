<script setup lang="ts">
import type { PenggunaItem } from '#shared/utils/tipe'
import { pesanError } from '#shared/utils/error'

definePageMeta({ layout: 'admin' })

useSeoMeta({ title: 'Kelola Pengguna', robots: 'noindex, nofollow' })

const toast = useToast()
const { user: penggunaAktif } = useAuth()

const ROLE = [
  { label: 'Superadmin', value: 'superadmin' },
  { label: 'Admin', value: 'admin' },
  { label: 'Operator', value: 'operator' }
]

const { data, pending, refresh } = await useFetch('/api/admin/pengguna')
const daftar = computed(() => data.value ?? [])

function labelRole(value: string) {
  return ROLE.find(r => r.value === value)?.label ?? value
}

// --- Formulir -------------------------------------------------------------
const formTerbuka = ref(false)
const menyimpan = ref(false)

function formKosong() {
  return {
    id: null as number | null,
    nama: '',
    username: '',
    email: '',
    password: '',
    role: 'admin',
    aktif: true
  }
}

const form = reactive(formKosong())
const judulForm = computed(() => (form.id ? 'Ubah Pengguna' : 'Tambah Pengguna'))

function bukaTambah() {
  Object.assign(form, formKosong())
  formTerbuka.value = true
}

function bukaUbah(item: PenggunaItem) {
  Object.assign(form, {
    id: item.id,
    nama: item.nama || '',
    username: item.username || '',
    email: item.email || '',
    password: '',
    role: item.role || 'admin',
    aktif: Number(item.aktif) === 1
  })
  formTerbuka.value = true
}

async function simpan() {
  if (!form.nama.trim() || !form.username.trim()) {
    toast.add({ title: 'Nama dan username wajib diisi.', color: 'error' })
    return
  }
  if (!form.id && form.password.length < 6) {
    toast.add({ title: 'Password minimal 6 karakter.', color: 'error' })
    return
  }
  if (form.id && form.password && form.password.length < 6) {
    toast.add({ title: 'Password minimal 6 karakter.', color: 'error' })
    return
  }

  menyimpan.value = true
  try {
    const payload: Record<string, unknown> = {
      nama: form.nama,
      username: form.username,
      email: form.email,
      role: form.role,
      aktif: form.aktif
    }
    if (form.password) {
      payload.password = form.password
    }

    if (form.id) {
      await $fetch(`/api/admin/pengguna/${form.id}`, { method: 'PUT', body: payload })
      toast.add({ title: 'Data pengguna berhasil diperbarui.', color: 'success' })
    } else {
      await $fetch('/api/admin/pengguna', { method: 'POST', body: payload })
      toast.add({ title: 'Pengguna berhasil ditambahkan.', color: 'success' })
    }
    formTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menyimpan pengguna',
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
const itemHapus = ref<PenggunaItem | null>(null)

function konfirmasiHapus(item: PenggunaItem) {
  itemHapus.value = item
  hapusTerbuka.value = true
}

async function hapus() {
  if (!itemHapus.value) return
  menghapus.value = true
  try {
    await $fetch(`/api/admin/pengguna/${itemHapus.value.id}`, { method: 'DELETE' })
    toast.add({ title: 'Pengguna berhasil dihapus.', color: 'success' })
    hapusTerbuka.value = false
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Gagal menghapus pengguna',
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
      judul="Pengguna"
      deskripsi="Kelola akun pengguna yang dapat mengakses panel admin."
    >
      <template #actions>
        <UButton
          icon="i-lucide-plus"
          label="Tambah Pengguna"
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
        <table class="w-full min-w-[720px] text-left text-sm">
          <thead class="border-b border-default bg-muted text-xs uppercase tracking-wide text-muted">
            <tr>
              <th class="w-12 px-4 py-3 font-semibold">
                No
              </th>
              <th class="px-4 py-3 font-semibold">
                Nama
              </th>
              <th class="px-4 py-3 font-semibold">
                Username
              </th>
              <th class="px-4 py-3 font-semibold">
                Email
              </th>
              <th class="px-4 py-3 font-semibold">
                Peran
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
            >
              <td class="w-12 px-4 py-3 text-muted">
                {{ index + 1 }}
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <UAvatar
                    :alt="item.nama"
                    size="sm"
                    icon="i-lucide-user"
                  />
                  <span class="font-medium text-highlighted">{{ item.nama }}</span>
                </div>
              </td>
              <td class="px-4 py-3 text-default">
                {{ item.username }}
              </td>
              <td class="px-4 py-3 text-muted">
                {{ item.email || '-' }}
              </td>
              <td class="px-4 py-3">
                <UBadge
                  color="primary"
                  variant="soft"
                  size="sm"
                  :label="labelRole(item.role)"
                />
              </td>
              <td class="px-4 py-3">
                <UBadge
                  :color="Number(item.aktif) ? 'success' : 'neutral'"
                  variant="soft"
                  size="sm"
                  :label="Number(item.aktif) ? 'Aktif' : 'Nonaktif'"
                />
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
                    :disabled="item.id === penggunaAktif?.id"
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
          Belum ada pengguna.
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
          id="form-pengguna"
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
              placeholder="Nama lengkap pengguna"
              class="w-full"
            />
          </UFormField>

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Username"
              name="username"
              required
            >
              <UInput
                v-model="form.username"
                icon="i-lucide-at-sign"
                placeholder="username"
                autocomplete="off"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Email"
              name="email"
            >
              <UInput
                v-model="form.email"
                type="email"
                icon="i-lucide-mail"
                placeholder="email@desa.id"
                class="w-full"
              />
            </UFormField>
          </div>

          <UFormField
            label="Password"
            name="password"
            :help="form.id ? 'Biarkan kosong bila tidak ingin mengubah password.' : 'Minimal 6 karakter.'"
          >
            <UInput
              v-model="form.password"
              type="password"
              icon="i-lucide-lock"
              :placeholder="form.id ? '••••••' : 'Minimal 6 karakter'"
              autocomplete="new-password"
              class="w-full"
            />
          </UFormField>

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Peran"
              name="role"
            >
              <USelect
                v-model="form.role"
                :items="ROLE"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Status Akun">
              <USwitch
                v-model="form.aktif"
                label="Akun aktif"
              />
            </UFormField>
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
            form="form-pengguna"
            label="Simpan"
            :loading="menyimpan"
          />
        </div>
      </template>
    </UModal>

    <!-- Konfirmasi hapus -->
    <ConfirmDialog
      v-model:open="hapusTerbuka"
      judul="Hapus Pengguna"
      :deskripsi="`Yakin ingin menghapus pengguna &quot;${itemHapus?.nama ?? ''}&quot;? Tindakan ini tidak dapat dibatalkan.`"
      :loading="menghapus"
      @confirm="hapus"
    />
  </div>
</template>
