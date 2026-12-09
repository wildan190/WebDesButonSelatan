<script setup lang="ts">
/** Tombol bagikan konten ke media sosial dan salin tautan. */
const props = withDefaults(defineProps<{
  /** Judul konten yang dibagikan. */
  judul: string
  /** URL absolut konten; bila kosong dihitung dari domain/halaman saat ini. */
  url?: string
}>(), {
  url: ''
})

const config = useRuntimeConfig()
const route = useRoute()
const toast = useToast()
const permintaan = useRequestURL()

const tautan = computed(() => {
  if (props.url) return props.url
  const origin = String(config.public.siteUrl || '').replace(/\/$/, '') || permintaan.origin
  return `${origin}${route.path}`
})

const tautanTerkode = computed(() => encodeURIComponent(tautan.value))
const judulTerkode = computed(() => encodeURIComponent(props.judul))

const jaringan = computed(() => [
  {
    label: 'Facebook',
    icon: 'i-simple-icons-facebook',
    href: `https://www.facebook.com/sharer/sharer.php?u=${tautanTerkode.value}`
  },
  {
    label: 'WhatsApp',
    icon: 'i-simple-icons-whatsapp',
    href: `https://wa.me/?text=${judulTerkode.value}%20${tautanTerkode.value}`
  },
  {
    label: 'X',
    icon: 'i-simple-icons-x',
    href: `https://twitter.com/intent/tweet?text=${judulTerkode.value}&url=${tautanTerkode.value}`
  },
  {
    label: 'Telegram',
    icon: 'i-simple-icons-telegram',
    href: `https://t.me/share/url?url=${tautanTerkode.value}&text=${judulTerkode.value}`
  }
])

async function salinTautan() {
  try {
    await navigator.clipboard.writeText(tautan.value)
    toast.add({ title: 'Tautan berhasil disalin.', color: 'success' })
  } catch {
    toast.add({ title: 'Gagal menyalin tautan.', color: 'error' })
  }
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <span class="inline-flex items-center gap-1.5 text-sm font-medium text-toned">
      <UIcon
        name="i-lucide-share-2"
        class="size-4"
      />
      Bagikan:
    </span>
    <UButton
      v-for="sosmed in jaringan"
      :key="sosmed.label"
      :to="sosmed.href"
      :icon="sosmed.icon"
      :label="sosmed.label"
      target="_blank"
      rel="noopener noreferrer"
      color="neutral"
      variant="outline"
      size="sm"
    />
    <UButton
      icon="i-lucide-link"
      label="Salin"
      color="neutral"
      variant="outline"
      size="sm"
      @click="salinTautan"
    />
  </div>
</template>
