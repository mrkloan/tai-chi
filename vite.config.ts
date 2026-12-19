import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages serves project sites from https://<owner>.github.io/<repo>/,
// so the base path must match the repository name ('/tai-chi/').
// If a custom domain is configured later, change this back to '/'.
export default defineConfig({
  base: '/tai-chi/',
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Taï Chi Forms',
        short_name: 'Taï Chi',
        description: 'Catalog of Taï Chi forms to support the learning process',
        theme_color: '#B03A2E',
        background_color: '#FAFAF7',
        display: 'standalone',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Precache the whole app: shell, JSON data and icons → full offline support.
        globPatterns: ['**/*.{js,css,html,svg,png,json}'],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
  },
})
