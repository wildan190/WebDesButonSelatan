<script setup lang="ts">
interface InformasiDetail {
  id: number
  judul: string
  slug: string
  kategori: string | null
  ringkasan: string | null
  isi: string | null
  ikon: string | null
  tanggal: string | null
  urutan: number
  published: number
}

const route = useRoute()

const slug = computed(() => {
  const s = route.params.slug
  return Array.isArray(s) ? s.join('/') : String(s || '')
})

const { data: dokumen } = await useFetch<InformasiDetail>(() => `/api/informasi/${slug.value}`)

if (!dokumen.value) {
  throw createError({ statusCode: 404, statusMessage: 'Halaman informasi tidak ditemukan.' })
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
      :breadcrumb="[{ label: 'Beranda', to: '/' }, { label: 'Informasi', to: '/informasi' }]"
    />

    <section class="py-12">
      <UContainer>
        <div class="grid gap-10 lg:grid-cols-4">
          <article class="lg:col-span-3">
            <div class="mb-6 flex flex-wrap items-center gap-3">
              <UBadge
                v-if="doc.kategori"
                color="primary"
                variant="soft"
                :label="doc.kategori"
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
                to="/informasi"
                color="neutral"
                variant="outline"
                icon="i-lucide-arrow-left"
              >
                Kembali ke daftar informasi
              </UButton>
            </div>
          </article>

          <aside class="lg:col-span-1">
            <div class="rounded-xl border border-default bg-muted p-6">
              <h2 class="font-semibold text-highlighted">
                Keterangan
              </h2>
              <p class="mt-3 text-sm leading-relaxed text-muted">
                Dokumen ini merupakan bagian dari keterbukaan informasi publik Pemerintah Desa.
                Untuk informasi lebih lanjut, silakan hubungi kantor desa.
              </p>
              <UButton
                to="/kontak"
                color="primary"
                variant="soft"
                icon="i-lucide-message-circle"
                block
                class="mt-4"
              >
                Hubungi Desa
              </UButton>
            </div>
          </aside>
        </div>
      </UContainer>
    </section>
  </div>
</template>
