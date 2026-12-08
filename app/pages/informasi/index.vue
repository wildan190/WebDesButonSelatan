<script setup lang="ts">
const { data: hasil } = await useFetch('/api/informasi', {
  query: { limit: 100 }
})

const dokumen = computed(() => hasil.value?.data ?? [])

useSeoMeta({
  title: 'Informasi & Dokumen Publik Desa',
  description: 'Kumpulan informasi publik, dokumen, dan panduan layanan desa.'
})
</script>

<template>
  <div>
    <PageTitle
      judul="Informasi Publik"
      deskripsi="Kumpulan informasi, dokumen, dan panduan layanan yang dikelola melalui panel admin desa."
      :breadcrumb="[{ label: 'Beranda', to: '/' }, { label: 'Informasi' }]"
    />

    <section class="py-12">
      <UContainer>
        <div
          v-if="dokumen.length"
          class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <NuxtLink
            v-for="doc in dokumen"
            :key="doc.slug"
            :to="`/informasi/${doc.slug}`"
            class="group flex h-full flex-col rounded-xl border border-default bg-default p-6 transition hover:border-primary/50 hover:shadow-md"
          >
            <span class="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UIcon
                :name="doc.ikon || 'i-lucide-file-text'"
                class="size-5"
              />
            </span>

            <UBadge
              v-if="doc.kategori"
              color="neutral"
              variant="soft"
              size="sm"
              :label="doc.kategori"
              class="mt-4 self-start"
            />

            <h2 class="mt-3 text-base font-semibold text-highlighted transition-colors group-hover:text-primary">
              {{ doc.judul }}
            </h2>

            <p
              v-if="doc.ringkasan"
              class="mt-2 line-clamp-3 text-sm leading-relaxed text-muted"
            >
              {{ doc.ringkasan }}
            </p>

            <span class="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-primary">
              Baca selengkapnya
              <UIcon
                name="i-lucide-arrow-right"
                class="size-4 transition-transform group-hover:translate-x-0.5"
              />
            </span>
          </NuxtLink>
        </div>

        <UAlert
          v-else
          color="neutral"
          variant="soft"
          icon="i-lucide-info"
          title="Belum ada informasi publik"
          description="Konten informasi desa belum tersedia."
        />
      </UContainer>
    </section>
  </div>
</template>
