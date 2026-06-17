<template>
  <div class="favorite-view">
    <h2 class="section-title">
      <span class="title-line"></span>
      我的收藏
      <span class="title-line"></span>
    </h2>
    
    <!-- 收藏列表 -->
    <div class="favorite-grid" v-if="favorites.length > 0">
      <div 
        v-for="item in favorites" 
        :key="item.id" 
        class="line-card favorite-card"
        :class="{ 'heart-beat': item.isBeating }"
      >
        <div class="corner-decoration top-left"></div>
        <div class="corner-decoration top-right"></div>
        <div class="corner-decoration bottom-left"></div>
        <div class="corner-decoration bottom-right"></div>
        
        <div class="favorite-image">
          <div class="image-frame">
            <img :src="item.product.image" :alt="item.product.name" />
          </div>
          <button 
            class="favorite-btn" 
            @click="toggleFavorite(item.id)"
            :class="{ active: true }"
          >
            <span class="heart-icon">
              <span class="heart-inner"></span>
              <span class="heart-outer"></span>
            </span>
          </button>
        </div>
        
        <div class="favorite-info">
          <h3 class="product-name">{{ item.product.name }}</h3>
          <p class="product-desc">{{ item.product.description }}</p>
          <div class="product-price">
            ¥{{ item.product.price }}
          </div>
        </div>
        
        <div class="favorite-actions">
          <button class="grid-btn detail-btn" @click="viewDetail(item.product.id)">
            <span class="btn-text">查看详情</span>
          </button>
          <button class="grid-btn remove-btn" @click="removeFavorite(item.id)">
            <span class="btn-text">取消收藏</span>
          </button>
        </div>
      </div>
    </div>
    
    <!-- 空状态 -->
    <div class="empty-state" v-else>
      <div class="empty-icon">🧳</div>
      <p>暂无收藏</p>
      <button class="grid-btn explore-btn" @click="goExplore">
        <span class="btn-text">去探索</span>
      </button>
    </div>
    
    <!-- Toast提示 -->
    <div v-if="toast.show" class="line-toast" :class="toast.type">
      <div class="toast-border"></div>
      <span class="toast-text">{{ toast.message }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useFavoriteStore } from '../../stores/favorite'

const favoriteStore = useFavoriteStore()

// 响应式数据
const favorites = ref([])

// Toast
const toast = ref({
  show: false,
  message: '',
  type: 'success'
})

const showToast = (message, type = 'success') => {
  toast.value = { show: true, message, type }
  setTimeout(() => {
    toast.value.show = false
  }, 3000)
}

// 模拟收藏数据
const mockFavorites = [
  {
    id: 1,
    product: {
      id: 101,
      name: '北京三日游',
      description: '故宫+长城+颐和园经典路线',
      price: 1280,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20Forbidden%20City%20tourist%20attraction%2C%20line%20art%2C%20outline%20style&image_size=square'
    },
    isBeating: false
  },
  {
    id: 2,
    product: {
      id: 102,
      name: '上海迪士尼乐园',
      description: '一日游门票+快速通行证',
      price: 680,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Disneyland%20castle%2C%20line%20art%2C%20outline%20style&image_size=square'
    },
    isBeating: false
  },
  {
    id: 3,
    product: {
      id: 103,
      name: '杭州西湖一日游',
      description: '西湖+灵隐寺+宋城',
      price: 880,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hangzhou%20West%20Lake%20scenic%20view%2C%20line%20art%2C%20outline%20style&image_size=square'
    },
    isBeating: false
  }
]

// 方法
const toggleFavorite = (id) => {
  const item = favorites.value.find(f => f.id === id)
  if (item) {
    item.isBeating = true
    setTimeout(() => {
      item.isBeating = false
    }, 1000)
  }
}

const removeFavorite = async (id) => {
  try {
    // 模拟移除收藏
    await new Promise(resolve => setTimeout(resolve, 500))
    favorites.value = favorites.value.filter(item => item.id !== id)
    showToast('已取消收藏')
  } catch (error) {
    console.error('取消收藏失败:', error)
    showToast('取消收藏失败，请重试', 'error')
  }
}

const viewDetail = (productId) => {
  // 跳转到产品详情页
  showToast(`跳转到产品 ${productId} 详情页`)
}

