import { defineCollection, defineContentConfig, z } from '@nuxt/content'

/**
 * Koleksi konten yang dikelola melalui CMS (Nuxt Content).
 * Digunakan untuk konten informasi/dokumen publik yang bersifat editorial.
 */
export default defineContentConfig({
  collections: {
    informasi: defineCollection({
      type: 'page',
      source: 'informasi/**/*.md',
      schema: z.object({
        title: z.string(),
        description: z.string().optional(),
        kategori: z.string().optional(),
        tanggal: z.string().optional(),
        icon: z.string().optional()
      })
    })
  }
})
