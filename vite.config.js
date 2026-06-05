import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(rootDir, 'index.html'),
        signupStep1: resolve(rootDir, 'signup-step1.html'),
        signupStep2: resolve(rootDir, 'signup-step2.html'),
        signupStep3: resolve(rootDir, 'signup-step3.html'),
        excel: resolve(rootDir, 'excel.html'),
      },
    },
  },
})
