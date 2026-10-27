import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { existsSync } from 'node:fs'
import process from 'node:process'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      registerType: 'prompt',
      injectManifest: {
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024, // Límite de 4 MB
      },
      includeAssets: ['pwa-192x192.png', 'pwa-512x512.png'],
      manifest: {
        name: 'Fixly',
        short_name: 'Fixly',
        start_url: '/',
        scope: '/',
        description: 'Gestión de fraccionamientos residenciales',
        theme_color: '#1632A6',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],
  server: {
    host: '0.0.0.0',  // Cambiar de 'localhost' a '0.0.0.0' para Docker
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.API_PROXY_TARGET || (existsSync('/.dockerenv') ? 'http://host.docker.internal:8000' : 'http://127.0.0.1:8000'),
        changeOrigin: true,
        timeout: 30000,
        proxyTimeout: 30000,
      },
    },
    watch: {
      usePolling: true,  // Detecta cambios en volúmenes Docker
      interval: 100,     // Intervalo de sondeo para detectar cambios
    },
    hmr: {
      host: 'localhost',  // Asegura que HMR funcione correctamente dentro de Docker
      port: 5173,
    },
  },
})
