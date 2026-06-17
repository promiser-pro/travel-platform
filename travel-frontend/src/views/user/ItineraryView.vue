<template>
  <div class="itinerary-view">
    <h2 class="section-title">
      <span class="title-line"></span>
      行程规划
      <span class="title-line"></span>
    </h2>
    
    <!-- 新建行程按钮 -->
    <div class="create-section">
      <button class="grid-btn create-btn" @click="createItinerary">
        <span class="btn-text">新建行程</span>
      </button>
    </div>
    
    <!-- 行程列表 -->
    <div class="itinerary-list" v-if="itineraries.length > 0">
      <div 
        v-for="itinerary in itineraries" 
        :key="itinerary.id" 
        class="line-card itinerary-card"
      >
        <div class="corner-decoration top-left"></div>
        <div class="corner-decoration top-right"></div>
        <div class="corner-decoration bottom-left"></div>
        <div class="corner-decoration bottom-right"></div>
        
        <!-- 行程标题 -->
        <div class="itinerary-header" @click="toggleItinerary(itinerary.id)">
          <h3 class="itinerary-title">{{ itinerary.title }}</h3>
          <div class="itinerary-meta">
            <span class="meta-item">{{ itinerary.days }}天</span>
            <span class="meta-item">{{ itinerary.startDate }} 至 {{ itinerary.endDate }}</span>
          </div>
          <div class="toggle-icon" :class="{ open: expandedItinerary === itinerary.id }">
            <span class="icon"></span>
          </div>
          <div class="header-line"></div>
        </div>
        
        <!-- 行程内容 -->
        <div class="itinerary-content" v-show="expandedItinerary === itinerary.id">
          <!-- 按天分组 -->
          <div 
            v-for="(day, index) in itinerary.daysArray" 
            :key="index"
            class="day-section"
          >
            <div class="day-header">
              <h4>第 {{ index + 1 }} 天</h4>
            </div>
            <div class="day-content">
              <!-- 产品卡片 -->
              <div 
                v-for="(product, productIndex) in day.products" 
                :key="product.id"
                class="product-card"
                draggable="true"
                @dragstart="onDragStart($event, itinerary.id, index, productIndex)"
                @dragover.prevent
                @drop="onDrop($event, itinerary.id, index, productIndex)"
              >
                <div class="product-info">
                  <h5>{{ product.name }}</h5>
                  <p>{{ product.description }}</p>
                  <div class="product-price">¥{{ product.price }}</div>
                </div>
                <button class="remove-btn" @click="removeProduct(itinerary.id, index, productIndex)">
                  ×
                </button>
              </div>
              
              <!-- 添加产品按钮 -->
              <button class="grid-btn add-product-btn" @click="addProduct(itinerary.id, index)">
                <span class="btn-text">添加产品</span>
              </button>
            </div>
          </div>
          
          <!-- 生成预览按钮 -->
          <div class="itinerary-actions">
            <button class="grid-btn preview-btn" @click="generatePreview(itinerary)">
              <span class="btn-text">生成预览</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 空状态 -->
    <div class="empty-state" v-else>
      <div class="empty-icon">🗓️</div>
      <p>暂无行程规划</p>
      <button class="grid-btn create-first-btn" @click="createItinerary">
        <span class="btn-text">创建第一个行程</span>
      </button>
    </div>
    
    <!-- 预览弹窗 -->
    <div v-if="showPreviewModal" class="modal-overlay" @click.self="showPreviewModal = false">
      <div class="line-modal preview-modal">
        <div class="corner-decoration top-left"></div>
        <div class="corner-decoration top-right"></div>
        <div class="corner-decoration bottom-left"></div>
        <div class="corner-decoration bottom-right"></div>
        
        <h3>{{ previewItinerary.title }} - 行程预览</h3>
        <div class="preview-content">
          <div class="preview-meta">
            <p>行程天数：{{ previewItinerary.days }}天</p>
            <p>时间：{{ previewItinerary.startDate }} 至 {{ previewItinerary.endDate }}</p>
            <p>总预算：¥{{ totalBudget }}</p>
          </div>
          <div class="preview-days">
            <div 
              v-for="(day, index) in previewItinerary.daysArray" 
              :key="index"
              class="preview-day"
            >
              <h4>第 {{ index + 1 }} 天</h4>
              <ul>
                <li v-for="product in day.products" :key="product.id">
                  {{ product.name }} - ¥{{ product.price }}
                </li>
              </ul>
            </div>
          </div>
        </div>
        <button class="grid-btn close-btn" @click="showPreviewModal = false">
          <span class="btn-text">关闭</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// 响应式数据
const itineraries = ref([])
const expandedItinerary = ref(null)
const showPreviewModal = ref(false)
const previewItinerary = ref({})

// 拖拽状态
const draggedItem = ref(null)

