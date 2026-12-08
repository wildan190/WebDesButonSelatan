<script setup lang="ts">
definePageMeta({ layout: 'admin' })

useSeoMeta({ title: 'Dashboard Admin', robots: 'noindex, nofollow' })

const { data, pending } = await useFetch('/api/admin/dashboard')
</script>

<template>
  <div>
    <AdminHeader
      judul="Dashboard"
      deskripsi="Ringkasan data dan aktivitas terbaru desa."
    >
      <template #actions>
        <UButton
          to="/admin/kegiatan"
          icon="i-lucide-plus"
          label="Tambah Kegiatan"
        />
        <UButton
          to="/"
          target="_blank"
          color="neutral"
          variant="outline"
          icon="i-lucide-external-link"
          label="Lihat Situs"
        />
      </template>
    </AdminHeader>

    <div
      v-if="pending"
      class="space-y-6"
    >
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <USkeleton
          v-for="n in 4"
          :key="n"
          class="h-28 rounded-xl"
        />
      </div>
      <div class="grid gap-6 lg:grid-cols-2">
        <USkeleton class="h-64 rounded-xl" />
        <USkeleton class="h-64 rounded-xl" />
      </div>
    </div>

    <div
      v-else-if="data"
      class="space-y-6"
    >
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          ikon="i-lucide-hard-hat"
          label="Total Kegiatan"
          :nilai="data.kegiatan.total"
          warna="primary"
        />
        <StatCard
          ikon="i-lucide-circle-check"
          label="Kegiatan Selesai"
          :nilai="data.kegiatan.selesai"
          warna="success"
        />
        <StatCard
          ikon="i-lucide-loader"
          label="Sedang Berjalan"
          :nilai="data.kegiatan.berjalan"
          warna="warning"
        />
        <StatCard
          ikon="i-lucide-message-square-warning"
          label="Pengaduan Baru"
          :nilai="data.pengaduan.baru"
          warna="error"
        />
      </div>

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          ikon="i-lucide-wallet"
          label="Total Anggaran Kegiatan"
          :nilai="formatRupiah(data.kegiatan.anggaran)"
          warna="info"
        />
        <StatCard
          ikon="i-lucide-newspaper"
          label="Berita Terbit"
          :nilai="data.berita"
          warna="primary"
        />
        <StatCard
          ikon="i-lucide-store"
          label="Unit BUMDes"
          :nilai="data.bumdes"
          warna="success"
        />
        <StatCard
          ikon="i-lucide-clock"
          label="Kegiatan Perencanaan"
          :nilai="data.kegiatan.perencanaan"
          warna="neutral"
        />
      </div>

      <div class="grid gap-6 lg:grid-cols-2">
        <!-- Kegiatan terbaru -->
        <UCard :ui="{ body: 'p-0' }">
          <template #header>
            <div class="flex items-center justify-between gap-3">
              <h2 class="font-semibold text-highlighted">
                Kegiatan Terbaru
              </h2>
              <UButton
                to="/admin/kegiatan"
                color="neutral"
                variant="link"
                size="sm"
                trailing-icon="i-lucide-arrow-right"
                label="Kelola"
              />
            </div>
          </template>

          <div
            v-if="data.terbaruKegiatan.length"
            class="divide-y divide-default"
          >
            <NuxtLink
              v-for="item in data.terbaruKegiatan"
              :key="item.id"
              :to="`/admin/kegiatan`"
              class="flex items-center gap-4 px-5 py-3.5 hover:bg-muted"
            >
              <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <UIcon
                  :name="ikonKategori(item.kategori)"
                  class="size-4"
                />
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium text-highlighted">{{ item.judul }}</p>
                <p class="mt-0.5 text-xs text-muted">{{ labelKategori(item.kategori) }}</p>
              </div>
              <StatusBadge :status="item.status" />
            </NuxtLink>
          </div>

          <p
            v-else
            class="px-5 py-8 text-center text-sm text-muted"
          >
            Belum ada kegiatan.
          </p>
        </UCard>

        <!-- Pengaduan terbaru -->
        <UCard :ui="{ body: 'p-0' }">
          <template #header>
            <div class="flex items-center justify-between gap-3">
              <h2 class="font-semibold text-highlighted">
                Pengaduan Terbaru
              </h2>
              <UButton
                to="/admin/pengaduan"
                color="neutral"
                variant="link"
                size="sm"
                trailing-icon="i-lucide-arrow-right"
                label="Lihat semua"
              />
            </div>
          </template>

          <div
            v-if="data.pengaduanTerbaru.length"
            class="divide-y divide-default"
          >
            <div
              v-for="item in data.pengaduanTerbaru"
              :key="item.id"
              class="px-5 py-3.5"
            >
              <div class="flex items-start justify-between gap-3">
                <p class="truncate text-sm font-medium text-highlighted">
                  {{ item.subjek }}
                </p>
                <UBadge
                  :color="item.status === 'baru' ? 'error' : item.status === 'diproses' ? 'warning' : 'success'"
                  variant="soft"
                  size="sm"
                  :label="item.status"
                  class="shrink-0 capitalize"
                />
              </div>
              <p class="mt-1 text-xs text-muted">
                {{ item.nama }} · {{ formatTanggal(item.created_at) }}
              </p>
            </div>
          </div>

          <p
            v-else
            class="px-5 py-8 text-center text-sm text-muted"
          >
            Belum ada pengaduan.
          </p>
        </UCard>
      </div>
    </div>
  </div>
</template>
