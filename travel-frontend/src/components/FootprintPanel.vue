<template>
  <div class="footprint-panel">
    <div class="panel-header">
      <h3>🗺️ 我的旅行足迹</h3>
      <button class="close-btn" @click="$emit('close')">×</button>
    </div>

    <div class="stats-overview" v-if="stats">
      <div class="level-badge">
        <div class="level-icon">{{ levelConfig.icon }}</div>
        <div class="level-info">
          <div class="level-title">{{ stats.title }}</div>
          <div class="level-number">Lv.{{ stats.userLevel }}</div>
        </div>
      </div>
      
      <div class="exp-bar">
        <div class="exp-progress" :style="{ width: expProgress + '%' }"></div>
        <span class="exp-text">{{ stats.currentExp }} / {{ stats.nextLevelExp }} EXP</span>
      </div>

      <div class="stats-grid">
        <div class="stat-item">
          <span class="stat-value">{{ stats.totalCities }}</span>
          <span class="stat-label">城市</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ stats.totalProvinces }}</span>
          <span class="stat-label">省份</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ stats.totalAttractions }}</span>
          <span class="stat-label">景点</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ formatMiles(stats.totalMiles) }}</span>
          <span class="stat-label">行程</span>
        </div>
      </div>

      <div class="completion-rate">
        <span>中国省份完成度</span>
        <div class="rate-bar">
          <div class="rate-progress" :style="{ width: stats.completionRate + '%' }"></div>
        </div>
        <span class="rate-text">{{ stats.completionRate?.toFixed(1) }}%</span>
      </div>
    </div>

    <div class="tabs">
      <button 
        :class="['tab-btn', { active: activeTab === 'map' }]" 
        @click="activeTab = 'map'"
      >
        🗺️ 足迹地图
      </button>
      <button 
        :class="['tab-btn', { active: activeTab === 'badges' }]" 
        @click="activeTab = 'badges'"
      >
        🏅 徽章墙
      </button>
      <button 
        :class="['tab-btn', { active: activeTab === 'list' }]" 
        @click="activeTab = 'list'"
      >
        📋 足迹列表
      </button>
    </div>

    <div class="tab-content">
      <div v-if="activeTab === 'map'" class="map-tab">
        <div class="map-legend">
          <span class="legend-item visited">✓ 已访问</span>
          <span class="legend-item unvisited">○ 未访问</span>
        </div>
        <div class="province-grid">
          <div 
            v-for="(coords, province) in provinceList" 
            :key="province"
            :class="['province-item', { visited: isProvinceVisited(province) }]"
            @click="handleProvinceClick(province)"
          >
            <span class="province-name">{{ province.replace('省', '').replace('市', '').replace('自治区', '').replace('壮族', '').replace('回族', '').replace('维吾尔', '') }}</span>
            <span v-if="isProvinceVisited(province)" class="check-mark">✓</span>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'badges'" class="badges-tab">
        <div class="badges-grid">
          <div 
            v-for="badge in badges" 
            :key="badge.id"
            class="badge-item"
            :style="{ borderColor: getBadgeColor(badge.badgeLevel) }"
          >
            <div class="badge-icon">{{ badge.badgeIcon }}</div>
            <div class="badge-name">{{ badge.badgeName }}</div>
            <div class="badge-desc">{{ badge.badgeDescription }}</div>
            <div class="badge-points">+{{ badge.badgePoints }} EXP</div>
          </div>
        </div>
        <div v-if="badges.length === 0" class="empty-state">
          <p>还没有获得徽章</p>
          <p class="hint">开始记录你的旅行足迹吧！</p>
        </div>
      </div>

      <div v-if="activeTab === 'list'" class="list-tab">
        <div class="footprint-list">
          <div 
            v-for="footprint in footprints" 
            :key="footprint.id"
            class="footprint-item"
          >
            <div class="footprint-main">
              <span class="footprint-name">{{ footprint.scenicSpot || footprint.attractionName }}</span>
              <span class="footprint-location">{{ footprint.province }} · {{ footprint.city }}</span>
            </div>
            <div class="footprint-meta">
              <span class="footprint-date">{{ formatDate(footprint.visitDate) }}</span>
            </div>
          </div>
        </div>
        <div v-if="footprints.length === 0" class="empty-state">
          <p>还没有记录足迹</p>
          <p class="hint">在地图上点击景点即可添加足迹</p>
        </div>
      </div>
    </div>

    <div class="panel-actions">
      <button class="share-btn" @click="handleShare">
        📤 分享我的足迹
      </button>
    </div>

    <div v-if="showNewBadge" class="badge-popup" @click="showNewBadge = null">
      <div class="popup-content">
        <div class="popup-icon">{{ showNewBadge.badgeIcon }}</div>
        <h4>🎉 获得新徽章！</h4>
        <p class="popup-name">{{ showNewBadge.badgeName }}</p>
        <p class="popup-desc">{{ showNewBadge.badgeDescription }}</p>
        <p class="popup-points">+{{ showNewBadge.badgePoints }} EXP</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import footprintService from '@/services/footprintService'

