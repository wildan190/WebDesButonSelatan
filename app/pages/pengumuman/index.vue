<script setup lang="ts">
const { data: hasil } = await useFetch('/api/pengumuman', {
  query: { limit: 100 }
})

const daftar = computed(() => hasil.value?.data ?? [])

useSeoMeta({
  title: 'Pengumuman Desa',
  description: 'Pengumuman dan pemberitahuan resmi Pemerintah Desa.'
})
</script>

<template>
  <div>
    <PageTitle
      judul="Pengumuman"
      deskripsi="Pemberitahuan dan pengumuman resmi dari Pemerintah Desa untuk seluruh masyarakat."
      :breadcrumb="[{ label: 'Beranda', to: '/' }, { label: 'Pengumuman' }]"
    />

    <section class="py-12">
      <UContainer>
        <div
          v-if="daftar.length"
          class="space-y-4"
        >
          <NuxtLink
            v-for="item in daftar"
            :key="item.id"
            :to="`/pengumuman/${item.slug}`"
            class="group flex items-start gap-4 rounded-xl border border-default bg-default p-5 transition hover:border-primary/50 hover:shadow-sm sm:p-6"
          >
            <span
              class="flex size-11 shrink-0 items-center justify-center rounded-lg"
              :class="item.penting ? 'bg-error/10 text-error' : 'bg-primary/10 text-primary'"
            >
              <UIcon
                :name="item.penting ? 'i-lucide-megaphone' : 'i-lucide-bell'"
                class="size-5"
              />
            </span>

            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <UBadge
                  v-if="item.penting"
                  color="error"
                  variant="soft"
                  size="sm"
                  label="Penting"
                />
                <span class="inline-flex items-center gap-1.5 text-xs text-muted">
                  <UIcon
                    name="i-lucide-calendar"
                    class="size-3.5"
                  />
                  {{ item.tanggal ? formatTanggal(item.tanggal) : '-' }}
                </span>
              </div>

              <h2 class="mt-2 text-base font-semibold text-highlighted transition-colors group-hover:text-primary">
                {{ item.judul }}
              </h2>

              <p
                v-if="item.ringkasan"
                class="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted"
              >
                {{ item.ringkasan }}
              </p>
            </div>

            <UIcon
              name="i-lucide-chevron-right"
              class="mt-1 size-5 shrink-0 text-dimmed transition-transform group-hover:translate-x-0.5"
            />
          </NuxtLink>
        </div>

        <UAlert
          v-else
          color="neutral"
          variant="soft"
          icon="i-lucide-info"
          title="Belum ada pengumuman"
          description="Pemerintah desa belum menerbitkan pengumuman."
        />
      </UContainer>
    </section>
  </div>
</template>
