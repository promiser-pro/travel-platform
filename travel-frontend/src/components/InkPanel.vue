<template>
  <div class="ink-panel">
    <div class="panel-header">
      <h3>📜 水墨时空穿梭</h3>
      <button class="close-btn" @click="$emit('close')">×</button>
    </div>

    <div class="period-timeline">
      <div class="timeline-track">
        <div 
          v-for="(period, index) in periods" 
          :key="period.id"
          :class="['period-node', { active: currentPeriod === period.id }]"
          :style="{ backgroundColor: period.style.primary }"
          @click="selectPeriod(period.id)"
        >
          <span class="node-icon">{{ period.icon }}</span>
          <span class="node-name">{{ period.name }}</span>
        </div>
      </div>
    </div>

    <div class="period-detail" v-if="selectedPeriod">
      <div class="period-header" :style="{ borderColor: selectedPeriod.style.primary }">
        <span class="period-icon">{{ selectedPeriod.icon }}</span>
        <div class="period-info">
          <h4 :style="{ color: selectedPeriod.style.primary }">{{ selectedPeriod.name }}</h4>
          <span class="period-era">{{ selectedPeriod.era }}</span>
        </div>
      </div>
      
      <p class="period-desc">{{ selectedPeriod.description }}</p>
      
      <div class="period-highlights">
        <span class="highlight-label">历史亮点：</span>
        <div class="highlight-tags">
          <span 
            v-for="highlight in selectedPeriod.highlights" 
            :key="highlight"
            class="highlight-tag"
            :style="{ borderColor: selectedPeriod.style.primary, color: selectedPeriod.style.primary }"
          >
            {{ highlight }}
          </span>
        </div>
      </div>
    </div>

    <div class="sites-section">
      <h4>🏛️ 历史遗迹</h4>
      <div class="sites-list">
        <div 
          v-for="site in periodSites" 
          :key="site.id"
          class="site-card"
          @click="selectSite(site)"
        >
          <div class="site-header">
            <span class="site-name">{{ site.name }}</span>
            <span class="site-current">{{ site.currentName }}</span>
          </div>
          <div class="site-location">
            <span>📍 {{ site.province }} · {{ site.city }}</span>
          </div>
          <div class="site-periods">
            <span 
              v-for="p in site.periods" 
              :key="p"
              class="period-tag"
              :style="{ backgroundColor: getPeriodColor(p) }"
            >
              {{ getPeriodName(p) }}
            </span>
          </div>
        </div>
      </div>
      
      <div v-if="periodSites.length === 0" class="empty-state">
        <p>该时期暂无收录的历史遗迹</p>
      </div>
    </div>

    <div class="history-detail" v-if="selectedSiteHistory">
      <div class="detail-header">
        <h4>{{ selectedSiteHistory.name }}</h4>
        <button class="close-detail" @click="selectedSiteHistory = null">×</button>
      </div>
      <p class="detail-desc">{{ selectedSiteHistory.description }}</p>
      <div class="detail-facts">
        <h5>历史典故</h5>
        <ul>
          <li v-for="(fact, index) in selectedSiteHistory.facts" :key="index">
            {{ fact }}
          </li>
        </ul>
      </div>
    </div>

    <div class="poem-section">
      <h4>✍️ 诗词雅韵</h4>
      <div class="poem-card">
        <p class="poem-text">{{ currentPoem?.text }}</p>
        <p class="poem-author">—— {{ currentPoem?.author }}</p>
      </div>
      <button class="refresh-poem" @click="refreshPoem">换一首</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import inkService from '@/services/inkService'

const emit = defineEmits(['close', 'selectSite', 'periodChange'])

const periods = inkService.HISTORICAL_PERIODS
const currentPeriod = ref('sui_tang')
const selectedSiteHistory = ref(null)
const currentPoem = ref(inkService.getRandomPoem())

const selectedPeriod = computed(() => {
  return inkService.getPeriodById(currentPeriod.value)
})

const periodSites = computed(() => {
  return inkService.getSitesByPeriod(currentPeriod.value)
})

const selectPeriod = (periodId) => {
  currentPeriod.value = periodId
  selectedSiteHistory.value = null
  currentPoem.value = inkService.getRandomPoem(periodId)
  emit('periodChange', periodId)
}

const selectSite = (site) => {
  const history = inkService.getSiteHistory(site.id, currentPeriod.value)
  if (history) {
    selectedSiteHistory.value = history
    emit('selectSite', { ...site, history })
  }
}

const getPeriodColor = (periodId) => {
  const period = inkService.getPeriodById(periodId)
  return period?.style?.primary || '#8b4513'
}

const getPeriodName = (periodId) => {
  const period = inkService.getPeriodById(periodId)
  return period?.name || periodId
}

const refreshPoem = () => {
  currentPoem.value = inkService.getRandomPoem(currentPeriod.value)
}

watch(currentPeriod, () => {
  refreshPoem()
})
</script>

