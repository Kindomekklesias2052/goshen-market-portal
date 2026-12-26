import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', '.well-known/jwks.json', '.well-known/revocation-list.json'],
      manifest: {
        name: 'Goshen Christian Commerce & Stewardship Portal',
        short_name: 'Goshen Market',
        description:
          'Local-first Christian commerce, Eight Pillars certification, offline Ed25519 QR verification, and Matthew 18 conciliation.',
        theme_color: '#0b1f3b',
        background_color: '#0b1f3b',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,svg,json,jpg,png,webp}'],
        runtimeCaching: [
          {
            urlPattern: /\/\.well-known\/(jwks|revocation-list)\.json$/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'goshen-trust-anchors',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
        ],
      },
    }),
  ],
});
