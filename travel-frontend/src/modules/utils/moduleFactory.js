/**
 * 模块工厂
 * 根据模块类型生成对应的 Store、组件和 API 调用代码
 */
class ModuleFactory {
  /**
   * 创建模块
   * @param {Object} config - 模块配置
   * @returns {Object} 模块对象，包含 store、components、api 等
   */
  static createModule(config) {
    const { type, name } = config;
    
    switch (type) {
      case 'static':
        return this.createStaticModule(config);
      case 'quasi':
        return this.createQuasiModule(config);
      case 'dynamic':
        return this.createDynamicModule(config);
      default:
        return this.createStaticModule(config);
    }
  }

  /**
   * 创建静态模块
   * @param {Object} config - 模块配置
   * @returns {Object} 静态模块对象
   */
  static createStaticModule(config) {
    const { name, fields, api, pollingInterval } = config;
    
    return {
      type: 'static',
      name,
      store: this.generateStaticStore(name, fields, api, pollingInterval),
      components: this.generateStaticComponents(name, fields),
      api: this.generateAPI(name, api),
      mockData: this.generateMockData(name, fields)
    };
  }

  /**
   * 创建准静态模块
   * @param {Object} config - 模块配置
   * @returns {Object} 准静态模块对象
   */
  static createQuasiModule(config) {
    const { name, fields, api, pollingInterval } = config;
    
    return {
      type: 'quasi',
      name,
      store: this.generateQuasiStore(name, fields, api, pollingInterval),
      components: this.generateQuasiComponents(name, fields),
      api: this.generateAPI(name, api),
      mockData: this.generateMockData(name, fields)
    };
  }

  /**
   * 创建动态模块
   * @param {Object} config - 模块配置
   * @returns {Object} 动态模块对象
   */
  static createDynamicModule(config) {
    const { name, fields, api } = config;
    
    return {
      type: 'dynamic',
      name,
      store: this.generateDynamicStore(name, fields, api),
      components: this.generateDynamicComponents(name, fields),
      api: this.generateAPI(name, api)
    };
  }

  /**
   * 生成静态模块的 Store
   * @param {string} name - 模块名称
   * @param {Array} fields - 模块字段
   * @param {Object} api - API 配置
   * @param {number} pollingInterval - 轮询间隔
   * @returns {string} Store 代码
   */
  static generateStaticStore(name, fields, api, pollingInterval) {
    const storeName = name.charAt(0).toUpperCase() + name.slice(1);
    const camelName = name.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
    
    return `import { defineStore } from 'pinia'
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
  ${this.generateMockDataArray(name, fields, 5)}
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
        ${pollingInterval} * 1000,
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
        console.error('获取${name}数据失败:', error)
      } finally {
        this.loading = false
      }
    }
  }
})
`;
  }

  /**
   * 生成准静态模块的 Store
   * @param {string} name - 模块名称
   * @param {Array} fields - 模块字段
   * @param {Object} api - API 配置
   * @param {number} pollingInterval - 轮询间隔
   * @returns {string} Store 代码
   */
  static generateQuasiStore(name, fields, api, pollingInterval) {
    const storeName = name.charAt(0).toUpperCase() + name.slice(1);
    const camelName = name.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
    
    return `import { defineStore } from 'pinia'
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
  ${this.generateMockDataArray(name, fields, 5)}
]

export const use${storeName}Store = defineStore('${camelName}', {
  state: () => ({
    data: [],
    loading: false,
    pollingTaskKey: null
  }),
  
  actions: {
    async initialize() {
      // 尝试从缓存读取
      const cachedData = localStorage.getItem('${camelName}')
      if (cachedData) {
        try {
          this.data = JSON.parse(cachedData)
        } catch (error) {
          console.error('解析缓存数据失败:', error)
          this.data = mock${storeName}
        }
      } else {
        // 使用模拟数据
        this.data = mock${storeName}
      }
      // 启动轮询
      this.startPolling()
    },
    
    startPolling() {
      this.pollingTaskKey = pollingManager.register(
        '${camelName}',
        api.get${storeName},
        ${pollingInterval} * 1000,
        (response) => {
          if (response.code === 0) {
            this.data = response.data
            // 缓存数据
            localStorage.setItem('${camelName}', JSON.stringify(response.data))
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
          // 缓存数据
          localStorage.setItem('${camelName}', JSON.stringify(response.data))
        }
      } catch (error) {
        console.error('获取${name}数据失败:', error)
      } finally {
        this.loading = false
      }
    }
  }
})
`;
  }

