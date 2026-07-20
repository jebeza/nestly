import { defineConfig, type Plugin } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// The dev server's Fast Refresh preamble is an inline <script>, which a strict
// CSP blocks. Only inject the CSP meta tag into the production build — the
// real enforcement in production comes from vercel.json's headers anyway.
function cspMetaTag(): Plugin {
  return {
    name: 'inject-csp-meta',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: {
            'http-equiv': 'Content-Security-Policy',
            content:
              "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self' https://*.supabase.co wss://*.supabase.co; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
          },
          injectTo: 'head-prepend',
        },
      ]
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    cspMetaTag(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico'],
      // injectManifest (a custom src/sw.ts merged with the precache list),
      // instead of Workbox's fully-generated service worker, so we can add
      // our own push/notificationclick listeners for task reminders.
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      devOptions: {
        enabled: true,
        type: 'module',
      },
      manifest: {
        name: 'Nestly — Tareas del hogar',
        short_name: 'Nestly',
        description: 'Organiza la limpieza y la lista de la compra con tu casa, sin registrarte.',
        theme_color: '#6a6fc8',
        background_color: '#f4f3f9',
        display: 'standalone',
        start_url: '/start',
        scope: '/',
        icons: [
          { src: '/icons/icon-any-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-any-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