const goExplore = () => {
  // 跳转到首页或产品列表
  window.location.href = '/'
}

// 生命周期
onMounted(() => {
  // 加载收藏数据
  if (favoriteStore.favorites.length > 0) {
    favorites.value = favoriteStore.favorites
  } else {
    favorites.value = mockFavorites
  }
})
</script>

<style scoped>
/* 基础变量 */
:root {
  --line-primary: #e67e22;
  --line-hover: #d35400;
  --line-light: #f39c12;
  --text-dark: #333;
  --text-mid: #666;
  --text-light: #999;
  --bg-body: #fef7e8;
  --error: #e74c3c;
  --success: #27ae60;
}

.favorite-view {
  color: var(--text-dark);
}

/* 线条卡片 - 三重边框 */
.line-card {
  position: relative;
  background: transparent;
  border: 1.5px solid var(--line-primary);
  border-radius: 16px;
  padding: 24px;
  transition: all 0.3s ease;
}

.line-card::before {
  content: '';
  position: absolute;
  top: 6px;
  left: 6px;
  right: 6px;
  bottom: 6px;
  border: 1px dashed var(--line-light);
  border-radius: 12px;
  pointer-events: none;
}

.line-card::after {
  content: '';
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  bottom: 10px;
  border: 1px dotted var(--line-primary);
  border-radius: 10px;
  pointer-events: none;
}

/* 四角装饰 */
.corner-decoration {
  position: absolute;
  width: 20px;
  height: 20px;
  border-color: var(--line-primary);
  border-style: solid;
  border-width: 0;
  z-index: 1;
}

.corner-decoration.top-left {
  top: -1px;
  left: -1px;
  border-top-width: 2px;
  border-left-width: 2px;
  border-radius: 16px 0 0 0;
}

.corner-decoration.top-right {
  top: -1px;
  right: -1px;
  border-top-width: 2px;
  border-right-width: 2px;
  border-radius: 0 16px 0 0;
}

.corner-decoration.bottom-left {
  bottom: -1px;
  left: -1px;
  border-bottom-width: 2px;
  border-left-width: 2px;
  border-radius: 0 0 0 16px;
}

.corner-decoration.bottom-right {
  bottom: -1px;
  right: -1px;
  border-bottom-width: 2px;
  border-right-width: 2px;
  border-radius: 0 0 16px 0;
}

/* 标题 */
.section-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  font-size: 24px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 32px;
}

.title-line {
  flex: 1;
  height: 1px;
  background: repeating-linear-gradient(90deg, var(--line-primary), var(--line-primary) 8px, transparent 8px, transparent 16px);
  max-width: 100px;
}

/* 收藏网格 */
.favorite-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
}

/* 收藏卡片 */
.favorite-card {
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.favorite-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 30px rgba(230, 126, 34, 0.1);
  border-color: var(--line-hover);
}

.favorite-card:hover::before {
  border-color: var(--line-hover);
}

/* 心跳动画 */
.favorite-card.heart-beat {
  animation: heartBeat 1s ease-in-out;
}

@keyframes heartBeat {
  0% {
    transform: scale(1);
  }
  14% {
    transform: scale(1.3);
  }
  28% {
    transform: scale(1);
  }
  42% {
    transform: scale(1.3);
  }
  70% {
    transform: scale(1);
  }
}

/* 图片区域 */
.favorite-image {
  position: relative;
  margin-bottom: 20px;
}

.image-frame {
  width: 100%;
  height: 200px;
  border: 1.5px solid var(--line-primary);
  border-radius: 12px;
  overflow: hidden;
  position: relative;
}

.image-frame::before {
  content: '';
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border: 1px dashed var(--line-light);
  border-radius: 8px;
  pointer-events: none;
}

.favorite-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 收藏按钮 - 双线心形 */
.favorite-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 40px;
  height: 40px;
  background: transparent;
  border: none;
  cursor: pointer;
  z-index: 2;
}

.heart-icon {
  position: relative;
  display: inline-block;
  width: 24px;
  height: 24px;
  transition: all 0.3s ease;
}

