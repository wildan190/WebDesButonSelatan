<script setup lang="ts">
const { data, pending } = await useFetch('/api/bumdes', { query: { limit: 50 } })

const daftar = computed(() => data.value?.data ?? [])

useSeoMeta({
  title: 'BUMDes - Badan Usaha Milik Desa',
  description: 'Unit usaha Badan Usaha Milik Desa yang menggerakkan perekonomian desa.'
})
</script>

<template>
  <div>
    <PageTitle
      judul="Badan Usaha Milik Desa"
      deskripsi="Unit-unit usaha BUMDes yang dikelola untuk meningkatkan perekonomian dan pendapatan asli desa."
      :breadcrumb="[{ label: 'Beranda', to: '/' }, { label: 'BUMDes' }]"
    />

    <section class="py-12">
      <UContainer>
        <div
          v-if="pending"
          class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div
            v-for="n in 3"
            :key="n"
            class="rounded-xl border border-default p-5"
          >
            <USkeleton class="h-40 w-full rounded-lg" />
            <USkeleton class="mt-4 h-5 w-3/4" />
            <USkeleton class="mt-2 h-4 w-full" />
          </div>
        </div>

        <div
          v-else-if="daftar.length"
          class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <BumdesCard
            v-for="item in daftar"
            :key="item.id"
            :item="item"
          />
        </div>

        <UAlert
          v-else
          color="neutral"
          variant="soft"
          icon="i-lucide-info"
          title="Belum ada unit BUMDes"
          description="Data unit usaha BUMDes belum tersedia."
        />
      </UContainer>
    </section>
  </div>
</template>
