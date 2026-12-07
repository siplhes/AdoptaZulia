import { defineNuxtConfig } from 'nuxt/config'
import tailwindcss from '@tailwindcss/vite'
import 'dotenv/config'

// Derive the public Blob host from the read-write token when not explicitly provided.
// Token format: vercel_blob_rw_<storeId>_<secret>
const blobStoreId =
  process.env.BLOB_STORE_ID ||
  process.env.BLOB_READ_WRITE_TOKEN?.match(/^vercel_blob_rw_([a-z\d]+)_[a-z\d]+$/i)?.[1]?.toLowerCase()
const blobPublicHostname =
  process.env.BLOB_PUBLIC_HOSTNAME ||
  (blobStoreId ? `${blobStoreId}.public.blob.vercel-storage.com` : undefined)

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',

  devtools: { enabled: false },
  ssr: true,

  experimental: {
    typescriptPlugin: true,
    extractAsyncDataHandlers: true,
  },

  modules: [
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxt/image',
    '@nuxt/scripts',
    '@nuxt/test-utils',
    '@nuxtjs/color-mode',
    'nuxt-vuefire',
    'nuxt-booster',
  ],

  css: ['~/assets/css/tailwind.css'],

  runtimeConfig: {
    blobReadWriteToken: process.env.BLOB_READ_WRITE_TOKEN,
    blobStoreId: process.env.BLOB_STORE_ID,
    cronSecret: process.env.CRON_SECRET,
    autonomaClientId: process.env.AUTONOMA_CLIENT_ID,
    autonomaClientSecret: process.env.AUTONOMA_CLIENT_SECRET,
    instagramAccessToken: process.env.INSTAGRAM_ACCESS_TOKEN,
    instagramBusinessId: process.env.INSTAGRAM_BUSINESS_ID,
    cerebrasApiKey: process.env.CEREBRAS_API_KEY,
    public: {
      recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY,
      baseUrl: process.env.BASE_URL,
      firebase: {
        apiKey: process.env.FIREBASE_API_KEY,
        authDomain: process.env.FIREBASE_AUTH_DOMAIN,
        projectId: process.env.FIREBASE_PROJECT_ID,
        appId: process.env.FIREBASE_APP_ID,
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
        measurementId: process.env.FIREBASE_MEASUREMENT_ID,
        databaseURL: process.env.FIREBASE_DATABASE_URL,
      },
      adminEmails: process.env.ADMIN_EMAILS,
    },
  },

  vuefire: {
    auth: {
      enabled: true,
      modularAuth: true,
    },
    config: {
      apiKey: process.env.FIREBASE_API_KEY,
      authDomain: process.env.FIREBASE_AUTH_DOMAIN,
      projectId: process.env.FIREBASE_PROJECT_ID,
      appId: process.env.FIREBASE_APP_ID,
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
      measurementId: process.env.FIREBASE_MEASUREMENT_ID,
      databaseURL: process.env.FIREBASE_DATABASE_URL,
    },
    admin: {
      // AQUÍ ESTÁ LA CLAVE:
      // Si existe la variable, la parseamos. Si no, undefined (para evitar error en build)
      serviceAccount: process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON
        ? JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON)
        : undefined,
    },
  },

  plugins: ['~/plugins/firebase.ts'],
  tailwindcss: {
    exposeConfig: true,
  },
  app: {
    head: {
      htmlAttrs: {
        lang: 'es',
      },
      title: 'Adopta Zulia',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'dns-prefetch', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'dns-prefetch', href: 'https://fonts.gstatic.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' },
        { rel: 'dns-prefetch', href: 'https://www.adoptazulia.org.ve' },
        ...(blobPublicHostname
          ? [
              { rel: 'dns-prefetch', href: `https://${blobPublicHostname}` },
              { rel: 'preconnect', href: `https://${blobPublicHostname}` },
            ]
          : []),
      ],
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'Content-Security-Policy',
          content:
            process.env.NODE_ENV === 'production'
              ? "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://www.googletagmanager.com https://www.google-analytics.com https://*.vercel-analytics.com https://*.vercel-insights.com https://*.vercel-scripts.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https: blob:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://firebaseio.com https://*.firebaseio.com https://www.google-analytics.com https://*.vercel-analytics.com https://*.vercel-insights.com https://*.blob.vercel-storage.com; frame-src 'self' https://www.paypal.com; object-src 'none';"
              : "default-src 'self' 'unsafe-inline' 'unsafe-eval' *",
        },
      ],
    },
  },
  image: {
    provider: 'ipx',
    quality: 80,
    domains: [
      blobPublicHostname,
      'img.youtube.com',
      'i.vimeocdn.com',
      'vimeocdn.com',
    ].filter(Boolean) as string[],
    format: ['webp', 'avif', 'jpg'],
    alias: {
      youtube: 'https://img.youtube.com',
      vimeo: 'https://i.vimeocdn.com',
    },
    sharp: {
      // Suppress Sharp binary warnings for Vercel
      concurrency: 1,
      onDemand: true,
    },
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      chunkSizeWarningLimit: 2000,
    },
  },
  fonts: {
    families: [
      {
        name: 'Inter',
        provider: 'google',
      },
      {
        name: 'Bricolage Grotesque',
        provider: 'google',
      },
    ],
    defaults: {
      weights: [400, 500, 600, 700],
      styles: ['normal'],
      subsets: ['latin'],
      preload: true,
      fallbacks: {
        'sans-serif': ['system-ui', 'Arial'],
      },
    },
  },

  booster: {
    disableNuxtFontaine: true,
    detection: {
      performance: true,
      browserSupport: true,
    },
  },

  nitro: {
    compressPublicAssets: true,
    routeRules: {
      '/_nuxt/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
      '/_ipx/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
      '/img/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
      '/**': {
        headers: {
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'SAMEORIGIN',
          'X-XSS-Protection': '1; mode=block',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
        },
      },
    },
  },
})