// 模拟行程数据
const mockItineraries = [
  {
    id: 1,
    title: '北京三日游',
    days: 3,
    startDate: '2026-05-01',
    endDate: '2026-05-03',
    daysArray: [
      {
        products: [
          {
            id: 101,
            name: '故宫',
            description: '中国明清两代的皇家宫殿',
            price: 60
          },
          {
            id: 102,
            name: '天安门广场',
            description: '世界上最大的城市广场',
            price: 0
          }
        ]
      },
      {
        products: [
          {
            id: 103,
            name: '长城',
            description: '中国古代伟大的防御工程',
            price: 120
          }
        ]
      },
      {
        products: [
          {
            id: 104,
            name: '颐和园',
            description: '中国古典园林',
            price: 40
          }
        ]
      }
    ]
  },
  {
    id: 2,
    title: '上海二日游',
    days: 2,
    startDate: '2026-05-10',
    endDate: '2026-05-11',
    daysArray: [
      {
        products: [
          {
            id: 201,
            name: '外滩',
            description: '上海的标志性景观',
            price: 0
          }
        ]
      },
      {
        products: [
          {
            id: 202,
            name: '上海迪士尼乐园',
            description: '主题乐园',
            price: 680
          }
        ]
      }
    ]
  }
]

// 计算属性
const totalBudget = computed(() => {
  let total = 0
  previewItinerary.value.daysArray?.forEach(day => {
    day.products?.forEach(product => {
      total += product.price
    })
  })
  return total
})

// 方法
const toggleItinerary = (id) => {
  expandedItinerary.value = expandedItinerary.value === id ? null : id
}

const createItinerary = () => {
  const newItinerary = {
    id: Date.now(),
    title: '新行程',
    days: 1,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    daysArray: [{
      products: []
    }]
  }
  itineraries.value.push(newItinerary)
  expandedItinerary.value = newItinerary.id
}

const addProduct = (itineraryId, dayIndex) => {
  const itinerary = itineraries.value.find(i => i.id === itineraryId)
  if (itinerary) {
    const newProduct = {
      id: Date.now(),
      name: '新景点',
      description: '请填写景点描述',
      price: 0
    }
    itinerary.daysArray[dayIndex].products.push(newProduct)
  }
}

const removeProduct = (itineraryId, dayIndex, productIndex) => {
  const itinerary = itineraries.value.find(i => i.id === itineraryId)
  if (itinerary) {
    itinerary.daysArray[dayIndex].products.splice(productIndex, 1)
  }
}

const generatePreview = (itinerary) => {
  previewItinerary.value = itinerary
  showPreviewModal.value = true
}

// 拖拽相关
const onDragStart = (event, itineraryId, dayIndex, productIndex) => {
  draggedItem.value = {
    itineraryId,
    dayIndex,
    productIndex
  }
  event.target.style.opacity = '0.5'
}

const onDrop = (event, itineraryId, dayIndex, productIndex) => {
  event.preventDefault()
  if (draggedItem.value) {
    const sourceItinerary = itineraries.value.find(i => i.id === draggedItem.value.itineraryId)
    const targetItinerary = itineraries.value.find(i => i.id === itineraryId)
    
    if (sourceItinerary && targetItinerary) {
      const draggedProduct = sourceItinerary.daysArray[draggedItem.value.dayIndex].products[draggedItem.value.productIndex]
      
      // 移除原位置的产品
      sourceItinerary.daysArray[draggedItem.value.dayIndex].products.splice(draggedItem.value.productIndex, 1)
      
      // 添加到新位置
      targetItinerary.daysArray[dayIndex].products.splice(productIndex, 0, draggedProduct)
    }
  }
  draggedItem.value = null
  event.target.style.opacity = '1'
}

// 生命周期
onMounted(() => {
  itineraries.value = mockItineraries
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

.itinerary-view {
  color: var(--text-dark);
}

/* 线条卡片 - 三重边框 */
.line-card {
  position: relative;
  background: transparent;
  border: 1.5px solid var(--line-primary);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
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

/* 新建行程按钮 */
.create-section {
  margin-bottom: 32px;
  text-align: right;
}

/* 网格按钮 - 交叉斜线 */
.grid-btn {
  position: relative;
  padding: 12px 24px;
  font-size: 15px;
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
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.grid-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 1px dashed var(--line-light);
  margin: 3px;
  pointer-events: none;
  border-radius: 6px;
}

.grid-btn:hover {
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(230, 126, 34, 0.2) 3px, rgba(230, 126, 34, 0.2) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(230, 126, 34, 0.1) 3px, rgba(230, 126, 34, 0.1) 6px);
  transform: rotate(1deg);
}

.btn-text {
  position: relative;
  z-index: 1;
}

.create-btn {
  color: #fff;
  background: 
    repeating-linear-gradient(45deg, var(--line-primary), var(--line-primary) 4px, var(--line-hover) 4px, var(--line-hover) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255, 255, 255, 0.1) 4px, rgba(255, 255, 255, 0.1) 8px);
}

.create-btn:hover {
  background: 
    repeating-linear-gradient(45deg, var(--line-hover), var(--line-hover) 3px, var(--line-primary) 3px, var(--line-primary) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(255, 255, 255, 0.15) 3px, rgba(255, 255, 255, 0.15) 6px);
}

/* 行程卡片 */
.itinerary-card {
  transition: all 0.3s ease;
}

.itinerary-card:hover {
  border-color: var(--line-hover);
}

/* 行程头部 */
.itinerary-header {
  cursor: pointer;
  position: relative;
  padding-bottom: 16px;
  margin-bottom: 20px;
}

.itinerary-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 8px;
}

