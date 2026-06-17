<template>
  <div class="achievement-view">
    <BaseCard class="achievement-card">
      <h2 class="card-title">成就墙</h2>
      <div class="achievement-stats">
        <div class="stat-item">
          <span class="stat-value">{{ achievements.length }}</span>
          <span class="stat-label">已获得成就</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ totalAchievements - achievements.length }}</span>
          <span class="stat-label">未获得成就</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ progress }}%</span>
          <span class="stat-label">完成度</span>
        </div>
      </div>
      <div class="achievement-grid">
        <div 
          v-for="achievement in allAchievements" 
          :key="achievement.id"
          class="achievement-item"
          :class="{ 'unlocked': isUnlocked(achievement.id) }"
        >
          <div class="achievement-icon">{{ achievement.icon }}</div>
          <div class="achievement-info">
            <h3 class="achievement-title">{{ achievement.title }}</h3>
            <p class="achievement-description">{{ achievement.description }}</p>
            <div class="achievement-date" v-if="isUnlocked(achievement.id)">
              解锁于: {{ getUnlockDate(achievement.id) }}
            </div>
          </div>
        </div>
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuth } from '@/composables/useAuth';
import BaseCard from '@/components/common/BaseCard.vue';

const { userInfo } = useAuth();
const achievements = ref([]);

const allAchievements = ref([
  {
    id: 1,
    title: '初次探索',
    description: '完成第一次预订',
    icon: '🌟',
    unlockedAt: '2024-01-01'
  },
  {
    id: 2,
    title: '旅行达人',
    description: '预订5次旅行',
    icon: '✈️'
  },
  {
    id: 3,
    title: '美食家',
    description: '预订10次餐饮',
    icon: '🍽️'
  },
  {
    id: 4,
    title: '酒店鉴赏家',
    description: '预订5家不同酒店',
    icon: '🏨'
  },
  {
    id: 5,
    title: '景点探索者',
    description: '浏览20个景点',
    icon: '🏞️'
  },
  {
    id: 6,
    title: '社区贡献者',
    description: '发布5篇游记',
    icon: '📝'
  },
  {
    id: 7,
    title: '问答专家',
    description: '回答10个问题',
    icon: '❓'
  },
  {
    id: 8,
    title: '收藏爱好者',
    description: '收藏20个产品',
    icon: '❤️'
  }
]);

const totalAchievements = computed(() => allAchievements.value.length);

const progress = computed(() => {
  return Math.round((achievements.value.length / totalAchievements.value) * 100);
});

const isUnlocked = (achievementId) => {
  return achievements.value.some(a => a.id === achievementId);
};

const getUnlockDate = (achievementId) => {
  const achievement = achievements.value.find(a => a.id === achievementId);
  return achievement?.unlockedAt || '';
};

onMounted(() => {
  if (userInfo.value?.achievements) {
    achievements.value = userInfo.value.achievements;
  } else {
    // 模拟数据
    achievements.value = [
      {
        id: 1,
        title: '初次探索',
        description: '完成第一次预订',
        icon: '🌟',
        unlockedAt: '2024-01-01'
      },
      {
        id: 5,
        title: '景点探索者',
        description: '浏览20个景点',
        icon: '🏞️',
        unlockedAt: '2024-01-15'
      }
    ];
  }
});
</script>

<style scoped>
.achievement-view {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.achievement-card {
  padding: 2rem;
}

.card-title {
  font-size: 1.5rem;
  font-weight: bold;
  color: #fff;
  margin-bottom: 1.5rem;
}

.achievement-stats {
  display: flex;
  gap: 2rem;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(255, 200, 150, 0.1);
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 1.8rem;
  font-weight: bold;
  color: #ff7e5f;
  margin-bottom: 0.25rem;
}

.stat-label {
  display: block;
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
}

.achievement-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.achievement-item {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.1);
  border-radius: 12px;
  transition: all 0.3s ease;
  opacity: 0.5;
  filter: grayscale(100%);
}

.achievement-item.unlocked {
  opacity: 1;
  filter: grayscale(0%);
  background: rgba(255, 126, 95, 0.1);
  border-color: rgba(255, 200, 150, 0.3);
}

.achievement-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(255, 126, 95, 0.2);
}

.achievement-icon {
  font-size: 2.5rem;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  flex-shrink: 0;
}

.achievement-info {
  flex: 1;
}

.achievement-title {
  font-size: 1.1rem;
  font-weight: bold;
  color: #fff;
  margin-bottom: 0.5rem;
}

.achievement-description {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 0.75rem;
  line-height: 1.4;
}

.achievement-date {
  font-size: 0.8rem;
  color: rgba(255, 126, 95, 0.8);
}

@media (max-width: 768px) {
  .achievement-card {
    padding: 1.5rem;
  }
  
  .achievement-stats {
    flex-direction: column;
    gap: 1rem;
  }
  
  .achievement-grid {
    grid-template-columns: 1fr;
  }
}
</style>