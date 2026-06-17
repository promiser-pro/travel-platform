import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 3000, // 设置为3000端口
    strictPort: true, // 严格使用指定端口
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  },
  build: {
    // 构建优化
    target: 'es2015',
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    },
    // 代码分割
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['vue', 'vue-router', 'element-plus'],
          axios: ['axios'],
          echarts: ['echarts']
        }
      }
    },
    // 资源压缩
    cssCodeSplit: true,
    sourcemap: false
  },
  // 静态资源优化
  optimizeDeps: {
    include: ['vue', 'vue-router', 'element-plus', 'axios', 'echarts']
  }
})