  /**
   * 生成动态模块的 Store
   * @param {string} name - 模块名称
   * @param {Array} fields - 模块字段
   * @param {Object} api - API 配置
   * @returns {string} Store 代码
   */
  static generateDynamicStore(name, fields, api) {
    const storeName = name.charAt(0).toUpperCase() + name.slice(1);
    const camelName = name.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
    
    return `import { defineStore } from 'pinia'

// 模拟 API 函数
const api = {
  get${storeName}List: async () => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    return {
      code: 0,
      message: 'success',
      data: mock${storeName}List,
      timestamp: Date.now()
    }
  },
  
  create${storeName}: async (data) => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    return {
      code: 0,
      message: 'success',
      data: { id: Date.now(), ...data },
      timestamp: Date.now()
    }
  },
  
  update${storeName}: async (id, data) => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    return {
      code: 0,
      message: 'success',
      data: { id, ...data },
      timestamp: Date.now()
    }
  },
  
  delete${storeName}: async (id) => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    return {
      code: 0,
      message: 'success',
      data: null,
      timestamp: Date.now()
    }
  }
}

// 模拟数据
const mock${storeName}List = [
  ${this.generateMockDataArray(name, fields, 5)}
]

export const use${storeName}Store = defineStore('${camelName}', {
  state: () => ({
    list: [],
    currentItem: null,
    loading: false
  }),
  
  actions: {
    async fetchList() {
      this.loading = true
      try {
        const response = await api.get${storeName}List()
        if (response.code === 0) {
          this.list = response.data
        }
      } catch (error) {
        console.error('获取${name}列表失败:', error)
      } finally {
        this.loading = false
      }
    },
    
    async createItem(data) {
      this.loading = true
      try {
        const response = await api.create${storeName}(data)
        if (response.code === 0) {
          this.list.push(response.data)
          return response.data
        }
        return null
      } catch (error) {
        console.error('创建${name}失败:', error)
        return null
      } finally {
        this.loading = false
      }
    },
    
    async updateItem(id, data) {
      this.loading = true
      try {
        const response = await api.update${storeName}(id, data)
        if (response.code === 0) {
          const index = this.list.findIndex(item => item.id === id)
          if (index !== -1) {
            this.list[index] = response.data
          }
          return response.data
        }
        return null
      } catch (error) {
        console.error('更新${name}失败:', error)
        return null
      } finally {
        this.loading = false
      }
    },
    
    async deleteItem(id) {
      this.loading = true
      try {
        const response = await api.delete${storeName}(id)
        if (response.code === 0) {
          this.list = this.list.filter(item => item.id !== id)
          return true
        }
        return false
      } catch (error) {
        console.error('删除${name}失败:', error)
        return false
      } finally {
        this.loading = false
      }
    }
  }
})
`;
  }

