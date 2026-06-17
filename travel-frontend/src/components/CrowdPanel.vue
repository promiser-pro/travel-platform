<template>
  <div class="crowd-panel">
    <div class="panel-header">
      <h3>🔥 实时人流热力</h3>
      <div class="live-indicator">
        <span class="live-dot"></span>
        <span>实时更新</span>
      </div>
      <button class="close-btn" @click="$emit('close')">×</button>
    </div>

    <div class="legend-bar">
      <div class="legend-item" v-for="(level, key) in crowdLevels" :key="key">
        <span class="legend-color" :style="{ backgroundColor: level.color }"></span>
        <span class="legend-text">{{ level.name }}</span>
      </div>
    </div>

    <div class="stats-summary">
      <div class="stat-card">
        <span class="stat-value">{{ hotspots.length }}</span>
        <span class="stat-label">热门景点</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ crowdedCount }}</span>
        <span class="stat-label">拥挤景点</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ comfortableCount }}</span>
        <span class="stat-label">舒适景点</span>
      </div>
    </div>

    <div class="hotspot-list">
      <div class="list-header">
        <span>热门景点人流</span>
        <button class="refresh-btn" @click="refreshData">🔄 刷新</button>
      </div>
      
      <div class="list-content">
        <div 
          v-for="spot in sortedHotspots" 
          :key="spot.id"
          class="hotspot-item"
          @click="selectHotspot(spot)"
        >
          <div class="spot-main">
            <div class="spot-rank" :style="{ backgroundColor: spot.crowdLevel.color }">
              {{ spot.crowdValue }}
            </div>
            <div class="spot-info">
              <span class="spot-name">{{ spot.name }}</span>
              <span class="spot-location">{{ spot.province.replace('省', '').replace('市', '') }}</span>
            </div>
          </div>
          <div class="spot-status">
            <span class="status-badge" :style="{ color: spot.crowdLevel.color }">
              {{ spot.crowdLevel.name }}
            </span>
            <span class="trend-icon" v-if="spot.trend === 'up'">📈</span>
            <span class="trend-icon" v-else-if="spot.trend === 'down'">📉</span>
            <span class="trend-icon" v-else>➡️</span>
          </div>
        </div>
      </div>
    </div>

    <div class="trend-chart">
      <h4>📊 今日人流趋势</h4>
      <div class="chart-bars">
        <div 
          v-for="data in crowdTrend" 
          :key="data.hour"
          class="chart-bar"
          :style="{ 
            height: data.value + '%',
            backgroundColor: getCrowdLevel(data.value).color 
          }"
        >
          <span class="bar-label">{{ data.hour }}时</span>
        </div>
      </div>
    </div>

    <div class="tips-section">
      <h4>💡 出行建议</h4>
      <p v-if="crowdedCount > 5">
        ⚠️ 当前多个景点人流较多，建议选择舒适景点或错峰出行
      </p>
      <p v-else>
        ✅ 当前人流状况良好，适合出行游览
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import heatmapService from '@/services/heatmapService'

const emit = defineEmits(['close', 'selectHotspot'])

const crowdLevels = heatmapService.CROWD_LEVELS
const hotspots = ref([])
const crowdTrend = ref([])
let updateInterval = null

const sortedHotspots = computed(() => {
  return [...hotspots.value].sort((a, b) => b.crowdValue - a.crowdValue)
})

const crowdedCount = computed(() => {
  return hotspots.value.filter(s => s.crowdValue >= 80).length
})

const comfortableCount = computed(() => {
  return hotspots.value.filter(s => s.crowdValue < 30).length
})

const getCrowdLevel = (value) => {
  return heatmapService.getCrowdLevel(value)
}

const refreshData = () => {
  hotspots.value = heatmapService.generateCrowdData()
  crowdTrend.value = heatmapService.getCrowdTrend()
}

const selectHotspot = (spot) => {
  emit('selectHotspot', spot)
}

onMounted(() => {
  refreshData()
  updateInterval = setInterval(refreshData, 30000)
})

onBeforeUnmount(() => {
  if (updateInterval) {
    clearInterval(updateInterval)
  }
})
</script>

<style scoped>
.crowd-panel {
  width: 340px;
  max-height: 80vh;
  background: rgba(20, 30, 50, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  border: 1px solid rgba(255, 100, 100, 0.3);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(255, 100, 100, 0.2);
}

.panel-header h3 {
  color: #fff;
  margin: 0;
  font-size: 18px;
}

.live-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #4CAF50;
  font-size: 12px;
}

.live-dot {
  width: 8px;
  height: 8px;
  background: #4CAF50;
  border-radius: 50%;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.close-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 24px;
  cursor: pointer;
}

.close-btn:hover {
  color: #fff;
}

.legend-bar {
  display: flex;
  justify-content: space-around;
  padding: 10px 15px;
  background: rgba(255, 255, 255, 0.05);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.legend-text {
  color: rgba(255, 255, 255, 0.7);
  font-size: 11px;
}

.stats-summary {
  display: flex;
  padding: 15px;
  gap: 10px;
}

.stat-card {
  flex: 1;
  text-align: center;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: bold;
  color: #fff;
}

.stat-label {
  display: block;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 4px;
}

.hotspot-list {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 0 15px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
}

.refresh-btn {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: rgba(255, 255, 255, 0.8);
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 11px;
  cursor: pointer;
}

.refresh-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.list-content {
  flex: 1;
  overflow-y: auto;
}

.hotspot-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.hotspot-item:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateX(3px);
}

.spot-main {
  display: flex;
  align-items: center;
  gap: 10px;
}

.spot-rank {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 14px;
  font-weight: bold;
}

.spot-info {
  display: flex;
  flex-direction: column;
}

.spot-name {
  color: #fff;
  font-size: 13px;
}

.spot-location {
  color: rgba(255, 255, 255, 0.5);
  font-size: 11px;
}

.spot-status {
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-badge {
  font-size: 11px;
  font-weight: bold;
}

.trend-icon {
  font-size: 12px;
}

.trend-chart {
  padding: 15px;
  border-top: 1px solid rgba(255, 100, 100, 0.2);
}

.trend-chart h4 {
  color: #fff;
  margin: 0 0 10px 0;
  font-size: 13px;
}

.chart-bars {
  display: flex;
  align-items: flex-end;
  height: 60px;
  gap: 2px;
}

.chart-bar {
  flex: 1;
  border-radius: 2px 2px 0 0;
  position: relative;
  min-height: 5px;
}

.bar-label {
  position: absolute;
  bottom: -15px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 8px;
  color: rgba(255, 255, 255, 0.4);
  white-space: nowrap;
}

.tips-section {
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
}

.tips-section h4 {
  color: #fff;
  margin: 0 0 8px 0;
  font-size: 13px;
}

.tips-section p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  margin: 0;
  line-height: 1.5;
}
</style>
