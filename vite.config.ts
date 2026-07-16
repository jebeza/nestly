import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico'],
      devOptions: {
        enabled: true,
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
      workbox: {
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
