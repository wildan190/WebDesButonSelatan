// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxt/content',
    '@nuxt/image',
    '@nuxt/test-utils/module',
    '@atoms-studio/nuxt-swiftsearch'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  // Situs hanya menggunakan tema terang (tanpa dark mode).
  colorMode: {
    preference: 'light',
    fallback: 'light'
  },

  ui: {
    eslint: {
      rules: {
        'no-unknown-classes': 'error',
        'no-conflicting-classes': 'error',
        'no-palette-colors': 'error'
      }
    }
  },

  // Kredensial database disesuaikan dengan permintaan: MySQL root tanpa password.
  // Nilai dapat ditimpa melalui environment variable (NUXT_DB_HOST, NUXT_DB_USER, dst).
  runtimeConfig: {
    db: {
      host: '127.0.0.1',
      port: '3306',
      user: 'root',
      password: '',
      name: 'sistem_desa'
    },
    // Object storage S3-compatible (Neva Objects). Nilai dibaca dari .env (AWS_*),
    // dan tetap dapat ditimpa lewat environment variable NUXT_S3_* saat produksi.
    s3: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      region: process.env.AWS_DEFAULT_REGION || 'us-east-1',
      bucket: process.env.AWS_BUCKET || '',
      endpoint: process.env.AWS_ENDPOINT || '',
      forcePathStyle: process.env.AWS_USE_PATH_STYLE_ENDPOINT === 'true'
    },
    sessionCookie: 'sid_desa',
    sessionTtlSeconds: 60 * 60 * 8,

    // URL publik situs untuk keperluan SEO (canonical, Open Graph, sitemap).
    // Diisi lewat env `NUXT_PUBLIC_SITE_URL`, mis. https://desa.example.id
    // Bila kosong, URL diambil dari origin permintaan saat runtime.
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || ''
    }
  },

  compatibilityDate: '2026-06-30',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
