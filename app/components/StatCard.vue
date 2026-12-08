<script setup lang="ts">
const props = withDefaults(defineProps<{
  ikon: string
  label: string
  nilai: string | number
  keterangan?: string
  warna?: 'primary' | 'success' | 'warning' | 'info' | 'error' | 'neutral'
  /** Tampilkan kartu sebagai kaca transparan (cocok di atas hero bergambar). */
  transparan?: boolean
}>(), {
  keterangan: '',
  warna: 'primary',
  transparan: false
})

const uiCard = computed(() => props.transparan
  ? {
      root: 'bg-white/10 ring-1 ring-white/20 backdrop-blur-md shadow-lg',
      body: 'p-5'
    }
  : { body: 'p-5' })
</script>

<template>
  <UCard :ui="uiCard">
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
        <p
          class="text-sm font-medium"
          :class="transparan ? 'text-white/80' : 'text-muted'"
        >
          {{ label }}
        </p>
        <p
          class="mt-1 truncate text-2xl font-bold"
          :class="transparan ? 'text-white' : 'text-highlighted'"
        >
          {{ nilai }}
        </p>
        <p
          v-if="keterangan"
          class="mt-0.5 text-xs"
          :class="transparan ? 'text-white/70' : 'text-dimmed'"
        >
          {{ keterangan }}
        </p>
      </div>
    </div>
  </UCard>
</template>
