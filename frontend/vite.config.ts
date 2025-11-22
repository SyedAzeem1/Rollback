import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    allowedHosts: [
      'playwithsafety.preview.emergentagent.com',
      '.preview.emergentagent.com',
      'localhost',
    ],
  },
  preview: {
    port: 3000,
    host: true,
    allowedHosts: [
      'playwithsafety.preview.emergentagent.com',
      '.preview.emergentagent.com',
      'localhost',
    ],
  },
  define: {
    global: 'globalThis',
  },
})
