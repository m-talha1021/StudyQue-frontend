import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Round 228 (pre-render): the entry JS/CSS use STABLE filenames
        // (assets/app.js, assets/app.css) so the prerendered HTML files
        // can reference them across builds. Only the entry is stable —
        // lazy chunks stay content-hashed and immutable, and the entry
        // is rebuilt every deploy so its chunk references are current.
        // vercel.json serves these two files with max-age=0 (never
        // immutable), and the service worker never caches them.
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
