<template>
  <div class="achievement-system">
    <h3 class="achievement-title">我的成就</h3>
    <div class="achievement-grid">
      <div 
        v-for="achievement in achievements" 
        :key="achievement.id"
        class="achievement-card"
        :class="{ 'unlocked': achievement.unlocked }"
      >
        <div class="achievement-icon">
          <span :class="['badge-icon', achievement.icon]">{{ achievement.icon }}</span>
        </div>
        <div class="achievement-info">
          <h4 class="achievement-name">{{ achievement.name }}</h4>
          <p class="achievement-description">{{ achievement.description }}</p>
          <div class="achievement-progress" v-if="!achievement.unlocked && achievement.progress !== undefined">
            <el-progress 
              :percentage="achievement.progress" 
              :color="achievement.color"
              :stroke-width="8"
              :show-text="false"
            />
            <span class="progress-text">{{ achievement.current }}/{{ achievement.target }}</span>
          </div>
          <div class="achievement-unlocked" v-else-if="achievement.unlocked">
            <span class="unlocked-date">{{ formatDate(achievement.achievedAt) }}</span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 成就解锁动画 -->
    <div v-if="showCelebration" class="celebration-overlay">
      <div class="celebration-content">
        <div class="celebration-icon">{{ latestAchievement?.icon }}</div>
        <h2>🎉 恭喜解锁成就！</h2>
        <h3>{{ latestAchievement?.name }}</h3>
        <p>{{ latestAchievement?.description }}</p>
        <el-button type="primary" @click="closeCelebration">太棒了！</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { formatDate } from '../../utils/dateUtils'

const props = defineProps({
  userId: {
    type: Number,
    default: null
  }
})

const emit = defineEmits(['achievement-unlocked'])

const achievements = ref([])
const showCelebration = ref(false)
const latestAchievement = ref(null)

// 成就配置
const achievementConfig = [
  {
    id: 'register_1day',
    name: '初来乍到',
    description: '注册满1天',
    icon: '🌟',
    color: '#ff9a9e',
    type: 'time',
    target: 1,
    current: 0
  },
  {
    id: 'register_7days',
    name: '一周行者',
    description: '注册满7天',
    icon: '🌗',
    color: '#fecfef',
    type: 'time',
    target: 7,
    current: 0
  },
  {
    id: 'register_30days',
    name: '资深旅者',
    description: '注册满30天',
    icon: '🌞',
    color: '#ffd166',
    type: 'time',
    target: 30,
    current: 0
  },
  {
    id: 'collect_1',
    name: '初次收藏',
    description: '收藏1个产品',
    icon: '❤️',
    color: '#ef476f',
    type: 'collect',
    target: 1,
    current: 0
  },
  {
    id: 'collect_5',
    name: '收藏家',
    description: '收藏5个产品',
    icon: '🏆',
    color: '#06d6a0',
    type: 'collect',
    target: 5,
    current: 0
  },
  {
    id: 'collect_10',
    name: '收藏大师',
    description: '收藏10个产品',
    icon: '👑',
    color: '#118ab2',
    type: 'collect',
    target: 10,
    current: 0
  },
  {
    id: 'review_1',
    name: '初次评价',
    description: '发表1条评价',
    icon: '⭐',
    color: '#ffb703',
    type: 'review',
    target: 1,
    current: 0
  },
  {
    id: 'review_3',
    name: '点评达人',
    description: '发表3条评价',
    icon: '🌟',
    color: '#fb8500',
    type: 'review',
    target: 3,
    current: 0
  },
  {
    id: 'review_5',
    name: '点评专家',
    description: '发表5条评价',
    icon: '💎',
    color: '#8338ec',
    type: 'review',
    target: 5,
    current: 0
  },
  {
    id: 'post_1',
    name: '游记初稿',
    description: '发布1篇游记',
    icon: '✍️',
    color: '#3a86ff',
    type: 'post',
    target: 1,
    current: 0
  },
  {
    id: 'post_3',
    name: '游记达人',
    description: '发布3篇游记',
    icon: '📝',
    color: '#8338ec',
    type: 'post',
    target: 3,
    current: 0
  },
  {
    id: 'order_1',
    name: '初次下单',
    description: '完成1个订单',
    icon: '🛒',
    color: '#06d6a0',
    type: 'order',
    target: 1,
    current: 0
  },
  {
    id: 'order_5',
    name: '忠实顾客',
    description: '完成5个订单',
    icon: '💼',
    color: '#118ab2',
    type: 'order',
    target: 5,
    current: 0
  }
]



