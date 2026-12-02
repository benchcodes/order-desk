import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Always use the same address. Browsers keep saved counts per origin, so
    // silently switching to port 5174 would look like the data was wiped.
    port: 5173,
    strictPort: true,
  },
})
