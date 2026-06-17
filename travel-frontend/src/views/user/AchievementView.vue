<template>
  <div class="achievement-view">
    <h2 class="section-title">
      <span class="title-line"></span>
      成就墙
      <span class="title-line"></span>
    </h2>
    
    <!-- 总进度 -->
    <div class="line-card progress-card">
      <div class="corner-decoration top-left"></div>
      <div class="corner-decoration top-right"></div>
      <div class="corner-decoration bottom-left"></div>
      <div class="corner-decoration bottom-right"></div>
      
      <h3 class="card-title">成就进度</h3>
      <div class="progress-container">
        <div class="progress-info">
          <span class="progress-text">{{ unlockedAchievements }} / {{ totalAchievements }}</span>
          <span class="progress-percent">{{ progressPercent }}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-track">
            <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
            <div class="progress-markers">
              <span class="marker" v-for="i in 10" :key="i"></span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 成就列表 -->
    <div class="achievement-grid">
      <div 
        v-for="achievement in achievements" 
        :key="achievement.id" 
        class="line-card achievement-card"
        :class="{ unlocked: achievement.unlocked }"
        @click="showAchievementDetail(achievement)"
      >
        <div class="corner-decoration top-left"></div>
        <div class="corner-decoration top-right"></div>
        <div class="corner-decoration bottom-left"></div>
        <div class="corner-decoration bottom-right"></div>
        
        <!-- 6层同心圆 -->
        <div class="achievement-icon">
          <div class="icon-ring ring-1"></div>
          <div class="icon-ring ring-2"></div>
          <div class="icon-ring ring-3"></div>
          <div class="icon-ring ring-4"></div>
          <div class="icon-ring ring-5"></div>
          <div class="icon-ring ring-6"></div>
          <div class="icon-content">{{ achievement.icon }}</div>
        </div>
        
        <div class="achievement-info">
          <h3 class="achievement-name">{{ achievement.name }}</h3>
          <p class="achievement-desc">{{ achievement.description }}</p>
          <div class="achievement-date" v-if="achievement.unlocked">
            获得时间：{{ achievement.unlockedAt }}
          </div>
        </div>
      </div>
    </div>
    
    <!-- 成就详情弹窗 -->
    <div v-if="showDetailModal" class="modal-overlay" @click.self="showDetailModal = false">
      <div class="line-modal detail-modal">
        <div class="corner-decoration top-left"></div>
        <div class="corner-decoration top-right"></div>
        <div class="corner-decoration bottom-left"></div>
        <div class="corner-decoration bottom-right"></div>
        
        <h3>{{ selectedAchievement.name }}</h3>
        <div class="modal-icon">
          <div class="icon-ring ring-1"></div>
          <div class="icon-ring ring-2"></div>
          <div class="icon-ring ring-3"></div>
          <div class="icon-content">{{ selectedAchievement.icon }}</div>
        </div>
        <p class="modal-desc">{{ selectedAchievement.description }}</p>
        <p class="modal-date" v-if="selectedAchievement.unlocked">
          获得时间：{{ selectedAchievement.unlockedAt }}
        </p>
        <button class="grid-btn close-btn" @click="showDetailModal = false">
          <span class="btn-text">关闭</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// 响应式数据
const achievements = ref([])
const showDetailModal = ref(false)
const selectedAchievement = ref({})

// 模拟成就数据
const mockAchievements = [
  {
    id: 1,
    name: '旅行新手',
    description: '完成第一次旅行',
    icon: '🧳',
    unlocked: true,
    unlockedAt: '2026-03-01'
  },
  {
    id: 2,
    name: '环球旅行家',
    description: '访问5个不同城市',
    icon: '🌍',
    unlocked: true,
    unlockedAt: '2026-03-15'
  },
  {
    id: 3,
    name: '摄影达人',
    description: '上传10张旅行照片',
    icon: '📸',
    unlocked: false
  },
  {
    id: 4,
    name: '游记作家',
    description: '发布3篇游记',
    icon: '✍️',
    unlocked: true,
    unlockedAt: '2026-04-01'
  },
  {
    id: 5,
    name: '美食家',
    description: '品尝10种当地美食',
    icon: '🍜',
    unlocked: false
  },
  {
    id: 6,
    name: '冒险家',
    description: '完成一次户外探险',
    icon: '🏔️',
    unlocked: false
  }
]

// 计算属性
const totalAchievements = computed(() => achievements.value.length)
const unlockedAchievements = computed(() => achievements.value.filter(a => a.unlocked).length)
const progressPercent = computed(() => {
  if (totalAchievements.value === 0) return 0
  return Math.round((unlockedAchievements.value / totalAchievements.value) * 100)
})

// 方法
const showAchievementDetail = (achievement) => {
  selectedAchievement.value = achievement
  showDetailModal.value = true
}

