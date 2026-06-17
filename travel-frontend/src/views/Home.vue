<template>
  <div class="home">
    <!-- 英雄区 -->
    <section class="hero">
      <div class="hero-content">
        <h1 class="hero-title">探索未被驯服的风景</h1>
        <p class="hero-subtitle">定制你的梦想之旅 · 全球300+目的地</p>
        
        <!-- 搜索框 -->
        <div class="search-container">
          <div class="search-box">
            <input 
              type="text" 
              v-model="searchStore.keyword" 
              placeholder="想去哪里？目的地、景点或行程" 
              class="search-input"
              @keyup.enter="searchStore.performSearch()"
            >
          </div>
        </div>
      </div>
    </section>
    
    <!-- 智能推荐区 -->
    <RecommendSection 
      title="为你推荐"
      subtitle="根据您的偏好智能推荐"
      :count="8"
    />
    
    <!-- 热门目的地推荐 -->
    <section class="destinations">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">热门目的地推荐</h2>
          <p class="section-subtitle">探索全球令人惊叹的旅游胜地</p>
        </div>
        
        <!-- 热门标签 -->
        <div class="hot-tags">
          <span class="hot-tag" @click="handleTagClick('故宫')">故宫</span>
          <span class="hot-tag" @click="handleTagClick('长城')">长城</span>
          <span class="hot-tag" @click="handleTagClick('西湖')">西湖</span>
          <span class="hot-tag" @click="handleTagClick('冰岛')">冰岛</span>
          <span class="hot-tag" @click="handleTagClick('三亚')">三亚</span>
        </div>
        
        <div class="destinations-grid">
          <div 
            v-for="destination in destinations" 
            :key="destination.id"
            class="destination-card"
          >
            <div class="card-image">
              <img :src="destination.image" :alt="destination.name">
              <div class="image-overlay-line"></div>
            </div>
            <div class="card-content">
              <h3>{{ destination.name }}</h3>
              <p>{{ destination.region }}</p>
              <button class="card-btn" @click="navigateToDestination(destination.id)">查看详情</button>
            </div>
            <div class="card-favorite" @click="toggleFavorite(destination.id)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
    
    <!-- 中国旅游地图预览 -->
    <section class="map-preview">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">中国旅游地图</h2>
          <p class="section-subtitle">探索全国热门景点分布</p>
        </div>
        <div class="map-preview-container" @click="router.push('/china-map')">
          <div class="map-preview-hint">
            <p>🗺️ 点击进入全屏交互体验</p>
            <p>查看全国景点分布 | 悬停查看详情</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 页脚 -->
    <footer class="footer">
      <div class="container">
        <p>&copy; {{ new Date().getFullYear() }} 旅行家. 保留所有权利.</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSearchStore } from '../stores/search'
import RecommendSection from '@/components/RecommendSection.vue'

const router = useRouter()
const searchStore = useSearchStore()

const destinations = ref([
  { id: 1, name: '北京', region: '中国', image: 'https://picsum.photos/400/300?random=1' },
  { id: 2, name: '三亚', region: '中国', image: 'https://picsum.photos/400/300?random=2' },
  { id: 3, name: '成都', region: '中国', image: 'https://picsum.photos/400/300?random=3' },
  { id: 4, name: '上海', region: '中国', image: 'https://picsum.photos/400/300?random=4' }
])

const navigateToDestination = (id) => {
  router.push(`/destination/${id}`)
}

const toggleFavorite = (id) => {
  // 这里可以实现收藏功能的逻辑
  console.log('Toggle favorite for destination:', id)
}

const handleTagClick = (tag) => {
  searchStore.keyword = tag
  searchStore.performSearch()
}
</script>

<style scoped>
/* 英雄区 */
.hero {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 100px 0;
  text-align: center;
  color: white;
}

.hero-title {
  font-size: 48px;
  margin-bottom: 20px;
}

.hero-subtitle {
  font-size: 20px;
  margin-bottom: 40px;
  opacity: 0.9;
}