.itinerary-meta {
  display: flex;
  gap: 24px;
  font-size: 14px;
  color: var(--text-mid);
  margin-bottom: 12px;
}

.toggle-icon {
  position: absolute;
  top: 0;
  right: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease;
}

.toggle-icon.open {
  transform: rotate(180deg);
}

.toggle-icon .icon {
  width: 12px;
  height: 12px;
  border: solid var(--line-primary);
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

/* 头部三重线 */
.header-line {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.header-line::before {
  content: '';
  height: 1px;
  background: var(--line-primary);
}

.header-line::after {
  content: '';
  height: 1px;
  background: repeating-linear-gradient(90deg, var(--line-light) 50%, transparent 50%);
  background-size: 8px 1px;
}

.header-line {
  background: linear-gradient(90deg, var(--line-primary) 30%, transparent 30%);
  background-size: 4px 1px;
}

/* 行程内容 */
.itinerary-content {
  transition: all 0.3s ease;
}

/* 天数分组 */
.day-section {
  margin-bottom: 24px;
  padding: 20px;
  border: 1px solid var(--line-light);
  border-radius: 12px;
  background: rgba(243, 156, 18, 0.05);
}

.day-header {
  margin-bottom: 16px;
}

.day-header h4 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-dark);
  position: relative;
  display: inline-block;
}

.day-header h4::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--line-primary);
}

/* 产品卡片 */
.product-card {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px;
  margin-bottom: 12px;
  border: 1.5px solid var(--line-light);
  border-radius: 8px;
  transition: all 0.3s ease;
  cursor: move;
}

.product-card:hover {
  border-color: var(--line-primary);
  background: rgba(230, 126, 34, 0.05);
}

.product-info {
  flex: 1;
}

.product-info h5 {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 4px;
}

.product-info p {
  font-size: 13px;
  color: var(--text-mid);
  margin-bottom: 8px;
  line-height: 1.4;
}

.product-price {
  font-size: 14px;
  font-weight: 600;
  color: var(--line-primary);
}

.remove-btn {
  width: 24px;
  height: 24px;
  background: transparent;
  border: 1.5px solid var(--error);
  border-radius: 50%;
  color: var(--error);
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 12px;
}

.remove-btn:hover {
  background: var(--error);
  color: #fff;
}

.add-product-btn {
  width: 100%;
  margin-top: 8px;
  font-size: 14px;
  padding: 10px;
}

/* 行程操作 */
.itinerary-actions {
  margin-top: 24px;
  text-align: center;
}

.preview-btn {
  padding: 12px 48px;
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

.create-first-btn {
  padding: 12px 48px;
  color: #fff;
  background: 
    repeating-linear-gradient(45deg, var(--line-primary), var(--line-primary) 4px, var(--line-hover) 4px, var(--line-hover) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255, 255, 255, 0.1) 4px, rgba(255, 255, 255, 0.1) 8px);
}

/* 预览弹窗 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.line-modal {
  position: relative;
  background: var(--bg-body);
  border: 1.5px solid var(--line-primary);
  border-radius: 16px;
  padding: 32px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
}

.line-modal::before {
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

.line-modal h3 {
  font-size: 20px;
  color: var(--text-dark);
  margin-bottom: 24px;
  text-align: center;
}

.preview-content {
  margin-bottom: 24px;
}

.preview-meta {
  margin-bottom: 24px;
  padding: 16px;
  border: 1px solid var(--line-light);
  border-radius: 8px;
  background: rgba(243, 156, 18, 0.05);
}

.preview-meta p {
  margin-bottom: 8px;
  font-size: 14px;
  color: var(--text-mid);
}

.preview-days {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.preview-day {
  padding: 16px;
  border: 1px solid var(--line-light);
  border-radius: 8px;
}

.preview-day h4 {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 12px;
}

.preview-day ul {
  list-style: none;
  padding: 0;
}

.preview-day li {
  font-size: 13px;
  color: var(--text-mid);
  margin-bottom: 4px;
  padding-left: 16px;
  position: relative;
}

.preview-day li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: var(--line-primary);
  font-weight: bold;
}

.close-btn {
  width: 100%;
  margin-top: 16px;
}

/* 响应式 */
@media (max-width: 768px) {
  .line-card {
    padding: 20px;
  }
  
  .itinerary-meta {
    flex-direction: column;
    gap: 8px;
  }
  
  .product-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .remove-btn {
    align-self: flex-end;
    margin-left: 0;
  }
  
  .create-section {
    text-align: center;
  }
}
</style>