<style scoped>
.ink-panel {
  width: 360px;
  max-height: 85vh;
  background: linear-gradient(135deg, #f8f4eb 0%, #f5f0e6 100%);
  border-radius: 15px;
  border: 2px solid #d4a574;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 20px rgba(139, 69, 19, 0.2);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: linear-gradient(135deg, #d4a574 0%, #c49a6c 100%);
  border-bottom: 1px solid #b88a5c;
}

.panel-header h3 {
  margin: 0;
  font-family: 'KaiTi', 'STKaiti', serif;
  font-size: 18px;
  color: #1a1a1a;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #4a4a4a;
  cursor: pointer;
}

.period-timeline {
  padding: 15px;
  overflow-x: auto;
  border-bottom: 1px solid #e0d5c5;
}

.timeline-track {
  display: flex;
  gap: 8px;
  min-width: max-content;
}

.period-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 12px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
  min-width: 60px;
  opacity: 0.6;
}

.period-node:hover {
  opacity: 0.8;
  transform: translateY(-2px);
}

.period-node.active {
  opacity: 1;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.node-icon {
  font-size: 20px;
  margin-bottom: 4px;
}

.node-name {
  font-size: 10px;
  color: #fff;
  text-align: center;
  white-space: nowrap;
}

.period-detail {
  padding: 15px;
  border-bottom: 1px solid #e0d5c5;
}

.period-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 10px;
  border-bottom: 2px solid;
  margin-bottom: 10px;
}

.period-icon {
  font-size: 28px;
}

.period-info h4 {
  margin: 0;
  font-family: 'KaiTi', 'STKaiti', serif;
  font-size: 16px;
}

.period-era {
  font-size: 12px;
  color: #8a8a8a;
}

.period-desc {
  font-size: 13px;
  color: #4a4a4a;
  line-height: 1.6;
  margin: 0 0 10px 0;
}

.period-highlights {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.highlight-label {
  font-size: 12px;
  color: #8a8a8a;
}

.highlight-tag {
  padding: 3px 10px;
  border: 1px solid;
  border-radius: 12px;
  font-size: 11px;
}

.sites-section {
  flex: 1;
  overflow-y: auto;
  padding: 15px;
  border-bottom: 1px solid #e0d5c5;
}

.sites-section h4 {
  margin: 0 0 10px 0;
  font-family: 'KaiTi', 'STKaiti', serif;
  font-size: 14px;
  color: #1a1a1a;
}

.sites-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.site-card {
  padding: 12px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 10px;
  border: 1px solid #e0d5c5;
  cursor: pointer;
  transition: all 0.2s;
}

.site-card:hover {
  background: rgba(255, 255, 255, 0.9);
  border-color: #d4a574;
  transform: translateX(3px);
}

.site-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.site-name {
  font-family: 'KaiTi', 'STKaiti', serif;
  font-size: 14px;
  color: #1a1a1a;
  font-weight: bold;
}

.site-current {
  font-size: 11px;
  color: #8a8a8a;
}

.site-location {
  font-size: 11px;
  color: #6a6a6a;
  margin-bottom: 6px;
}

.site-periods {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}

.period-tag {
  padding: 2px 8px;
  border-radius: 8px;
  font-size: 10px;
  color: #fff;
}

.empty-state {
  text-align: center;
  padding: 20px;
  color: #8a8a8a;
  font-size: 13px;
}

.history-detail {
  padding: 15px;
  background: rgba(212, 165, 116, 0.1);
  border-bottom: 1px solid #e0d5c5;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.detail-header h4 {
  margin: 0;
  font-family: 'KaiTi', 'STKaiti', serif;
  font-size: 15px;
  color: #8b4513;
}

.close-detail {
  background: none;
  border: none;
  font-size: 18px;
  color: #8a8a8a;
  cursor: pointer;
}

.detail-desc {
  font-size: 13px;
  color: #4a4a4a;
  line-height: 1.6;
  margin: 0 0 10px 0;
}

.detail-facts h5 {
  margin: 0 0 8px 0;
  font-size: 12px;
  color: #6a6a6a;
}

.detail-facts ul {
  margin: 0;
  padding-left: 18px;
}

.detail-facts li {
  font-size: 12px;
  color: #4a4a4a;
  line-height: 1.8;
}

.poem-section {
  padding: 15px;
}

.poem-section h4 {
  margin: 0 0 10px 0;
  font-family: 'KaiTi', 'STKaiti', serif;
  font-size: 14px;
  color: #1a1a1a;
}

.poem-card {
  padding: 15px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 10px;
  border: 1px solid #e0d5c5;
  text-align: center;
}

.poem-text {
  font-family: 'KaiTi', 'STKaiti', serif;
  font-size: 16px;
  color: #1a1a1a;
  line-height: 1.8;
  margin: 0 0 10px 0;
  letter-spacing: 2px;
}

.poem-author {
  font-size: 12px;
  color: #6a6a6a;
  margin: 0;
}

.refresh-poem {
  width: 100%;
  margin-top: 10px;
  padding: 8px;
  background: linear-gradient(135deg, #d4a574 0%, #c49a6c 100%);
  border: none;
  border-radius: 20px;
  color: #1a1a1a;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.refresh-poem:hover {
  opacity: 0.9;
}
</style>