const initializeAchievements = () => {
  // 从本地存储获取成就数据
  const savedAchievements = localStorage.getItem('userAchievements')
  const userData = JSON.parse(localStorage.getItem('user') || '{}')
  
  if (savedAchievements) {
    achievements.value = JSON.parse(savedAchievements)
  } else {
    // 初始化成就数据
    achievements.value = achievementConfig.map(achievement => ({
      ...achievement,
      unlocked: false,
      achievedAt: null
    }))
    
    // 模拟数据
    simulateAchievements()
  }
}

const simulateAchievements = () => {
  // 模拟一些已解锁的成就
  const unlockedIds = ['register_1day', 'collect_1', 'review_1']
  
  achievements.value = achievements.value.map(achievement => {
    if (unlockedIds.includes(achievement.id)) {
      return {
        ...achievement,
        unlocked: true,
        achievedAt: new Date().toISOString(),
        current: achievement.target
      }
    }
    // 模拟一些进度
    if (achievement.id === 'collect_5') {
      return {
        ...achievement,
        current: 3
      }
    }
    if (achievement.id === 'register_7days') {
      return {
        ...achievement,
        current: 3
      }
    }
    return achievement
  })
  
  // 保存到本地存储
  localStorage.setItem('userAchievements', JSON.stringify(achievements.value))
}

const checkAchievements = (eventType, count = 1) => {
  // 检查成就解锁
  const updatedAchievements = achievements.value.map(achievement => {
    if (achievement.unlocked) return achievement
    
    let newAchievement = { ...achievement }
    
    // 根据事件类型更新进度
    if (achievement.type === eventType) {
      newAchievement.current = Math.min(achievement.target, achievement.current + count)
      
      // 检查是否解锁
      if (newAchievement.current >= achievement.target) {
        newAchievement.unlocked = true
        newAchievement.achievedAt = new Date().toISOString()
        
        // 触发成就解锁事件
        latestAchievement.value = newAchievement
        showCelebration.value = true
        emit('achievement-unlocked', newAchievement)
      }
    }
    
    return newAchievement
  })
  
  achievements.value = updatedAchievements
  // 保存到本地存储
  localStorage.setItem('userAchievements', JSON.stringify(updatedAchievements))
}

const closeCelebration = () => {
  showCelebration.value = false
  latestAchievement.value = null
}

// 初始化
onMounted(() => {
  initializeAchievements()
})

// 暴露方法
defineExpose({
  checkAchievements
})
</script>

<style scoped>
.achievement-system {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 30px;
  margin: 20px 0;
}

.achievement-title {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 20px;
  text-align: center;
}

.achievement-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.achievement-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.2);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  gap: 15px;
  transition: all 0.3s ease;
}

.achievement-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(255, 200, 150, 0.2);
}

.achievement-card.unlocked {
  background: rgba(255, 200, 150, 0.1);
  border-color: rgba(255, 200, 150, 0.5);
}

.achievement-icon {
  flex-shrink: 0;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: rgba(255, 200, 150, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  transition: all 0.3s ease;
}

.achievement-card.unlocked .achievement-icon {
  background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
}

.achievement-info {
  flex: 1;
}

.achievement-name {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 5px;
}

.achievement-description {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 10px;
}

.achievement-progress {
  margin-top: 10px;
}

.progress-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 5px;
  display: block;
  text-align: right;
}

.achievement-unlocked {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 200, 150, 0.2);
}

.unlocked-date {
  font-size: 12px;
  color: rgba(255, 200, 150, 0.8);
}

/* 成就解锁动画 */
.celebration-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
  animation: fadeIn 0.3s ease;
}

.celebration-content {
  background: rgba(30, 20, 15, 0.95);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 40px;
  text-align: center;
  max-width: 400px;
  animation: slideIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.celebration-icon {
  font-size: 48px;
  margin-bottom: 20px;
  animation: bounce 1s ease-in-out;
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-20px);
  }
  60% {
    transform: translateY(-10px);
  }
}

.celebration-content h2 {
  color: #fff;
  margin-bottom: 10px;
  animation: pulse 1s ease-in-out;
}

.celebration-content h3 {
  color: #ff9a9e;
  margin-bottom: 15px;
}

.celebration-content p {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 30px;
}

@media (max-width: 768px) {
  .achievement-grid {
    grid-template-columns: 1fr;
  }
  
  .celebration-content {
    margin: 20px;
    padding: 30px;
  }
}
</style>