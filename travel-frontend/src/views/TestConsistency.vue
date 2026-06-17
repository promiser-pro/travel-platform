<template>
  <div class="test-consistency">
    <div class="container">
      <h1 class="page-title">推荐系统数据一致性测试</h1>
      
      <div class="test-section">
        <h2 class="section-title">1. 推荐数据获取测试</h2>
        <button class="btn-primary" @click="testRecommendedData">获取推荐数据</button>
        <div v-if="recommendedData" class="data-result">
          <h3>推荐数据结果:</h3>
          <pre>{{ JSON.stringify(recommendedData, null, 2) }}</pre>
        </div>
      </div>
      
      <div class="test-section">
        <h2 class="section-title">2. 数据一致性检查</h2>
        <button class="btn-primary" @click="checkConsistency">检查数据一致性</button>
        <div v-if="consistencyResult" class="data-result">
          <h3>一致性检查结果:</h3>
          <pre>{{ JSON.stringify(consistencyResult, null, 2) }}</pre>
          <div v-if="!consistencyResult.consistent" class="alert alert-warning">
            ⚠️ 数据不一致，请检查推荐系统配置
          </div>
        </div>
      </div>
      
      <div class="test-section">
        <h2 class="section-title">3. 数据同步测试</h2>
        <button class="btn-primary" @click="syncData">同步推荐数据</button>
        <div v-if="syncResult" class="data-result">
          <h3>同步结果:</h3>
          <pre>{{ JSON.stringify(syncResult, null, 2) }}</pre>
        </div>
      </div>
      
      <div class="test-section">
        <h2 class="section-title">4. 缓存测试</h2>
        <button class="btn-primary" @click="testCache">测试缓存功能</button>
        <div v-if="cacheResult" class="data-result">
          <h3>缓存测试结果:</h3>
          <pre>{{ JSON.stringify(cacheResult, null, 2) }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import scenicSpotService from '../services/scenicSpotService.js'
import dataConsistencyService from '../services/dataConsistencyService.js'

const recommendedData = ref(null)
const consistencyResult = ref(null)
const syncResult = ref(null)
const cacheResult = ref(null)

// 测试推荐数据获取
const testRecommendedData = async () => {
  try {
    console.log('测试推荐数据获取...')
    const data = await scenicSpotService.getPopularScenicSpots(10)
    recommendedData.value = data
    console.log('推荐数据获取成功:', data)
  } catch (error) {
    console.error('测试推荐数据失败:', error)
  }
}

// 测试数据一致性检查
const checkConsistency = async () => {
  try {
    console.log('测试数据一致性检查...')
    const result = await dataConsistencyService.checkRecommendedDataConsistency()
    consistencyResult.value = result
    console.log('数据一致性检查结果:', result)
  } catch (error) {
    console.error('测试数据一致性失败:', error)
  }
}

// 测试数据同步
const syncData = async () => {
  try {
    console.log('测试数据同步...')
    const result = await dataConsistencyService.syncRecommendedData()
    syncResult.value = result
    console.log('数据同步结果:', result)
  } catch (error) {
    console.error('测试数据同步失败:', error)
  }
}

// 测试缓存功能
const testCache = () => {
  try {
    console.log('测试缓存功能...')
    const cachedDataStr = localStorage.getItem('cachedRecommendedSpots')
    let cachedData = null
    if (cachedDataStr) {
      cachedData = JSON.parse(cachedDataStr)
    }
    cacheResult.value = {
      hasCache: !!cachedData,
      cachedData: cachedData,
      currentTime: new Date().toISOString(),
      cacheExpired: cachedData ? (Date.now() > cachedData.expiry) : true
    }
    console.log('缓存测试结果:', cacheResult.value)
  } catch (error) {
    console.error('测试缓存失败:', error)
  }
}
</script>

<style scoped>
.test-consistency {
  min-height: 100vh;
  padding: 2rem 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.page-title {
  text-align: center;
  margin-bottom: 2rem;
  color: var(--text-primary);
}

.test-section {
  background: #fff;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: var(--shadow-sm);
}

.section-title {
  margin-bottom: 1rem;
  color: var(--text-primary);
  font-size: 1.25rem;
}

.btn-primary {
  background: var(--primary-color);
  color: #fff;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: background 0.3s;
}

.btn-primary:hover {
  background: var(--primary-hover);
}

.data-result {
  margin-top: 1rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 4px;
  overflow-x: auto;
}

.data-result pre {
  margin: 0;
  font-family: 'Courier New', Courier, monospace;
  font-size: 0.875rem;
  line-height: 1.5;
}

.alert {
  margin-top: 1rem;
  padding: 0.75rem;
  border-radius: 4px;
  font-size: 0.875rem;
}

.alert-warning {
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  color: #856404;
}
</style>