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
      includeAssets: ['favicon.svg', '.well-known/jwks.json', '.well-known/revocation-list.json'],
      manifest: {
        name: 'Goshen Christian Commerce & Stewardship Portal',
        short_name: 'Goshen Portal',
        description:
          'Local-first Christian commerce, Eight Pillars certification, offline Ed25519 QR verification, and Matthew 18 conciliation.',
        theme_color: '#13315c',
        background_color: '#f8f6f1',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,json,jpg,png}'],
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
