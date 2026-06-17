import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    coverage: {
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.js', 'src/**/*.vue'],
      exclude: ['src/main.js', 'src/router/**/*.js', 'src/services/index.js']
    },
    globals: true,
    setupFiles: ['./tests/setup.js']
  }
})