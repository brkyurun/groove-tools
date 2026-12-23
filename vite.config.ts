import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // A new version is fetched in the background and used from the next visit, never mid-practice.
      registerType: 'autoUpdate',
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] },
      manifest: {
        name: 'Groove Tools',
        short_name: 'Groove Tools',
        description: 'Scale shapes across the guitar neck, worked out for your tuning.',
        theme_color: '#17201e',
        background_color: '#17201e',
        display: 'standalone',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    // Image export reads stylesheets as text, which are otherwise blank in tests.
    css: { include: [/\.css\?raw/] },
  },
})
