import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => ({
  // Relative asset URLs let the site run from any GitHub Pages subpath.
  base: './',
  plugins: [
    react(),
    mode !== 'android' && VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['ghost.svg', 'favicon.ico', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Party Games',
        short_name: 'Party Games',
        description: 'Imposter, Charades and more party games for friends on one phone.',
        theme_color: '#100e25',
        background_color: '#100e25',
        display: 'standalone',
        orientation: 'any',
        start_url: './',
        scope: './',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache the whole app (fonts included) so it plays offline. YouTube music stays online-only.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallback: 'index.html',
        // Let a new release replace the saved copy at once. The plugin only sets these itself when it
        // injects the registration script; without them a returning visitor stays on the old version.
        skipWaiting: true,
        clientsClaim: true,
        // Character Draft portraits are fetched, not bundled. Keep the ones this device has seen.
        runtimeCaching: [{
          urlPattern: /^https:\/\/(cdn\.jsdelivr\.net\/gh\/akabab\/superhero-api@|s4\.anilist\.co\/file\/anilistcdn\/character\/)/,
          handler: 'CacheFirst',
          options: {
            cacheName: 'character-portraits',
            expiration: { maxEntries: 800, purgeOnQuotaError: true },
            cacheableResponse: { statuses: [200] },
          },
        }],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
  },
}))
