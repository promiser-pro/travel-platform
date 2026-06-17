import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';

// 简单的模块生成脚本
const moduleName = 'hotel_recommend';
const modulePath = path.join(process.cwd(), 'src', 'modules', moduleName);

// 读取配置文件
const configPath = path.join(modulePath, 'config.yaml');
if (!fs.existsSync(configPath)) {
  console.error(`配置文件不存在: ${configPath}`);
  process.exit(1);
}

const configContent = fs.readFileSync(configPath, 'utf8');
const config = yaml.load(configContent);
console.log('配置文件内容:', config);

// 创建必要的目录
const dirs = [
  path.join(modulePath, 'components'),
  path.join(modulePath, 'stores'),
  path.join(modulePath, 'api'),
  path.join(modulePath, 'mock')
];

dirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`创建目录: ${dir}`);
  }
});

// 生成 Store 文件
const storeName = moduleName.charAt(0).toUpperCase() + moduleName.slice(1);
const camelName = moduleName.replace(/_([a-z])/g, (g) => g[1].toUpperCase());

const storeContent = `import { defineStore } from 'pinia'
import pollingManager from '../../utils/PollingManager'

// 模拟 API 函数
const api = {
  get${storeName}: async () => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    return {
      code: 0,
      message: 'success',
      data: mock${storeName},
      timestamp: Date.now()
    }
  }
}

// 模拟数据
const mock${storeName} = [
  {
    id: "id1",
    name: "酒店推荐 1",
    image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%201%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9",
    price: 588,
    rating: "4.5",
    tags: ["标签1", "标签2", "标签3"]
  },
  {
    id: "id2",
    name: "酒店推荐 2",
    image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%202%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9",
    price: 688,
    rating: "4.8",
    tags: ["标签1", "标签2", "标签3"]
  },
  {
    id: "id3",
    name: "酒店推荐 3",
    image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%203%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9",
    price: 788,
    rating: "4.6",
    tags: ["标签1", "标签2", "标签3"]
  },
  {
    id: "id4",
    name: "酒店推荐 4",
    image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%204%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9",
    price: 888,
    rating: "4.9",
    tags: ["标签1", "标签2", "标签3"]
  },
  {
    id: "id5",
    name: "酒店推荐 5",
    image: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hotel%205%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9",
    price: 988,
    rating: "4.7",
    tags: ["标签1", "标签2", "标签3"]
  }
]

export const use${storeName}Store = defineStore('${camelName}', {
  state: () => ({
    data: [],
    loading: false,
    pollingTaskKey: null
  }),
  
  actions: {
    async initialize() {
      // 首次使用模拟数据
      this.data = mock${storeName}
      // 启动轮询
      this.startPolling()
    },
    
    startPolling() {
      this.pollingTaskKey = pollingManager.register(
        '${camelName}',
        api.get${storeName},
        ${config.pollingInterval || 7200} * 1000,
        (response) => {
          if (response.code === 0) {
            this.data = response.data
          }
        },
        {
          immediate: false
        }
      )
    },
    
    stopPolling() {
      if (this.pollingTaskKey) {
        pollingManager.unregister(this.pollingTaskKey)
        this.pollingTaskKey = null
      }
    },
    
    async fetchData() {
      this.loading = true
      try {
        const response = await api.get${storeName}()
        if (response.code === 0) {
          this.data = response.data
        }
      } catch (error) {
        console.error('获取${moduleName}数据失败:', error)
      } finally {
        this.loading = false
      }
    }
  }
})
`;

const storePath = path.join(modulePath, 'stores', `${camelName}Store.js`);
fs.writeFileSync(storePath, storeContent);
console.log(`生成 Store 文件: ${storePath}`);

// 生成组件文件
const componentContent = `
<template>
  <div class="${moduleName}-list">
    <div v-if="loading" class="loading-state">
      <div v-for="i in 3" :key="i" class="skeleton-card"></div>
    </div>
    <div v-else class="card-grid">
      <div v-for="item in data" :key="item.id" class="card">
        <img :src="item.image" :alt="item.name" class="card-image">
        <div class="card-content">
          <h3 class="card-title">{{ item.name }}</h3>
          <div class="card-price">¥{{ item.price }}</div>
          <div class="card-rating">⭐ {{ item.rating }}</div>
          <div class="card-tags"><span v-for="tag in item.tags" :key="tag" class="tag">{{ tag }}</span></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { use${storeName}Store } from './../stores/${camelName}Store'

const store = use${storeName}Store()
const loading = ref(false)
const data = ref([])

onMounted(async () => {
  await store.initialize()
  data.value = store.data
  loading.value = store.loading
})

onUnmounted(() => {
  store.stopPolling()
})
</script>

<style scoped>
.${moduleName}-list {
  padding: 20px;
}

.loading-state {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.skeleton-card {
  width: 300px;
  height: 200px;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
}

.card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 24px rgba(249, 115, 22, 0.3);
}

.card-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.card-content {
  padding: 16px;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: white;
  margin-bottom: 8px;
}

.card-price {
  font-size: 16px;
  font-weight: 600;
  color: #f97316;
  margin-bottom: 8px;
}

.card-rating {
  font-size: 14px;
  color: #fbbf24;
  margin-bottom: 8px;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  background: rgba(255, 200, 150, 0.2);
  color: #ffedd5;
  border-radius: 20px;
  padding: 4px 12px;
  font-size: 12px;
}
</style>
`;

const componentPath = path.join(modulePath, 'components', `${storeName}List.vue`);
fs.writeFileSync(componentPath, componentContent);
console.log(`生成组件文件: ${componentPath}`);

// 生成模块入口文件
const indexContent = `// ${moduleName} 模块入口
import { use${storeName}Store } from './stores/${camelName}Store'
import ${storeName}List from './components/${storeName}List.vue'

export {
  use${storeName}Store,
  ${storeName}List
};
`;

const indexPath = path.join(modulePath, 'index.js');
fs.writeFileSync(indexPath, indexContent);
console.log(`生成模块入口文件: ${indexPath}`);

console.log(`模块 ${moduleName} 生成成功！`);