const emit = defineEmits(['close', 'addFootprint', 'share'])

const stats = ref(null)
const footprints = ref([])
const badges = ref([])
const activeTab = ref('map')
const showNewBadge = ref(null)
const visitedProvinces = ref([])

const provinceList = footprintService.PROVINCE_COORDS

const levelConfig = computed(() => {
  if (!stats.value) return footprintService.LEVEL_CONFIG[1]
  return footprintService.getLevelConfig(stats.value.userLevel)
})

const expProgress = computed(() => {
  if (!stats.value) return 0
  return footprintService.calculateExpProgress(stats.value.currentExp, stats.value.nextLevelExp)
})

const isProvinceVisited = (province) => {
  return visitedProvinces.value.includes(province)
}

const handleProvinceClick = (province) => {
  console.log('点击省份:', province)
}

const getBadgeColor = (level) => {
  const config = footprintService.getBadgeLevelConfig(level)
  return config.color
}

const formatMiles = (miles) => {
  return footprintService.formatMiles(miles)
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
}

const handleShare = () => {
  if (!stats.value) return
  
  const shareText = footprintService.generateShareText(stats.value)
  
  if (navigator.share) {
    navigator.share({
      title: '我的旅行足迹',
      text: shareText
    })
  } else {
    navigator.clipboard.writeText(shareText)
    alert('足迹信息已复制到剪贴板！')
  }
  
  emit('share', stats.value)
}

