<script setup lang="ts">
const route = useRoute()

const { data: unit } = await useFetch(`/api/bumdes/${route.params.slug}`)

if (!unit.value) {
  throw createError({ statusCode: 404, statusMessage: 'Unit BUMDes tidak ditemukan.' })
}

const item = computed(() => unit.value!)

const daftarProduk = computed(() =>
  (item.value.produk || '')
    .split('|')
    .map(p => p.trim())
    .filter(Boolean)
)

useSeo({
  judul: item.value.nama,
  deskripsi: item.value.deskripsi || item.value.nama,
  gambar: item.value.gambar,
  tipe: 'article'
})
</script>

<template>
  <div>
    <PageTitle
      :judul="item.nama"
      :breadcrumb="[{ label: 'Beranda', to: '/' }, { label: 'BUMDes', to: '/bumdes' }]"
    />

    <section class="py-12">
      <UContainer>
        <div class="grid gap-10 lg:grid-cols-3">
          <div class="lg:col-span-2">
            <div
              v-if="item.gambar"
              class="overflow-hidden rounded-xl border border-default"
            >
              <img
                :src="item.gambar"
                :alt="item.nama"
                class="max-h-[460px] w-full object-cover"
              >
            </div>
            <div
              v-else
              class="flex h-64 items-center justify-center rounded-xl border border-default bg-muted"
            >
              <UIcon
                name="i-lucide-store"
                class="size-16 text-primary/40"
              />
            </div>

            <UBadge
              v-if="item.bidang"
              color="primary"
              variant="soft"
              :label="item.bidang"
              class="mt-6"
            />

            <h1 class="mt-4 text-2xl font-bold text-highlighted sm:text-3xl">
              {{ item.nama }}
            </h1>

            <div
              v-if="item.deskripsi"
              class="mt-5 space-y-4 text-base leading-relaxed text-muted"
            >
              <p
                v-for="(paragraf, index) in item.deskripsi.split('\n').filter(Boolean)"
                :key="index"
              >
                {{ paragraf }}
              </p>
            </div>
          </div>

          <aside class="space-y-6">
            <div class="rounded-xl border border-default p-6">
              <h2 class="font-semibold text-highlighted">
                Informasi Unit Usaha
              </h2>
              <dl class="mt-4 space-y-3 text-sm">
                <div
                  v-if="item.bidang"
                  class="flex justify-between gap-3"
                >
                  <dt class="text-muted">
                    Bidang Usaha
                  </dt>
                  <dd class="text-right font-medium text-highlighted">
                    {{ item.bidang }}
                  </dd>
                </div>
                <div
                  v-if="item.pengelola"
                  class="flex justify-between gap-3"
                >
                  <dt class="text-muted">
                    Pengelola
                  </dt>
                  <dd class="text-right font-medium text-highlighted">
                    {{ item.pengelola }}
                  </dd>
                </div>
                <div
                  v-if="item.kontak"
                  class="flex justify-between gap-3"
                >
                  <dt class="text-muted">
                    Kontak
                  </dt>
                  <dd class="text-right font-medium text-highlighted">
                    {{ item.kontak }}
                  </dd>
                </div>
              </dl>
            </div>

            <div
              v-if="daftarProduk.length"
              class="rounded-xl border border-default p-6"
            >
              <h2 class="font-semibold text-highlighted">
                Produk & Layanan
              </h2>
              <ul class="mt-4 space-y-2">
                <li
                  v-for="produk in daftarProduk"
                  :key="produk"
                  class="flex items-center gap-2 text-sm text-muted"
                >
                  <UIcon
                    name="i-lucide-circle-check"
                    class="size-4 shrink-0 text-primary"
                  />
                  {{ produk }}
                </li>
              </ul>
            </div>

            <div class="rounded-xl border border-default bg-primary/5 p-6">
              <h2 class="font-semibold text-highlighted">
                Dukung BUMDes
              </h2>
              <p class="mt-2 text-sm text-muted">
                Dengan membeli produk dan menggunakan layanan BUMDes, Anda turut meningkatkan
                pendapatan asli desa dan kesejahteraan warga.
              </p>
              <UButton
                to="/kontak"
                color="primary"
                class="mt-4"
                icon="i-lucide-message-circle"
                block
              >
                Hubungi Kami
              </UButton>
            </div>
          </aside>
        </div>
      </UContainer>
    </section>
  </div>
</template>
