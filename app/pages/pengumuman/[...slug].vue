<script setup lang="ts">
interface PengumumanDetail {
  id: number
  judul: string
  slug: string
  ringkasan: string | null
  isi: string | null
  penting: number
  tanggal: string | null
  urutan: number
  published: number
}

const route = useRoute()

const slug = computed(() => {
  const s = route.params.slug
  return Array.isArray(s) ? s.join('/') : String(s || '')
})

const { data: dokumen } = await useFetch<PengumumanDetail>(() => `/api/pengumuman/${slug.value}`)

if (!dokumen.value) {
  throw createError({ statusCode: 404, statusMessage: 'Pengumuman tidak ditemukan.' })
}

const doc = computed(() => dokumen.value!)

// Isi Markdown dirender menjadi struktur MDC agar tampilannya konsisten dengan mesin konten.
const { body, data: meta } = await parseMarkdown(doc.value.isi || '')

useSeo({
  judul: doc.value.judul,
  deskripsi: doc.value.ringkasan || doc.value.judul,
  tipe: 'article',
  terbit: doc.value.tanggal
})
</script>

<template>
  <div>
    <PageTitle
      :judul="doc.judul"
      :deskripsi="doc.ringkasan || undefined"
      :breadcrumb="[{ label: 'Beranda', to: '/' }, { label: 'Pengumuman', to: '/pengumuman' }]"
    />

    <section class="py-12">
      <UContainer>
        <div class="mx-auto max-w-3xl">
          <div class="mb-6 flex flex-wrap items-center gap-3">
            <UBadge
              v-if="Number(doc.penting)"
              color="error"
              variant="soft"
              label="Penting"
            />
            <span
              v-if="doc.tanggal"
              class="inline-flex items-center gap-1.5 text-sm text-muted"
            >
              <UIcon
                name="i-lucide-calendar"
                class="size-4"
              />
              {{ formatTanggal(doc.tanggal) }}
            </span>
          </div>

          <MDCRenderer
            :body="body"
            :data="meta"
          />

          <div class="mt-10 border-t border-default pt-6">
            <UButton
              to="/pengumuman"
              color="neutral"
              variant="outline"
              icon="i-lucide-arrow-left"
            >
              Kembali ke daftar pengumuman
            </UButton>
          </div>
        </div>
      </UContainer>
    </section>
  </div>
</template>
