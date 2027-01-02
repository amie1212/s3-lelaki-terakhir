import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Group project v1.1 · Setup lead 2417175
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'CampusEats · s3-lelaki-terakhir',
        short_name: 'CampusEats',
        description: 'Pre-order food from IIUM mahallah shops.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#00685e',
        background_color: '#f7f8fa',
        icons: [
          { src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/icons/maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Precache: every built file, so the app shell opens offline
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        // Any page URL (/vendor/abc, /orders) opens offline from index.html...
        navigateFallback: '/index.html',
        // ...except /__/auth/ (Firebase Hosting): Google sign-in needs the network
        navigateFallbackDenylist: [/^\/__\//],
        // Each urlPattern is copied into sw.js as text: write it in full.
        // The FIRST route that matches wins, so member routes come first.
        runtimeCaching: [
          // ── Feature: Queue estimator · owner 2417175 ──
          {
            urlPattern: ({ url }) => url.pathname === '/data/queue.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'queue-data' },
          },

          // ── Feature: Promotions · owner 2412833 ──
          {
            urlPattern: ({ url }) => url.pathname === '/data/promos.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'promos-data' },
          },

          // ── Feature: Favourites · owner 2416229 ──
          {
            urlPattern: ({ url }) => url.pathname === '/data/favourites.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'favourites-data' },
          },

          // ── Feature: Ratings and reviews · owner 2417045 ──
          {
            urlPattern: ({ url }) => url.pathname === '/data/ratings.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'ratings-data' },
          },

          // ── Feature: Order chat · owner 2418497 ──
          // My quick replies file: show the saved copy at once, update it in the background.
          {
            urlPattern: ({ url }) => url.pathname === '/data/order-chat.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'order-chat-data' },
          },
          // ── App: menu photos (links to other sites) · Setup lead ──
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'menu-images',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
})
