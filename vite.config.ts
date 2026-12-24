import { cloudflare } from '@cloudflare/vite-plugin'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

/** Pure rules and arithmetic. Everything else needs a page to run in, which is slow to set up. */
const LOGIC = [
  'src/{theory,audio}/**/*.test.ts',
  'src/state/{explorer,route,url}.test.ts',
  'src/neck/geometry.test.ts',
  'src/learn/course.test.ts',
  'src/practice/practice.test.ts',
]

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // A new version is fetched in the background and used from the next visit, never mid-practice.
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Signing in passes through here, and must reach the server instead of getting the app's page.
        navigateFallbackDenylist: [/^\/api\//],
      },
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
    // Runs the Worker and a local database next to the app. Tests bring their own.
    ...(process.env.VITEST ? [] : [cloudflare()]),
  ],
  test: {
    // Image export reads stylesheets as text, which are otherwise blank in tests.
    css: { include: [/\.css\?raw/] },
    projects: [
      { extends: true, test: { name: 'logic', environment: 'node', include: LOGIC } },
      { extends: true, test: { name: 'screens', environment: 'jsdom', include: ['src/**/*.test.{ts,tsx}'], exclude: LOGIC } },
      { extends: true, test: { name: 'server', environment: 'node', include: ['worker/**/*.test.ts'] } },
    ],
  },
})
