import { resolve } from 'path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        modernCorporate: resolve(__dirname, 'modern-corporate.html'),
        techFirst: resolve(__dirname, 'tech-first.html'),
        infoHub: resolve(__dirname, 'info-hub.html'),
      },
    },
  },
})
