<template>
  <div class="season-panel" :style="{ backgroundColor: seasonConfig.colors.bg }">
    <div class="panel-header">
      <div class="header-left">
        <span class="season-icon">{{ seasonConfig.icon }}</span>
        <div class="header-text">
          <h3 :style="{ color: seasonConfig.colors.primary }">{{ seasonConfig.name }}推荐</h3>
          <p class="season-desc">{{ seasonConfig.description }}</p>
        </div>
      </div>
      <button class="close-btn" @click="$emit('close')">×</button>
    </div>

    <div class="attractions-list">
      <div 
        v-for="(attraction, index) in attractions" 
        :key="index"
        class="attraction-card"
        @click="selectAttraction(attraction)"
      >
        <div class="card-rank" :style="{ backgroundColor: seasonConfig.colors.primary }">
          {{ index + 1 }}
        </div>
        <div class="card-content">
          <div class="card-header">
            <span class="attraction-name">{{ attraction.name }}</span>
            <span class="peak-time">{{ attraction.peak }}</span>
          </div>
          <div class="card-location">
            <span class="location-icon">📍</span>
            <span>{{ attraction.province }} · {{ attraction.city }}</span>
          </div>
          <div class="card-highlight">
            <span class="highlight-icon">✨</span>
            {{ attraction.highlight }}
          </div>
        </div>
        <div class="card-action">
          <span class="action-icon">→</span>
        </div>
      </div>
    </div>

    <div class="season-tips">
      <h4 :style="{ color: seasonConfig.colors.primary }">💡 旅行贴士</h4>
      <div class="tips-content">
        <template v-if="season === 'spring'">
          <p>🌸 春季是赏花的最佳季节，建议提前关注花期预报</p>
          <p>🧥 春季温差较大，建议携带外套</p>
          <p>📸 清晨和傍晚是拍摄花海的最佳时段</p>
        </template>
        <template v-else-if="season === 'summer'">
          <p>☀️ 夏季出行注意防晒，建议携带遮阳伞和防晒霜</p>
          <p>💧 及时补充水分，避免中暑</p>
          <p>🏖️ 海边游玩注意潮汐变化</p>
        </template>
        <template v-else-if="season === 'autumn'">
          <p>🍂 秋季是摄影的黄金季节，光线柔和</p>
          <p>🧥 早晚温差大，注意保暖</p>
          <p>📷 建议携带偏振镜拍摄秋叶</p>
        </template>
        <template v-else-if="season === 'winter'">
          <p>❄️ 冬季注意防寒保暖，穿戴厚实</p>
          <p>⛷️ 滑雪注意安全，建议佩戴护具</p>
          <p>♨️ 泡温泉后注意补充水分</p>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import seasonService from '@/services/seasonService'

const props = defineProps({
  season: {
    type: String,
    default: 'spring'
  }
})

const emit = defineEmits(['close', 'select'])

const seasonConfig = computed(() => {
  return seasonService.getSeasonConfig(props.season)
})

const attractions = computed(() => {
  return seasonService.getSeasonalAttractions(props.season)
})

const selectAttraction = (attraction) => {
  emit('select', attraction)
}
</script>

<style scoped>
.season-panel {
  width: 340px;
  max-height: 80vh;
  border-radius: 15px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: rgba(255, 255, 255, 0.5);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.season-icon {
  font-size: 32px;
}

.header-text h3 {
  margin: 0;
  font-size: 18px;
}

.season-desc {
  margin: 4px 0 0 0;
  font-size: 12px;
  color: #666;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #333;
}

.attractions-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.attraction-card {
  display: flex;
  align-items: center;
  padding: 12px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 10px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.attraction-card:hover {
  background: rgba(255, 255, 255, 1);
  transform: translateX(5px);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.card-rank {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 12px;
  font-weight: bold;
  margin-right: 12px;
  flex-shrink: 0;
}

.card-content {
  flex: 1;
  min-width: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.attraction-name {
  font-size: 14px;
  font-weight: bold;
  color: #333;
}

.peak-time {
  font-size: 10px;
  color: #888;
  background: rgba(0, 0, 0, 0.05);
  padding: 2px 6px;
  border-radius: 8px;
}

.card-location {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.location-icon {
  font-size: 11px;
}

.card-highlight {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #888;
}

.highlight-icon {
  font-size: 10px;
}

.card-action {
  margin-left: 10px;
}

.action-icon {
  font-size: 18px;
  color: #ccc;
  transition: color 0.2s;
}

.attraction-card:hover .action-icon {
  color: #666;
}

.season-tips {
  padding: 15px 20px;
  background: rgba(255, 255, 255, 0.5);
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.season-tips h4 {
  margin: 0 0 10px 0;
  font-size: 14px;
}

.tips-content p {
  margin: 8px 0;
  font-size: 12px;
  color: #555;
  line-height: 1.5;
}
</style>
