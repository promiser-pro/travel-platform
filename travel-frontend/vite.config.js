import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { execSync } from 'child_process'
import os from 'os'
import { resolve } from 'path'

// 直接定义配置
const config = {
  frontend: {
    port: process.env.VITE_PORT ? parseInt(process.env.VITE_PORT) : 3006, // 前端服务端口，优先从环境变量读取
    apiBaseUrl: 'http://localhost:8082/api' // 后端服务端口
  }
};

// 检查端口是否被占用
function checkPort(port) {
  try {
    const platform = os.platform();
    let command;
    
    if (platform === 'win32') {
      // Windows系统
      command = `netstat -ano | findstr :${port}`;
    } else {
      // macOS/Linux系统
      command = `lsof -i :${port}`;
    }
    
    execSync(command, { stdio: 'ignore' });
    return true; // 端口被占用
  } catch (error) {
    return false; // 端口未被占用
  }
}

// 尝试关闭占用端口的进程
function tryCloseProcess(port) {
  try {
    const platform = os.platform();
    let command;
    
    if (platform === 'win32') {
      // Windows系统
      const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
      const pidMatch = output.match(/LISTENING\s+(\d+)$/m);
      if (pidMatch) {
        const pid = pidMatch[1];
        execSync(`taskkill /F /PID ${pid}`);
        return true;
      }
    } else {
      // macOS/Linux系统
      const output = execSync(`lsof -i :${port}`, { encoding: 'utf8' });
      const pidMatch = output.match(/\s+(\d+)\s+/);
      if (pidMatch) {
        const pid = pidMatch[1];
        execSync(`kill -9 ${pid}`);
        return true;
      }
    }
    return false;
  } catch (error) {
    return false;
  }
}

// 直接使用3001端口
const PORT = 3001;

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  // 移除强制设置 DEV 环境变量，让 Vite 自动处理

  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: PORT,
    strictPort: true, // 严格使用指定端口
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      },
      '/uploads': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      }
    },
    historyApiFallback: true,
    // 启用热更新
    hmr: true,
    // 增加服务器超时时间
    timeout: 60000,
    // 启动时显示端口信息
    onListening: (server) => {
      const address = server.address();
      console.log(`前端服务已启动，运行在 http://localhost:${address.port}/`);
    }
  },
  build: {
    target: 'es2015',
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.error', 'console.warn', 'console.info', 'console.debug']
      },
      output: {
        comments: false
      }
    },
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['vue', 'vue-router'],
          element: ['element-plus', '@element-plus/icons-vue'],
          common: ['axios']
        },
        // 优化输出
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
        generatedCode: {
          constBindings: true
        }
      }
    },
    cssCodeSplit: true,
    sourcemap: false,
    chunkSizeWarningLimit: 500,
    // 启用gzip压缩
    brotliSize: true,
    // 预加载和预缓存
    manifest: true,
    // 启用持久化缓存
    cacheDir: 'node_modules/.vite_cache',
    // 优化资源加载
    assetsInlineLimit: 4096 // 小于4kb的资源内联
  },
  // 优化依赖
  optimizeDeps: {
    include: ['vue', 'vue-router', 'element-plus', '@element-plus/icons-vue', 'axios'],
    exclude: []
  }
})