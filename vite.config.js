import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    host: '0.0.0.0',  // Cambiar de 'localhost' a '0.0.0.0' para Docker
    port: 5173,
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