<script setup lang="ts">
import { pesanError } from '#shared/utils/error'

definePageMeta({ layout: 'admin' })

useSeoMeta({ title: 'Akun Saya', robots: 'noindex, nofollow' })

const toast = useToast()
const { user, ensureUser } = useAuth()

// --- Profil ----------------------------------------------------------------
const profil = reactive({
  nama: user.value?.nama || '',
  username: user.value?.username || '',
  email: user.value?.email || ''
})

const menyimpanProfil = ref(false)

async function simpanProfil() {
  if (!profil.nama.trim() || !profil.username.trim()) {
    toast.add({ title: 'Nama dan username wajib diisi.', color: 'error' })
    return
  }

  menyimpanProfil.value = true
  try {
    await $fetch('/api/admin/akun', { method: 'PUT', body: { ...profil } })
    const terbaru = await ensureUser(true)
    profil.nama = terbaru?.nama || profil.nama
    profil.username = terbaru?.username || profil.username
    profil.email = terbaru?.email || ''
    toast.add({ title: 'Profil berhasil diperbarui.', color: 'success' })
  } catch (error) {
    toast.add({
      title: 'Gagal menyimpan profil',
      description: pesanError(error),
      color: 'error'
    })
  } finally {
    menyimpanProfil.value = false
  }
}

// --- Ganti Password --------------------------------------------------------
const sandi = reactive({ lama: '', baru: '', konfirmasi: '' })
const menyimpanSandi = ref(false)
const tampilSandi = ref(false)

async function simpanSandi() {
  if (!sandi.lama || !sandi.baru) {
    toast.add({ title: 'Password lama dan password baru wajib diisi.', color: 'error' })
    return
  }
  if (sandi.baru.length < 6) {
    toast.add({ title: 'Password baru minimal 6 karakter.', color: 'error' })
    return
  }
  if (sandi.baru !== sandi.konfirmasi) {
    toast.add({ title: 'Konfirmasi password tidak cocok.', color: 'error' })
    return
  }

  menyimpanSandi.value = true
  try {
    await $fetch('/api/admin/akun/password', {
      method: 'PUT',
      body: { passwordLama: sandi.lama, passwordBaru: sandi.baru }
    })
    sandi.lama = ''
    sandi.baru = ''
    sandi.konfirmasi = ''
    toast.add({ title: 'Password berhasil diganti.', color: 'success' })
  } catch (error) {
    toast.add({
      title: 'Gagal mengganti password',
      description: pesanError(error),
      color: 'error'
    })
  } finally {
    menyimpanSandi.value = false
  }
}
</script>

<template>
  <div>
    <AdminHeader
      judul="Akun Saya"
      deskripsi="Kelola profil dan password akun yang Anda gunakan untuk masuk ke panel admin."
    />

    <div class="space-y-6">
      <!-- Profil -->
      <UCard>
        <template #header>
          <div class="flex items-center gap-3">
            <span class="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UIcon
                name="i-lucide-user-round-cog"
                class="size-4"
              />
            </span>
            <div>
              <h2 class="font-semibold text-highlighted">
                Profil
              </h2>
              <p class="text-sm text-muted">
                Nama, username, dan email untuk masuk dan tampil di panel.
              </p>
            </div>
          </div>
        </template>

        <UForm
          :state="profil"
          class="space-y-4"
          @submit="simpanProfil"
        >
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Nama Lengkap"
              name="nama"
              class="sm:col-span-2"
            >
              <UInput
                v-model="profil.nama"
                icon="i-lucide-user"
                placeholder="Nama lengkap"
                class="w-full"
              />
            </UFormField>

            <UFormField
              label="Username"
              name="username"
              help="Digunakan untuk login (huruf, angka, titik, garis bawah, strip)."
            >
              <UInput
                v-model="profil.username"
                icon="i-lucide-at-sign"
                placeholder="Username"
                autocomplete="username"
                class="w-full"
              />
            </UFormField>

            <UFormField
              label="Email"
              name="email"
              help="Opsional. Bisa juga dipakai untuk login."
            >
              <UInput
                v-model="profil.email"
                type="email"
                icon="i-lucide-mail"
                placeholder="nama@desa.id"
                autocomplete="email"
                class="w-full"
              />
            </UFormField>
          </div>

          <div class="flex justify-end">
            <UButton
              type="submit"
              icon="i-lucide-save"
              label="Simpan Profil"
              :loading="menyimpanProfil"
            />
          </div>
        </UForm>
      </UCard>

      <!-- Ganti Password -->
      <UCard>
        <template #header>
          <div class="flex items-center gap-3">
            <span class="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UIcon
                name="i-lucide-key-round"
                class="size-4"
              />
            </span>
            <div>
              <h2 class="font-semibold text-highlighted">
                Ganti Password
              </h2>
              <p class="text-sm text-muted">
                Masukkan password lama, lalu password baru minimal 6 karakter.
              </p>
            </div>
          </div>
        </template>

        <UForm
          :state="sandi"
          class="space-y-4"
          @submit="simpanSandi"
        >
          <div class="grid gap-4 sm:grid-cols-3">
            <UFormField
              label="Password Lama"
              name="lama"
            >
              <UInput
                v-model="sandi.lama"
                :type="tampilSandi ? 'text' : 'password'"
                icon="i-lucide-lock"
                autocomplete="current-password"
                class="w-full"
              />
            </UFormField>

            <UFormField
              label="Password Baru"
              name="baru"
            >
              <UInput
                v-model="sandi.baru"
                :type="tampilSandi ? 'text' : 'password'"
                icon="i-lucide-lock"
                autocomplete="new-password"
                class="w-full"
              />
            </UFormField>

            <UFormField
              label="Konfirmasi Password"
              name="konfirmasi"
            >
              <UInput
                v-model="sandi.konfirmasi"
                :type="tampilSandi ? 'text' : 'password'"
                icon="i-lucide-lock"
                autocomplete="new-password"
                class="w-full"
              />
            </UFormField>
          </div>

          <div class="flex items-center justify-between gap-3">
            <UButton
              color="neutral"
              variant="link"
              size="sm"
              :icon="tampilSandi ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              :label="tampilSandi ? 'Sembunyikan password' : 'Tampilkan password'"
              @click="tampilSandi = !tampilSandi"
            />
            <UButton
              type="submit"
              icon="i-lucide-key-round"
              label="Ganti Password"
              :loading="menyimpanSandi"
            />
          </div>
        </UForm>
      </UCard>
    </div>
  </div>
</template>
