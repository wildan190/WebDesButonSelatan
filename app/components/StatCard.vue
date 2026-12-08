<script setup lang="ts">
withDefaults(defineProps<{
  ikon: string
  label: string
  nilai: string | number
  keterangan?: string
  warna?: 'primary' | 'success' | 'warning' | 'info' | 'error' | 'neutral'
}>(), {
  keterangan: '',
  warna: 'primary'
})
</script>

<template>
  <UCard :ui="{ body: 'p-5' }">
    <div class="flex items-start gap-4">
      <span
        class="flex size-11 shrink-0 items-center justify-center rounded-lg"
        :class="{
          'bg-primary/10 text-primary': warna === 'primary',
          'bg-success/10 text-success': warna === 'success',
          'bg-warning/10 text-warning': warna === 'warning',
          'bg-info/10 text-info': warna === 'info',
          'bg-error/10 text-error': warna === 'error',
          'bg-muted text-toned': warna === 'neutral'
        }"
      >
        <UIcon
          :name="ikon"
          class="size-5"
        />
      </span>
      <div class="min-w-0">
        <p class="text-sm font-medium text-muted">
          {{ label }}
        </p>
        <p class="mt-1 truncate text-2xl font-bold text-highlighted">
          {{ nilai }}
        </p>
        <p
          v-if="keterangan"
          class="mt-0.5 text-xs text-dimmed"
        >
          {{ keterangan }}
        </p>
      </div>
    </div>
  </UCard>
</template>