// 生命周期
onMounted(() => {
  achievements.value = mockAchievements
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

.achievement-view {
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

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 20px;
  position: relative;
  display: inline-block;
}

.card-title::after {
  content: '';
  position: absolute;
  bottom: -6px;
  left: 0;
  width: 60%;
  height: 2px;
  background: var(--line-primary);
}

/* 进度卡片 */
.progress-card {
  margin-bottom: 32px;
}

.progress-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.progress-text {
  font-size: 16px;
  color: var(--text-dark);
  font-weight: 500;
}

.progress-percent {
  font-size: 20px;
  font-weight: 600;
  color: var(--line-primary);
}

/* 进度条 - 灰色虚线背景，暖橙色实线填充，叠加垂直短划线刻度 */
.progress-bar {
  width: 100%;
}

.progress-track {
  position: relative;
  height: 12px;
  background: repeating-linear-gradient(90deg, var(--line-light) 0%, var(--line-light) 4px, transparent 4px, transparent 8px);
  border: 1px solid var(--line-light);
  border-radius: 6px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--line-primary), var(--line-hover));
  transition: width 0.3s ease;
  position: relative;
}

.progress-fill::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(255, 255, 255, 0.3) 4px, rgba(255, 255, 255, 0.3) 8px);
}

.progress-markers {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: space-between;
  padding: 0 5%;
  pointer-events: none;
}

.marker {
  width: 2px;
  height: 100%;
  background: rgba(230, 126, 34, 0.6);
  border-radius: 1px;
}

/* 成就网格 */
.achievement-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

/* 成就卡片 */
.achievement-card {
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.achievement-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 30px rgba(230, 126, 34, 0.1);
  border-color: var(--line-hover);
}

.achievement-card:hover::before {
  border-color: var(--line-hover);
}

.achievement-card.unlocked {
  border-color: var(--line-primary);
}

.achievement-card:not(.unlocked) {
  border-color: var(--text-light);
  opacity: 0.6;
}

.achievement-card:not(.unlocked)::before {
  border-color: var(--text-light);
}

/* 6层同心圆 */
.achievement-icon {
  position: relative;
  width: 80px;
  height: 80px;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-ring {
  position: absolute;
  border-radius: 50%;
  border: 2px solid var(--line-light);
  transition: all 0.3s ease;
}

.icon-ring.ring-1 {
  width: 80px;
  height: 80px;
  border-color: var(--line-primary);
}

.icon-ring.ring-2 {
  width: 70px;
  height: 70px;
  border-color: var(--line-light);
  border-style: dashed;
}

.icon-ring.ring-3 {
  width: 60px;
  height: 60px;
  border-color: var(--line-primary);
  border-style: dotted;
}

.icon-ring.ring-4 {
  width: 50px;
  height: 50px;
  border-color: var(--line-light);
}

.icon-ring.ring-5 {
  width: 40px;
  height: 40px;
  border-color: var(--line-primary);
  border-style: dashed;
}

.icon-ring.ring-6 {
  width: 30px;
  height: 30px;
  border-color: var(--line-light);
  border-style: dotted;
}

.achievement-card.unlocked .icon-ring {
  border-color: var(--line-primary);
}

.achievement-card:not(.unlocked) .icon-ring {
  border-color: var(--text-light);
}

.icon-content {
  font-size: 32px;
  z-index: 1;
  transition: transform 0.3s ease;
}

.achievement-card:hover .icon-content {
  transform: scale(1.1);
}

/* 成就信息 */
.achievement-info {
  text-align: center;
}

.achievement-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 8px;
}

.achievement-desc {
  font-size: 14px;
  color: var(--text-mid);
  line-height: 1.4;
  margin-bottom: 12px;
}

.achievement-date {
  font-size: 12px;
  color: var(--text-light);
}

/* 弹窗 */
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
  max-width: 400px;
  text-align: center;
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
}

.modal-icon {
  position: relative;
  width: 100px;
  height: 100px;
  margin: 0 auto 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-icon .icon-ring {
  border-color: var(--line-primary);
}

.modal-icon .icon-ring.ring-1 {
  width: 100px;
  height: 100px;
}

.modal-icon .icon-ring.ring-2 {
  width: 80px;
  height: 80px;
}

.modal-icon .icon-ring.ring-3 {
  width: 60px;
  height: 60px;
}

.modal-icon .icon-content {
  font-size: 48px;
}

.modal-desc {
  font-size: 16px;
  color: var(--text-mid);
  line-height: 1.6;
  margin-bottom: 20px;
}

.modal-date {
  font-size: 14px;
  color: var(--text-light);
  margin-bottom: 24px;
}

/* 网格按钮 - 交叉斜线 */
.grid-btn {
  position: relative;
  padding: 10px 24px;
  font-size: 14px;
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

.close-btn {
  width: 100%;
}

/* 响应式 */
@media (max-width: 768px) {
  .line-card {
    padding: 20px;
  }
  
  .achievement-grid {
    grid-template-columns: 1fr;
  }
  
  .progress-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>
