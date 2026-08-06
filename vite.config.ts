import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
    // Vite's default binds IPv6 loopback only, which fails on Windows when the
    // browser resolves `localhost` to 127.0.0.1. Binding all interfaces fixes
    // that and puts the app on the LAN, so a phone can scan the demo QR code.
    host: true,
  },
  build: {
    // App modules are already route-split via React.lazy. Grouping the heavy,
    // rarely-changing libraries into their own chunks keeps them in long-lived
    // cache entries instead of riding along with the app bundle.
    rolldownOptions: {
      output: {
        advancedChunks: {
          groups: [
            { name: 'charts', test: /node_modules[\\/](recharts|d3-|victory-)/ },
            { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)/ },
            { name: 'icons', test: /node_modules[\\/]lucide-react/ },
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)/ },
            { name: 'vendor', test: /node_modules/ },
          ],
        },
      },
    },
    chunkSizeWarningLimit: 700,
  },
})
