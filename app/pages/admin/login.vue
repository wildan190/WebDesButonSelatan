<script setup lang="ts">
import { pesanError } from '#shared/utils/error'

definePageMeta({ layout: false })

useSeoMeta({
  title: 'Masuk Panel Admin',
  description: 'Halaman masuk panel administrator Sistem Informasi Desa.',
  robots: 'noindex, nofollow'
})

const { login } = useAuth()

const state = reactive({ username: '', password: '' })
const tampilSandi = ref(false)
const memuat = ref(false)
const pesanGagal = ref('')

async function masuk() {
  pesanGagal.value = ''
  memuat.value = true
  try {
    await login(state.username, state.password)
    await navigateTo('/admin')
  } catch (error) {
    pesanGagal.value = pesanError(error, 'Gagal masuk. Periksa kembali username/email dan password Anda.')
  } finally {
    memuat.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-muted px-4 py-10">
    <div class="w-full max-w-md">
      <div class="mb-6 flex flex-col items-center text-center">
        <img
          src="/img/logo.png"
          alt="Lambang Kabupaten Buton Selatan"
          class="h-16 w-auto"
          width="64"
          height="64"
        >
        <h1 class="mt-4 text-xl font-bold text-highlighted">
          Panel Administrator
        </h1>
        <p class="mt-1 text-sm text-muted">
          Sistem Informasi Desa
        </p>
      </div>

      <UCard>
        <UForm
          :state="state"
          class="space-y-4"
          @submit="masuk"
        >
          <UFormField
            label="Username atau Email"
            name="username"
            required
          >
            <UInput
              v-model="state.username"
              icon="i-lucide-user"
              placeholder="Masukkan username atau email"
              autocomplete="username"
              size="lg"
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Password"
            name="password"
            required
          >
            <UInput
              v-model="state.password"
              :type="tampilSandi ? 'text' : 'password'"
              icon="i-lucide-lock"
              placeholder="Masukkan password"
              autocomplete="current-password"
              size="lg"
              class="w-full"
            >
              <template #trailing>
                <UButton
                  color="neutral"
                  variant="link"
                  size="xs"
                  :icon="tampilSandi ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                  :aria-label="tampilSandi ? 'Sembunyikan password' : 'Tampilkan password'"
                  @click="tampilSandi = !tampilSandi"
                />
              </template>
            </UInput>
          </UFormField>

          <UAlert
            v-if="pesanGagal"
            color="error"
            variant="soft"
            icon="i-lucide-circle-alert"
            :description="pesanGagal"
          />

          <UButton
            type="submit"
            block
            size="lg"
            :loading="memuat"
            label="Masuk"
          />
        </UForm>
      </UCard>

      <p class="mt-6 text-center text-sm text-muted">
        <NuxtLink
          to="/"
          class="inline-flex items-center gap-1 font-medium text-primary hover:underline"
        >
          <UIcon
            name="i-lucide-arrow-left"
            class="size-4"
          />
          Kembali ke situs desa
        </NuxtLink>
      </p>
    </div>
  </div>
</template>