  /**
   * 生成静态模块的组件
   * @param {string} name - 模块名称
   * @param {Array} fields - 模块字段
   * @returns {Object} 组件代码
   */
  static generateStaticComponents(name, fields) {
    const storeName = name.charAt(0).toUpperCase() + name.slice(1);
    const camelName = name.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
    
    return {
      list: `
<template>
  <div class="${name}-list">
    <div v-if="loading" class="loading-state">
      <div v-for="i in 3" :key="i" class="skeleton-card"></div>
    </div>
    <div v-else class="card-grid">
      <div v-for="item in data" :key="item.id" class="card">
        <img :src="item.image" :alt="item.name" class="card-image">
        <div class="card-content">
          <h3 class="card-title">{{ item.name }}</h3>
          ${fields.includes('price') ? '<div class="card-price">¥{{ item.price }}</div>' : ''}
          ${fields.includes('rating') ? '<div class="card-rating">⭐ {{ item.rating }}</div>' : ''}
          ${fields.includes('tags') ? '<div class="card-tags"><span v-for="tag in item.tags" :key="tag" class="tag">{{ tag }}</span></div>' : ''}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { use${storeName}Store } from './${camelName}Store'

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
.${name}-list {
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
      `
    };
  }

  /**
   * 生成准静态模块的组件
   * @param {string} name - 模块名称
   * @param {Array} fields - 模块字段
   * @returns {Object} 组件代码
   */
  static generateQuasiComponents(name, fields) {
    const storeName = name.charAt(0).toUpperCase() + name.slice(1);
    const camelName = name.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
    
    return {
      detail: `
<template>
  <div class="${name}-detail">
    <div v-if="loading" class="loading-state">
      <div class="skeleton-detail"></div>
    </div>
    <div v-else class="detail-content">
      <div class="image-section">
        <img :src="data.image" :alt="data.name" class="main-image">
      </div>
      <div class="info-section">
        <h1 class="title">{{ data.name }}</h1>
        ${fields.includes('rating') ? '<div class="rating">⭐ {{ data.rating }} ({{ data.reviewCount }} 评价)</div>' : ''}
        ${fields.includes('description') ? '<p class="description">{{ data.description }}</p>' : ''}
        ${fields.includes('tags') ? '<div class="tags"><span v-for="tag in data.tags" :key="tag" class="tag">{{ tag }}</span></div>' : ''}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { use${storeName}Store } from './${camelName}Store'

const store = use${storeName}Store()
const loading = ref(false)
const data = ref({})

onMounted(async () => {
  await store.initialize()
  data.value = store.data[0] || {}
  loading.value = store.loading
})

onUnmounted(() => {
  store.stopPolling()
})
</script>

<style scoped>
.${name}-detail {
  padding: 20px;
}

.loading-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 500px;
}

.skeleton-detail {
  width: 100%;
  max-width: 800px;
  height: 500px;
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

.detail-content {
  max-width: 1200px;
  margin: 0 auto;
}

.image-section {
  margin-bottom: 24px;
}

.main-image {
  width: 100%;
  height: 400px;
  object-fit: cover;
  border-radius: 24px;
}

.info-section {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 24px;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: white;
  margin-bottom: 16px;
}

.rating {
  font-size: 16px;
  color: #fbbf24;
  margin-bottom: 16px;
}

.description {
  font-size: 16px;
  color: #fed7aa;
  line-height: 1.6;
  margin-bottom: 24px;
}

.tags {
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
      `
    };
  }