/* 搜索框 */
:root {
  --box-border: #ff3300;
  --box-border-focus: #ff0000;
  --box-shadow-glow: 0 0 0 3px rgba(255,51,0,0.3);
  --btn-bg: linear-gradient(135deg, #ff6600, #ff3300);
  --btn-hover-bg: linear-gradient(135deg, #ff3300, #cc0000);
  --tag-border: #ff6600;
  --tag-bg: rgba(255,102,0,0.1);
}

.search-container {
  max-width: 600px;
  margin: 0 auto;
  border: 2px solid var(--box-border);
  background: transparent;
  border-radius: 0;
  transition: all 0.2s;
}

.search-container:focus-within {
  border-color: var(--box-border-focus);
  border-width: 3px;
  box-shadow: var(--box-shadow-glow);
}

.search-input {
  width: 100%;
  padding: 15px 20px;
  border: none;
  border-bottom: 2px solid var(--box-border);
  background: transparent;
  font-size: 16px;
  color: white;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-bottom-color: var(--box-border-focus);
  border-bottom-width: 3px;
}

.search-input::placeholder {
  color: rgba(255,255,255,0.7);
}

/* 热门目的地 */
.destinations {
  padding: 80px 0;
  background: #f8f9fa;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.section-header {
  text-align: center;
  margin-bottom: 40px;
}

.section-title {
  font-size: 36px;
  margin-bottom: 10px;
}

.section-subtitle {
  color: #666;
}

/* 热门标签 */
.hot-tags {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin: 32px 0 0;
  flex-wrap: wrap;
}

.hot-tag {
  display: inline-block;
  padding: 6px 20px;
  border: 1.5px solid var(--tag-border);
  background: var(--tag-bg);
  color: #cc3300;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border-radius: 40px;
}

.hot-tag:hover {
  background: rgba(255,51,0,0.2);
  border-color: var(--box-border-focus);
  color: #ff0000;
  transform: scale(1.02);
}

/* 目的地网格 */
.destinations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 30px;
  margin-top: 40px;
}

.destination-card {
  position: relative;
  border: 1px solid #ddd;
  background: transparent;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  border-radius: 0;
  overflow: hidden;
}

.destination-card:hover {
  border-color: #000;
  border-width: 2px;
  box-shadow: none;
}

.destination-card .card-image {
  position: relative;
  border-bottom: 1px solid #eee;
  overflow: hidden;
}

.destination-card .card-image img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  display: block;
  filter: grayscale(0%);
  transition: filter 0.2s;
}

.destination-card:hover .card-image img {
  filter: grayscale(20%);
}

.destination-card .image-overlay-line {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  background: repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(0,0,0,0.02) 8px, rgba(0,0,0,0.02) 16px);
  opacity: 0;
  transition: opacity 0.2s;
}

.destination-card:hover .image-overlay-line {
  opacity: 1;
}

.destination-card .card-content {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.destination-card h3 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin: 0;
  border-left: 2px solid #333;
  padding-left: 10px;
  line-height: 1.3;
}

.destination-card p {
  color: #666;
  margin: 0;
  border-bottom: 1px dashed #eee;
  padding-bottom: 6px;
}

.destination-card .card-btn {
  border: 1px solid #333;
  background: transparent;
  color: #333;
  padding: 6px 12px;
  font-size: 14px;
  margin-top: 8px;
  align-self: flex-start;
  transition: all 0.2s;
  border-radius: 0;
  cursor: pointer;
}

.destination-card .card-btn:hover {
  border-width: 2px;
  border-color: #000;
  color: #000;
  background-image: repeating-linear-gradient(45deg, rgba(0,0,0,0.05) 0px, rgba(0,0,0,0.05) 3px, transparent 3px, transparent 6px);
}

.destination-card .card-favorite {
  position: absolute;
  top: 12px;
  right: 12px;
  cursor: pointer;
  z-index: 2;
}

.destination-card .card-favorite svg {
  width: 20px;
  height: 20px;
  stroke: #666;
  fill: none;
  stroke-width: 1.5;
  transition: all 0.2s;
}

.destination-card .card-favorite:hover svg {
  stroke: #000;
  transform: scale(1.1);
}

.destination-card .card-favorite.favorited svg {
  stroke: #d9534f;
  fill: #d9534f;
}

/* 页脚 */
.footer {
  background: #333;
  color: white;
  padding: 40px 0;
  text-align: center;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .hot-tags {
    gap: 12px;
  }
  
  .hot-tag {
    padding: 4px 16px;
    font-size: 12px;
  }
  
  .hero-title {
    font-size: 32px;
  }
  
  .destinations-grid {
    grid-template-columns: 1fr;
  }
}

/* 地图预览 */
.map-preview {
  padding: 80px 0;
  background: #fff;
}

.map-preview-container {
  position: relative;
  width: 100%;
  height: 400px;
  background: linear-gradient(135deg, #0a1a2a 0%, #1e3a5f 50%, #0a1a2a 100%);
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid rgba(58, 158, 255, 0.3);
}

.map-preview-container:hover {
  transform: scale(1.02);
  box-shadow: 0 10px 40px rgba(58, 158, 255, 0.3);
}

.map-preview-hint {
  text-align: center;
  color: #fff;
}

.map-preview-hint p {
  margin: 10px 0;
  font-size: 18px;
  font-weight: 500;
}

.map-preview-hint p:first-child {
  font-size: 24px;
  margin-bottom: 15px;
}
</style>
