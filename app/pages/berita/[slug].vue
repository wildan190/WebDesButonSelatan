<script setup lang="ts">
interface BeritaSerupa {
  id: number
  judul: string
  slug: string
  kategori: string
  gambar: string | null
  tanggal: string
}

interface BeritaDetail {
  id: number
  judul: string
  slug: string
  kategori: string
  ringkasan: string | null
  isi: string | null
  penulis: string | null
  gambar: string | null
  tanggal: string
  views: number
  serupa: BeritaSerupa[]
}

const route = useRoute()

const { data: berita } = await useFetch<BeritaDetail>(`/api/berita/${route.params.slug}`)

if (!berita.value) {
  throw createError({ statusCode: 404, statusMessage: 'Berita tidak ditemukan.' })
}

const item = computed(() => berita.value!)

useSeo({
  judul: item.value.judul,
  deskripsi: item.value.ringkasan || item.value.judul,
  gambar: item.value.gambar,
  tipe: 'article',
  terbit: item.value.tanggal,
  penulis: item.value.penulis
})
</script>

<template>
  <div>
    <PageTitle
      :judul="item.judul"
      :breadcrumb="[{ label: 'Beranda', to: '/' }, { label: 'Berita', to: '/berita' }]"
    />

    <section class="py-12">
      <UContainer>
        <div class="grid gap-10 lg:grid-cols-3">
          <article class="lg:col-span-2">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
              <UBadge
                color="primary"
                variant="soft"
                :label="item.kategori || 'Umum'"
              />
              <span class="inline-flex items-center gap-1.5">
                <UIcon
                  name="i-lucide-calendar"
                  class="size-4"
                />
                {{ formatTanggal(item.tanggal) }}
              </span>
              <span
                v-if="item.penulis"
                class="inline-flex items-center gap-1.5"
              >
                <UIcon
                  name="i-lucide-user"
                  class="size-4"
                />
                {{ item.penulis }}
              </span>
              <span class="inline-flex items-center gap-1.5">
                <UIcon
                  name="i-lucide-eye"
                  class="size-4"
                />
                {{ formatAngka(item.views) }} dilihat
              </span>
            </div>

            <div
              v-if="item.gambar"
              class="mt-6 overflow-hidden rounded-xl border border-default"
            >
              <img
                :src="item.gambar"
                :alt="item.judul"
                class="max-h-[460px] w-full object-cover"
              >
            </div>

            <p
              v-if="item.ringkasan"
              class="mt-6 text-lg font-medium leading-relaxed text-toned"
            >
              {{ item.ringkasan }}
            </p>

            <div class="mt-5 space-y-4 text-base leading-relaxed text-muted">
              <p
                v-for="(paragraf, index) in (item.isi || '').split('\n').filter(Boolean)"
                :key="index"
              >
                {{ paragraf }}
              </p>
            </div>

            <div class="mt-10 border-t border-default pt-6">
              <ShareButtons :judul="item.judul" />
              <UButton
                class="mt-6"
                to="/berita"
                color="neutral"
                variant="outline"
                icon="i-lucide-arrow-left"
              >
                Kembali ke daftar berita
              </UButton>
            </div>
          </article>

          <aside class="space-y-6">
            <div
              v-if="item.serupa?.length"
              class="rounded-xl border border-default p-6"
            >
              <h2 class="font-semibold text-highlighted">
                Berita Lainnya
              </h2>
              <ul class="mt-4 space-y-4">
                <li
                  v-for="lain in item.serupa"
                  :key="lain.id"
                >
                  <NuxtLink
                    :to="`/berita/${lain.slug}`"
                    class="group flex gap-3"
                  >
                    <div class="size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <img
                        v-if="lain.gambar"
                        :src="lain.gambar"
                        :alt="lain.judul"
                        class="h-full w-full object-cover"
                        loading="lazy"
                      >
                      <div
                        v-else
                        class="flex h-full items-center justify-center"
                      >
                        <UIcon
                          name="i-lucide-newspaper"
                          class="size-5 text-primary/40"
                        />
                      </div>
                    </div>
                    <div class="min-w-0">
                      <p class="line-clamp-2 text-sm font-medium text-highlighted transition-colors group-hover:text-primary">
                        {{ lain.judul }}
                      </p>
                      <p class="mt-1 text-xs text-dimmed">{{ formatTanggal(lain.tanggal) }}</p>
                    </div>
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </UContainer>
    </section>
  </div>
</template>