  /**
   * 生成动态模块的组件
   * @param {string} name - 模块名称
   * @param {Array} fields - 模块字段
   * @returns {Object} 组件代码
   */
  static generateDynamicComponents(name, fields) {
    const storeName = name.charAt(0).toUpperCase() + name.slice(1);
    const camelName = name.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
    
    return {
      list: `
<template>
  <div class="${name}-list">
    <div class="list-header">
      <h2>${storeName}</h2>
      <button class="add-btn" @click="showAddForm = true">添加</button>
    </div>
    <div v-if="loading" class="loading-state">
      <div v-for="i in 3" :key="i" class="skeleton-card"></div>
    </div>
    <div v-else class="item-list">
      <div v-for="item in list" :key="item.id" class="item-card">
        <div class="item-info">
          <h3 class="item-name">{{ item.name }}</h3>
          ${fields.includes('status') ? '<div class="item-status">{{ item.status }}</div>' : ''}
          ${fields.includes('createdAt') ? '<div class="item-date">{{ item.createdAt }}</div>' : ''}
        </div>
        <div class="item-actions">
          <button class="edit-btn" @click="editItem(item)">编辑</button>
          <button class="delete-btn" @click="deleteItem(item.id)">删除</button>
        </div>
      </div>
    </div>
    <!-- 添加/编辑表单 -->
    <div v-if="showAddForm || editingItem" class="form-modal">
      <div class="form-content">
        <h3>{{ editingItem ? '编辑' : '添加' }}${storeName}</h3>
        <form @submit.prevent="saveItem">
          ${fields.map(field => `
            <div class="form-group">
              <label>${field}</label>
              <input type="text" v-model="formData.${field}" />
            </div>
          `).join('')}
          <div class="form-actions">
            <button type="button" class="cancel-btn" @click="showAddForm = false; editingItem = null">取消</button>
            <button type="submit" class="save-btn">保存</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { use${storeName}Store } from './${camelName}Store'

const store = use${storeName}Store()
const loading = ref(false)
const list = ref([])
const showAddForm = ref(false)
const editingItem = ref(null)
const formData = ref({})

onMounted(async () => {
  await store.fetchList()
  list.value = store.list
  loading.value = store.loading
})

const editItem = (item) => {
  editingItem.value = item
  formData.value = { ...item }
}

const deleteItem = async (id) => {
  if (confirm('确定要删除吗？')) {
    const success = await store.deleteItem(id)
    if (success) {
      list.value = store.list
    }
  }
}

const saveItem = async () => {
  if (editingItem.value) {
    const success = await store.updateItem(editingItem.value.id, formData.value)
    if (success) {
      list.value = store.list
      editingItem.value = null
    }
  } else {
    const newItem = await store.createItem(formData.value)
    if (newItem) {
      list.value = store.list
      showAddForm.value = false
      formData.value = {}
    }
  }
}
</script>

<style scoped>
.${name}-list {
  padding: 20px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.list-header h2 {
  font-size: 24px;
  color: white;
}

.add-btn {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 8px 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.add-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(249, 115, 22, 0.4);
}

.loading-state {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.skeleton-card {
  height: 100px;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 16px;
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

.item-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.item-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 16px;
  padding: 16px;
  transition: all 0.3s ease;
}

.item-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(249, 115, 22, 0.3);
}

.item-info {
  flex: 1;
}

.item-name {
  font-size: 18px;
  font-weight: 600;
  color: white;
  margin-bottom: 8px;
}

.item-status {
  font-size: 14px;
  color: #fbbf24;
  margin-bottom: 4px;
}

.item-date {
  font-size: 12px;
  color: #d4a373;
}

.item-actions {
  display: flex;
  gap: 8px;
}

.edit-btn, .delete-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.edit-btn {
  background: rgba(255, 200, 150, 0.2);
  color: #fed7aa;
  border: 1px solid rgba(255, 200, 150, 0.25);
}

.delete-btn {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.25);
}

.edit-btn:hover, .delete-btn:hover {
  transform: translateY(-2px);
}

.form-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.form-content {
  background: rgba(30, 20, 15, 0.9);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 24px;
  width: 90%;
  max-width: 500px;
}

.form-content h3 {
  font-size: 20px;
  color: white;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  font-size: 14px;
  color: #fed7aa;
  margin-bottom: 8px;
}

.form-group input {
  width: 100%;
  padding: 10px;
  background: rgba(255, 200, 150, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  color: white;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.cancel-btn, .save-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-btn {
  background: rgba(255, 200, 150, 0.2);
  color: #fed7aa;
  border: 1px solid rgba(255, 200, 150, 0.25);
}

.save-btn {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
}

.cancel-btn:hover, .save-btn:hover {
  transform: translateY(-2px);
}
</style>
      `
    };
  }

