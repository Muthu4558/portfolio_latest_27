import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Prepare every 3D package when the dev server starts. Without this, Vite can discover one
  // while the page is loading, and the 3D scene fails until you refresh.
  optimizeDeps: {
    include: [
      'react-router-dom',
      'three',
      'three/examples/jsm/objects/Water.js',
      'three/examples/jsm/loaders/FontLoader.js',
      'three/examples/jsm/geometries/TextGeometry.js',
      '@react-three/fiber',
      '@react-three/drei',
    ],
  },
  resolve: { dedupe: ['react', 'react-dom', 'three', '@react-three/fiber'] },
  server: {
    // While developing, calls to /api go to the backend.
    proxy: { '/api': 'http://localhost:8000' },
  },
  build: { chunkSizeWarningLimit: 1100 },
})
