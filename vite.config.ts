import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import photoStudio from './tools/photo-studio.plugin.mjs'

export default defineConfig({
  // photoStudio — müvəqqəti dev aləti (məhsul fotolarının hazırlanması), build-ə təsiri yoxdur
  plugins: [react(), photoStudio()],
  server: { proxy: { '/api/Inquiries': { target: 'http://caspianglobaltrading.runasp.net', changeOrigin: true } } },
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        // three.js yalnız 3D olan səhifələrdə yüklənir; React/GSAP ayrıca, uzunmüddətli keşlənir
        manualChunks(id) {
          if (id.includes('preload-helper')) return 'react'
          if (!id.includes('node_modules')) return
          if (/node_modules\/three\//.test(id)) return 'three'
          if (/@react-three|three-stdlib|troika|maath|meshline|camera-controls|zustand|its-fine|suspend-react|react-reconciler/.test(id)) return 'r3f'
          if (/gsap/.test(id)) return 'gsap'
          if (/react-router|@remix-run/.test(id)) return 'router'
          if (/\/react\/|\/react-dom\/|\/scheduler\//.test(id)) return 'react'
          if (/@babel\/runtime/.test(id)) return 'react'
        },
      },
    },
  },
})