const loadData = async () => {
  try {
    const [statsRes, footprintsRes, badgesRes, mapDataRes] = await Promise.all([
      footprintService.getUserStats(),
      footprintService.getUserFootprints(),
      footprintService.getUserBadges(),
      footprintService.getFootprintMapData()
    ])
    
    if (statsRes.success) {
      stats.value = statsRes.data
    }
    
    if (footprintsRes.success) {
      footprints.value = footprintsRes.data || []
    }
    
    if (badgesRes.success) {
      badges.value = badgesRes.data || []
    }
    
    if (mapDataRes.success && mapDataRes.data) {
      visitedProvinces.value = mapDataRes.data.visitedProvinces || []
    }
  } catch (error) {
    console.error('加载足迹数据失败:', error)
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.footprint-panel {
  width: 360px;
  max-height: 80vh;
  background: rgba(20, 30, 50, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  border: 1px solid rgba(58, 158, 255, 0.3);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(58, 158, 255, 0.2);
}

.panel-header h3 {
  color: #fff;
  margin: 0;
  font-size: 18px;
}

.close-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 24px;
  cursor: pointer;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #fff;
}

.stats-overview {
  padding: 15px 20px;
  border-bottom: 1px solid rgba(58, 158, 255, 0.2);
}

.level-badge {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.level-icon {
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #3a9eff, #2a7edf);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.level-info {
  flex: 1;
}

.level-title {
  color: #fff;
  font-size: 16px;
  font-weight: bold;
}

.level-number {
  color: #3a9eff;
  font-size: 13px;
}

.exp-bar {
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
  position: relative;
  margin-bottom: 15px;
}

.exp-progress {
  height: 100%;
  background: linear-gradient(90deg, #3a9eff, #00d4ff);
  border-radius: 4px;
  transition: width 0.5s ease;
}

.exp-text {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  color: rgba(255, 255, 255, 0.7);
  font-size: 10px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 15px;
}

.stat-item {
  text-align: center;
  padding: 10px 5px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.stat-value {
  display: block;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
}

.stat-label {
  display: block;
  color: rgba(255, 255, 255, 0.6);
  font-size: 11px;
  margin-top: 2px;
}

.completion-rate {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.rate-bar {
  flex: 1;
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;
}

.rate-progress {
  height: 100%;
  background: linear-gradient(90deg, #4ecdc4, #44bd32);
  border-radius: 3px;
  transition: width 0.5s ease;
}

.rate-text {
  color: #4ecdc4;
  font-weight: bold;
}

.tabs {
  display: flex;
  border-bottom: 1px solid rgba(58, 158, 255, 0.2);
}

.tab-btn {
  flex: 1;
  padding: 12px;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 2px solid transparent;
}

.tab-btn:hover {
  color: rgba(255, 255, 255, 0.8);
}

.tab-btn.active {
  color: #3a9eff;
  border-bottom-color: #3a9eff;
}

.tab-content {
  flex: 1;
  overflow-y: auto;
  padding: 15px;
}

.map-tab .map-legend {
  display: flex;
  gap: 15px;
  margin-bottom: 15px;
  font-size: 12px;
}

.legend-item {
  color: rgba(255, 255, 255, 0.6);
}

.legend-item.visited {
  color: #4ecdc4;
}

.legend-item.unvisited {
  color: rgba(255, 255, 255, 0.3);
}

.province-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.province-item {
  padding: 8px 4px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.province-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.province-item.visited {
  background: rgba(78, 205, 196, 0.2);
  border: 1px solid rgba(78, 205, 196, 0.5);
}

.province-name {
  color: rgba(255, 255, 255, 0.7);
  font-size: 11px;
}

.province-item.visited .province-name {
  color: #4ecdc4;
}

.check-mark {
  position: absolute;
  top: 2px;
  right: 4px;
  color: #4ecdc4;
  font-size: 10px;
}

.badges-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.badge-item {
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  border: 2px solid transparent;
  text-align: center;
  transition: transform 0.2s;
}

.badge-item:hover {
  transform: translateY(-2px);
}

.badge-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.badge-name {
  color: #fff;
  font-size: 13px;
  font-weight: bold;
  margin-bottom: 4px;
}

.badge-desc {
  color: rgba(255, 255, 255, 0.5);
  font-size: 11px;
  margin-bottom: 6px;
}

.badge-points {
  color: #ffd700;
  font-size: 11px;
  font-weight: bold;
}

.footprint-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.footprint-item {
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footprint-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.footprint-name {
  color: #fff;
  font-size: 14px;
}

.footprint-location {
  color: rgba(255, 255, 255, 0.5);
  font-size: 11px;
}

.footprint-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.footprint-rating {
  color: #ffd700;
  font-size: 12px;
}

.footprint-date {
  color: rgba(255, 255, 255, 0.4);
  font-size: 11px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: rgba(255, 255, 255, 0.5);
}

.empty-state .hint {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.3);
  margin-top: 8px;
}

.panel-actions {
  padding: 15px 20px;
  border-top: 1px solid rgba(58, 158, 255, 0.2);
}

.share-btn {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #3a9eff, #2a7edf);
  border: none;
  border-radius: 20px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.share-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(58, 158, 255, 0.4);
}

.badge-popup {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.popup-content {
  background: rgba(20, 30, 50, 0.95);
  padding: 30px;
  border-radius: 20px;
  text-align: center;
  animation: popIn 0.3s ease;
}

@keyframes popIn {
  from {
    transform: scale(0.8);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.popup-icon {
  font-size: 60px;
  margin-bottom: 15px;
}

.popup-content h4 {
  color: #ffd700;
  margin: 0 0 10px 0;
  font-size: 18px;
}

.popup-name {
  color: #fff;
  font-size: 16px;
  font-weight: bold;
  margin: 0 0 8px 0;
}

.popup-desc {
  color: rgba(255, 255, 255, 0.6);
  font-size: 13px;
  margin: 0 0 10px 0;
}

.popup-points {
  color: #ffd700;
  font-size: 14px;
  font-weight: bold;
  margin: 0;
}
</style>
