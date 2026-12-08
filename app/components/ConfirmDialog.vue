<script setup lang="ts">
/** Dialog konfirmasi yang dipakai ulang pada aksi hapus di seluruh panel admin. */
const open = defineModel<boolean>('open', { default: false })

withDefaults(defineProps<{
  judul?: string
  deskripsi?: string
  labelKonfirmasi?: string
  loading?: boolean
}>(), {
  judul: 'Konfirmasi',
  deskripsi: 'Tindakan ini tidak dapat dibatalkan.',
  labelKonfirmasi: 'Hapus',
  loading: false
})

const emit = defineEmits<{ confirm: [] }>()
</script>

<template>
  <UModal
    v-model:open="open"
    :title="judul"
    :dismissible="!loading"
  >
    <template #body>
      <p class="text-sm leading-relaxed text-muted">
        {{ deskripsi }}
      </p>
    </template>

    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          label="Batal"
          color="neutral"
          variant="ghost"
          :disabled="loading"
          @click="open = false"
        />
        <UButton
          :label="labelKonfirmasi"
          color="error"
          :loading="loading"
          @click="emit('confirm')"
        />
      </div>
    </template>
  </UModal>
</template>
