import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // (pre-render): the entry JS/CSS use STABLE filenames (assets/app. js, assets/app.
        entryFileNames: 'assets/app.js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          // The entry CSS (from src/index.css) gets the stable name;
          // every other asset keeps its content hash.
          if (assetInfo.name === 'index.css') return 'assets/app.css'
          return 'assets/[name]-[hash][extname]'
        },
      },
    },
  },
})