  /**
   * 生成 API 调用代码
   * @param {string} name - 模块名称
   * @param {Object} api - API 配置
   * @returns {string} API 代码
   */
  static generateAPI(name, api) {
    const storeName = name.charAt(0).toUpperCase() + name.slice(1);
    
    return `import axios from 'axios'

const api = {
  // 获取${name}列表
  get${storeName}List: async (params = {}) => {
    try {
      const response = await axios.get('${api.list}', { params })
      return response.data
    } catch (error) {
      console.error('获取${name}列表失败:', error)
      throw error
    }
  },
  
  // 获取${name}详情
  get${storeName}Detail: async (id) => {
    try {
      const response = await axios.get('${api.detail.replace('{id}', ':id')}'.replace(':id', id))
      return response.data
    } catch (error) {
      console.error('获取${name}详情失败:', error)
      throw error
    }
  },
  
  // 创建${name}
  create${storeName}: async (data) => {
    try {
      const response = await axios.post('${api.list}', data)
      return response.data
    } catch (error) {
      console.error('创建${name}失败:', error)
      throw error
    }
  },
  
  // 更新${name}
  update${storeName}: async (id, data) => {
    try {
      const response = await axios.put('${api.detail.replace('{id}', ':id')}'.replace(':id', id), data)
      return response.data
    } catch (error) {
      console.error('更新${name}失败:', error)
      throw error
    }
  },
  
  // 删除${name}
  delete${storeName}: async (id) => {
    try {
      const response = await axios.delete('${api.detail.replace('{id}', ':id')}'.replace(':id', id))
      return response.data
    } catch (error) {
      console.error('删除${name}失败:', error)
      throw error
    }
  }
}

export default api
`;
  }

  /**
   * 生成模拟数据
   * @param {string} name - 模块名称
   * @param {Array} fields - 模块字段
   * @returns {string} 模拟数据代码
   */
  static generateMockData(name, fields) {
    return `// 模拟${name}数据
export const mock${name.charAt(0).toUpperCase() + name.slice(1)} = [
  ${this.generateMockDataArray(name, fields, 5)}
];
`;
  }

  /**
   * 生成模拟数据数组
   * @param {string} name - 模块名称
   * @param {Array} fields - 模块字段
   * @param {number} count - 数据数量
   * @returns {string} 模拟数据数组代码
   */
  static generateMockDataArray(name, fields, count) {
    const items = [];
    for (let i = 1; i <= count; i++) {
      const item = {};
      fields.forEach(field => {
        switch (field) {
          case 'id':
            item[field] = `id${i}`;
            break;
          case 'name':
            item[field] = `${name.charAt(0).toUpperCase() + name.slice(1)} ${i}`;
            break;
          case 'image':
            item[field] = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${name}%20${i}%2C%20scenic%20view%2C%20warm%20colors&image_size=landscape_16_9`;
            break;
          case 'price':
            item[field] = Math.floor(Math.random() * 1000) + 100;
            break;
          case 'rating':
            item[field] = (Math.random() * 2 + 3).toFixed(1);
            break;
          case 'reviewCount':
            item[field] = Math.floor(Math.random() * 1000) + 100;
            break;
          case 'tags':
            item[field] = ['标签1', '标签2', '标签3'];
            break;
          case 'description':
            item[field] = `这是${name} ${i}的详细描述，包含了相关的信息和特点。`;
            break;
          case 'status':
            item[field] = ['pending', 'ongoing', 'completed', 'refund'][Math.floor(Math.random() * 4)];
            break;
          case 'createdAt':
            item[field] = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString();
            break;
          case 'updatedAt':
            item[field] = new Date().toISOString();
            break;
          default:
            item[field] = `${field} ${i}`;
        }
      });
      items.push(JSON.stringify(item, null, 2));
    }
    return items.join(',\n  ');
  }
}

export default ModuleFactory;