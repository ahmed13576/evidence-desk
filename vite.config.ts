import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'

// The desk is a second HTML entry. The starter pages (index.html, register.html) are not bundled; src/server.mjs keeps serving them as before.
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {outDir: 'dist', emptyOutDir: true, rolldownOptions: {input: {desk: 'desk.html'}}}
})