.heart-outer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: 
    linear-gradient(45deg, transparent 45%, var(--line-primary) 45%),
    linear-gradient(135deg, transparent 45%, var(--line-primary) 45%),
    linear-gradient(90deg, transparent 50%, var(--line-primary) 50%);
  background-size: 50% 50%;
  background-position: top left, top right, top center;
  background-repeat: no-repeat;
  clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
  border: 2px dashed var(--line-primary);
  border-radius: 50% 50% 0 0;
  transform: rotate(-45deg);
  transition: all 0.3s ease;
}

.heart-inner {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  background: var(--line-primary);
  clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
  transform: rotate(-45deg);
  transition: all 0.3s ease;
}

.favorite-btn:hover .heart-icon {
  transform: scale(1.2);
}

.favorite-btn.active .heart-inner {
  background: var(--error);
}

.favorite-btn.active .heart-outer {
  border-color: var(--error);
  background: 
    linear-gradient(45deg, transparent 45%, var(--error) 45%),
    linear-gradient(135deg, transparent 45%, var(--error) 45%),
    linear-gradient(90deg, transparent 50%, var(--error) 50%);
}

/* 信息区域 */
.favorite-info {
  margin-bottom: 20px;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 8px;
  line-height: 1.4;
}

.product-desc {
  font-size: 14px;
  color: var(--text-mid);
  margin-bottom: 12px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-price {
  font-size: 18px;
  font-weight: 600;
  color: var(--line-primary);
  margin-bottom: 16px;
}

/* 操作按钮 */
.favorite-actions {
  display: flex;
  gap: 12px;
}

/* 网格按钮 - 交叉斜线 */
.grid-btn {
  position: relative;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  color: var(--line-primary);
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(230, 126, 34, 0.1) 4px, rgba(230, 126, 34, 0.1) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(230, 126, 34, 0.05) 4px, rgba(230, 126, 34, 0.05) 8px);
  border: 1.5px solid var(--line-primary);
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  border-radius: 8px;
  flex: 1;
}

.grid-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 1px dashed var(--line-light);
  margin: 2px;
  pointer-events: none;
  border-radius: 6px;
}

.grid-btn:hover {
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(230, 126, 34, 0.2) 3px, rgba(230, 126, 34, 0.2) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(230, 126, 34, 0.1) 3px, rgba(230, 126, 34, 0.1) 6px);
  transform: rotate(1deg);
}

.grid-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-text {
  position: relative;
  z-index: 1;
}

.detail-btn {
  color: #fff;
  background: 
    repeating-linear-gradient(45deg, var(--line-primary), var(--line-primary) 4px, var(--line-hover) 4px, var(--line-hover) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255, 255, 255, 0.1) 4px, rgba(255, 255, 255, 0.1) 8px);
}

.detail-btn:hover {
  background: 
    repeating-linear-gradient(45deg, var(--line-hover), var(--line-hover) 3px, var(--line-primary) 3px, var(--line-primary) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(255, 255, 255, 0.15) 3px, rgba(255, 255, 255, 0.15) 6px);
}

.remove-btn {
  color: var(--error);
  border-color: var(--error);
}

.remove-btn:hover {
  background: rgba(231, 76, 60, 0.1);
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px 20px;
  color: var(--text-light);
}

.empty-icon {
  font-size: 80px;
  margin-bottom: 24px;
  opacity: 0.6;
}

.empty-state p {
  font-size: 18px;
  color: var(--text-mid);
  margin-bottom: 32px;
}

.explore-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 32px;
  font-size: 15px;
}

/* Toast */
.line-toast {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 16px 32px;
  background: var(--bg-body);
  border: 1.5px solid var(--line-primary);
  border-radius: 8px;
  z-index: 2000;
  animation: slideDown 0.3s ease;
}

.line-toast.error {
  border-color: var(--error);
}

.toast-border {
  position: absolute;
  top: 3px;
  left: 3px;
  right: 3px;
  bottom: 3px;
  border: 1px dashed var(--line-light);
  border-radius: 5px;
  pointer-events: none;
}

.line-toast.error .toast-border {
  border-color: rgba(231, 76, 60, 0.5);
}

.toast-text {
  font-size: 14px;
  color: var(--text-dark);
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

/* 响应式 */
@media (max-width: 768px) {
  .favorite-grid {
    grid-template-columns: 1fr;
  }
  
  .line-card {
    padding: 20px;
  }
  
  .favorite-actions {
    flex-direction: column;
  }
  
  .grid-btn {
    width: 100%;
  }
}
</style>
