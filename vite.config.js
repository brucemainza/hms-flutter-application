import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path' // 🔑 Import the 'path' module

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss()],resolve: {
    alias: {
      // 🔑 ADD THIS ALIAS RESOLUTION
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
