<script setup lang="ts">
const props = defineProps<{ status: string | null | undefined }>()

const warna = computed(() => warnaStatus(props.status) as 'info' | 'warning' | 'success' | 'error')
const label = computed(() => labelStatus(props.status))
</script>

<template>
  <UBadge
    :color="warna"
    variant="soft"
    :label="label"
  />
</template>
