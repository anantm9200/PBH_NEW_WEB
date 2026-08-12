import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'
import viteCompression from 'vite-plugin-compression'

export default defineConfig({
  plugins: [
    react(),
    ViteImageOptimizer({
      png: { quality: 80 },
      jpeg: { quality: 80 },
      jpg: { quality: 80 },
      webp: { quality: 80 },
    }),
    viteCompression({ algorithm: 'gzip', threshold: 1024 }),
    viteCompression({ algorithm: 'brotliCompress', threshold: 1024, ext: '.br' }),
  ],
  build: {
    rollupOptions: {
      output: {
        hoistTransitiveImports: false,
        manualChunks: (id) => {
          if (!id.includes('node_modules')) return;
          if (id.includes('@sanity') || id.includes('@portabletext') || id.includes('stega')) return 'vendor-sanity';
          if (id.includes('lucide-react')) return 'vendor-icons';
          if (id.includes('html2canvas') || id.includes('dompurify') || id.includes('purify')) return 'vendor-utils';
          if (id.includes('jspdf')) return 'vendor-jspdf';
          if (id.includes('exceljs')) return 'vendor-exceljs';
        },
      },
    },
    chunkSizeWarningLimit: 700,
  },
})
