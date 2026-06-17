<template>
  <div class="checklist-container">
    <div class="checklist-card" :class="{ expanded: isExpanded }">
      <div class="card-header" @click="toggleExpand">
        <div class="header-content">
          <span class="checklist-icon">📋</span>
          <h3 class="checklist-title">出发前必备清单</h3>
        </div>
        <span class="expand-icon" :class="{ rotated: isExpanded }">{{ isExpanded ? '▲' : '▼' }}</span>
      </div>
      
      <div v-if="isExpanded" class="checklist-content">
        <div class="checklist-grid">
          <div 
            v-for="item in checklistItems" 
            :key="item.id"
            class="checklist-item"
          >
            <div class="checkbox-wrapper">
              <input 
                type="checkbox" 
                :id="'check-' + item.id"
                v-model="item.checked"
                @change="saveChecklist"
              >
              <label :for="'check-' + item.id" class="checkbox-label">
                <span class="checkbox-line"></span>
                <span class="checkbox-check" v-if="item.checked">✓</span>
              </label>
            </div>
            <div class="item-content">
              <span class="item-name">{{ item.name }}</span>
              <span class="item-desc">{{ item.description }}</span>
            </div>
          </div>
        </div>
        
        <div class="checklist-actions">
          <button class="action-button" @click="checkAll">全选</button>
          <button class="action-button" @click="uncheckAll">全不选</button>
          <button class="action-button" @click="resetChecklist">重置</button>
        </div>
        
        <div class="completion-status">
          <span class="status-text">已完成 {{ completedCount }} / {{ checklistItems.length }} 项</span>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: completionPercentage + '%' }"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const isExpanded = ref(false)
const checklistItems = ref([
  {
    id: 1,
    name: '身份证/护照',
    description: '随身携带，确保有效期',
    checked: false
  },
  {
    id: 2,
    name: '钱包/银行卡',
    description: '现金和信用卡都要准备',
    checked: false
  },
  {
    id: 3,
    name: '手机/充电器',
    description: '带上充电宝和转换插头',
    checked: false
  },
  {
    id: 4,
    name: '衣物',
    description: '根据目的地天气准备',
    checked: false
  },
  {
    id: 5,
    name: '洗漱用品',
    description: '牙刷、牙膏、毛巾等',
    checked: false
  },
  {
    id: 6,
    name: '药品',
    description: '常用药和急救药品',
    checked: false
  },
  {
    id: 7,
    name: '相机',
    description: '记录美好瞬间',
    checked: false
  },
  {
    id: 8,
    name: '攻略/地图',
    description: '提前规划行程',
    checked: false
  }
])

const completedCount = computed(() => {
  return checklistItems.value.filter(item => item.checked).length
})

const completionPercentage = computed(() => {
  return (completedCount.value / checklistItems.value.length) * 100
})

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
}

const saveChecklist = () => {
  try {
    localStorage.setItem('travelChecklist', JSON.stringify(checklistItems.value))
  } catch (error) {
    console.error('保存清单失败:', error)
  }
}

const loadChecklist = () => {
  try {
    const saved = localStorage.getItem('travelChecklist')
    if (saved) {
      checklistItems.value = JSON.parse(saved)
    }
  } catch (error) {
    console.error('加载清单失败:', error)
  }
}

const checkAll = () => {
  checklistItems.value.forEach(item => {
    item.checked = true
  })
  saveChecklist()
}

const uncheckAll = () => {
  checklistItems.value.forEach(item => {
    item.checked = false
  })
  saveChecklist()
}

const resetChecklist = () => {
  checklistItems.value.forEach(item => {
    item.checked = false
  })
  saveChecklist()
  isExpanded.value = false
}

onMounted(() => {
  loadChecklist()
})
</script>

<style scoped>
.checklist-container {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 1000;
  max-width: 320px;
}

.checklist-card {
  border: 1.5px solid #e67e22;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(230, 126, 34, 0.2);
  transition: all 0.3s ease;
}

.checklist-card:hover {
  box-shadow: 0 6px 25px rgba(230, 126, 34, 0.3);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  cursor: pointer;
  background: transparent;
  border-bottom: 1px dashed #e67e22;
  transition: background 0.2s;
}

.card-header:hover {
  background: rgba(230, 126, 34, 0.05);
}

.header-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.checklist-icon {
  font-size: 20px;
}

.checklist-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.expand-icon {
  font-size: 12px;
  color: #e67e22;
  transition: transform 0.3s ease;
}

.expand-icon.rotated {
  transform: rotate(180deg);
}

.checklist-content {
  padding: 20px;
  max-height: 400px;
  overflow-y: auto;
}

.checklist-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.checklist-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.checklist-item:last-child {
  border-bottom: none;
}

.checkbox-wrapper {
  position: relative;
  margin-top: 2px;
}

.checkbox-wrapper input[type="checkbox"] {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
}

.checkbox-label {
  display: block;
  position: relative;
  padding-left: 28px;
  cursor: pointer;
  user-select: none;
  width: 20px;
  height: 20px;
}

.checkbox-line {
  position: absolute;
  top: 0;
  left: 0;
  height: 20px;
  width: 20px;
  border: 2px solid #e67e22;
  border-radius: 4px;
  background: transparent;
  transition: all 0.2s;
}

.checkbox-wrapper:hover .checkbox-line {
  border-color: #d35400;
  background: rgba(230, 126, 34, 0.1);
}

.checkbox-wrapper input[type="checkbox"]:checked + .checkbox-label .checkbox-line {
  background: #e67e22;
  border-color: #e67e22;
}

.checkbox-check {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 12px;
  font-weight: bold;
  opacity: 0;
  transition: opacity 0.2s;
}

.checkbox-wrapper input[type="checkbox"]:checked + .checkbox-label .checkbox-check {
  opacity: 1;
}

.item-content {
  flex: 1;
}

.item-name {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
}

.item-desc {
  display: block;
  font-size: 12px;
  color: #666;
  line-height: 1.4;
}

.checklist-actions {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.action-button {
  padding: 6px 12px;
  border: 1px solid #e67e22;
  background: transparent;
  color: #e67e22;
  font-size: 12px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.action-button:hover {
  background: #e67e22;
  color: white;
  transform: translateY(-1px);
}

.completion-status {
  margin-top: 16px;
}

.status-text {
  display: block;
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
  text-align: right;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
  border: 1px solid #e67e22;
}

.progress-fill {
  height: 100%;
  background: #e67e22;
  transition: width 0.3s ease;
  border-radius: 2px;
}

/* 响应式 */
@media (max-width: 768px) {
  .checklist-container {
    bottom: 20px;
    right: 20px;
    left: 20px;
    max-width: none;
  }
  
  .checklist-card {
    border-radius: 8px;
  }
}
</style>