import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // SPA fallback: vercel.json + public/_redirects ensure /builder serves index.html on static hosts
})
