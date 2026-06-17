<template>
  <div class="timeline-slider" :style="{ backgroundColor: currentSeasonConfig.colors.bg }">
    <div class="timeline-header">
      <div class="season-icon">{{ currentSeasonConfig.icon }}</div>
      <div class="season-info">
        <div class="season-name" :style="{ color: currentSeasonConfig.colors.primary }">
          {{ currentSeasonConfig.name }}
        </div>
        <div class="season-desc">{{ currentSeasonConfig.description }}</div>
      </div>
      <div class="current-date">
        <span class="month">{{ currentMonthName }}</span>
        <span class="solar-term" v-if="currentSolarTerm">{{ currentSolarTerm.name }}</span>
      </div>
    </div>

    <div class="slider-container">
      <div class="season-track">
        <div 
          v-for="(season, key) in seasons" 
          :key="key"
          class="season-segment"
          :style="{ 
            backgroundColor: season.colors.primary,
            opacity: currentSeason === key ? 1 : 0.3
          }"
        >
          <span class="segment-icon">{{ season.icon }}</span>
        </div>
      </div>
      
      <div class="month-track">
        <div 
          v-for="(month, index) in months" 
          :key="index"
          :class="['month-marker', { active: currentMonth === index + 1 }]"
          @click="selectMonth(index + 1)"
        >
          <span class="month-dot"></span>
          <span class="month-label">{{ month.substring(0, 2) }}</span>
        </div>
      </div>

      <div class="slider-thumb" :style="{ left: thumbPosition + '%' }">
        <div class="thumb-inner" :style="{ backgroundColor: currentSeasonConfig.colors.primary }"></div>
      </div>

      <input 
        type="range" 
        min="1" 
        max="12" 
        :value="currentMonth"
        @input="handleSliderChange"
        class="month-slider"
      />
    </div>

    <div class="solar-terms-bar">
      <div 
        v-for="term in visibleSolarTerms" 
        :key="term.name"
        :class="['term-marker', { current: isCurrentTerm(term) }]"
        :style="{ left: getTermPosition(term) + '%' }"
        @click="selectSolarTerm(term)"
      >
        <span class="term-dot"></span>
        <span class="term-name">{{ term.name }}</span>
      </div>
    </div>

    <div class="season-recommendations">
      <h4 :style="{ color: currentSeasonConfig.colors.primary }">🌟 当季推荐</h4>
      <div class="recommendation-tags">
        <span 
          v-for="rec in currentSeasonConfig.recommendations" 
          :key="rec"
          class="rec-tag"
          :style="{ 
            borderColor: currentSeasonConfig.colors.primary,
            color: currentSeasonConfig.colors.primary 
          }"
        >
          {{ rec }}
        </span>
      </div>
    </div>

    <div class="timeline-actions">
      <button class="action-btn today-btn" @click="goToToday">
        📍 今天
      </button>
      <button class="action-btn play-btn" @click="toggleAutoPlay">
        {{ isAutoPlaying ? '⏸️ 暂停' : '▶️ 播放' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import seasonService from '@/services/seasonService'

const props = defineProps({
  initialMonth: {
    type: Number,
    default: null
  }
})

const emit = defineEmits(['seasonChange', 'monthChange'])

const seasons = seasonService.SEASONS
const months = seasonService.MONTH_NAMES

const currentMonth = ref(props.initialMonth || new Date().getMonth() + 1)
const isAutoPlaying = ref(false)
let autoPlayInterval = null

const currentSeason = computed(() => {
  return seasonService.getSeasonByMonth(currentMonth.value)
})

const currentSeasonConfig = computed(() => {
  return seasonService.getSeasonConfig(currentSeason.value)
})

const currentMonthName = computed(() => {
  return months[currentMonth.value - 1]
})

const currentSolarTerm = computed(() => {
  const date = new Date(2024, currentMonth.value - 1, 15)
  return seasonService.getCurrentSolarTerm(date)
})

const thumbPosition = computed(() => {
  return ((currentMonth.value - 1) / 11) * 100
})

const visibleSolarTerms = computed(() => {
  return seasonService.SOLAR_TERMS.filter(term => {
    return term.month === currentMonth.value || 
           term.month === currentMonth.value - 1 ||
           term.month === currentMonth.value + 1
  })
})

const handleSliderChange = (event) => {
  currentMonth.value = parseInt(event.target.value)
}

const selectMonth = (month) => {
  currentMonth.value = month
}

const selectSolarTerm = (term) => {
  currentMonth.value = term.month
}

const isCurrentTerm = (term) => {
  return term.month === currentMonth.value
}

const getTermPosition = (term) => {
  return ((term.month - 1) / 11) * 100
}

const goToToday = () => {
  currentMonth.value = new Date().getMonth() + 1
}

const toggleAutoPlay = () => {
  isAutoPlaying.value = !isAutoPlaying.value
  
  if (isAutoPlaying.value) {
    autoPlayInterval = setInterval(() => {
      currentMonth.value = currentMonth.value >= 12 ? 1 : currentMonth.value + 1
    }, 2000)
  } else {
    clearInterval(autoPlayInterval)
  }
}

watch(currentMonth, (newMonth) => {
  emit('monthChange', newMonth)
  emit('seasonChange', currentSeason.value)
})

watch(currentSeason, (newSeason) => {
  document.body.style.setProperty('--season-primary', currentSeasonConfig.value.colors.primary)
  document.body.style.setProperty('--season-secondary', currentSeasonConfig.value.colors.secondary)
})

onMounted(() => {
  emit('seasonChange', currentSeason.value)
})

onBeforeUnmount(() => {
  if (autoPlayInterval) {
    clearInterval(autoPlayInterval)
  }
})
</script>

<style scoped>
.timeline-slider {
  padding: 15px 20px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  transition: background-color 0.5s ease;
  pointer-events: auto;
}

.timeline-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
}

.season-icon {
  width: 50px;
  height: 50px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.season-info {
  flex: 1;
}

.season-name {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 2px;
}

.season-desc {
  font-size: 12px;
  color: #666;
}

.current-date {
  text-align: right;
}

.current-date .month {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.current-date .solar-term {
  display: block;
  font-size: 11px;
  color: #888;
  margin-top: 2px;
}

.slider-container {
  position: relative;
  height: 60px;
  margin: 10px 0;
}

.season-track {
  display: flex;
  height: 30px;
  border-radius: 15px;
  overflow: hidden;
  margin-bottom: 10px;
}

.season-segment {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.3s ease;
}

.segment-icon {
  font-size: 16px;
}

.month-track {
  display: flex;
  justify-content: space-between;
  position: relative;
  padding: 0 5px;
}

.month-marker {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: transform 0.2s;
}

.month-marker:hover {
  transform: scale(1.1);
}

.month-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ddd;
  transition: all 0.2s;
}

.month-marker.active .month-dot {
  background: var(--season-primary, #FF69B4);
  box-shadow: 0 0 8px var(--season-primary, #FF69B4);
}

.month-label {
  font-size: 10px;
  color: #888;
  margin-top: 4px;
}

.month-marker.active .month-label {
  color: #333;
  font-weight: bold;
}

.slider-thumb {
  position: absolute;
  top: 30px;
  transform: translateX(-50%);
  transition: left 0.3s ease;
  pointer-events: none;
}

.thumb-inner {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 3px solid #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.month-slider {
  position: absolute;
  top: 25px;
  left: 0;
  width: 100%;
  height: 30px;
  opacity: 0;
  cursor: pointer;
  z-index: 10;
}

.solar-terms-bar {
  position: relative;
  height: 25px;
  margin: 5px 0;
}

.term-marker {
  position: absolute;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: transform 0.2s;
}

.term-marker:hover {
  transform: translateX(-50%) scale(1.1);
}

.term-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ccc;
}

.term-marker.current .term-dot {
  background: var(--season-primary, #FF69B4);
}

.term-name {
  font-size: 9px;
  color: #888;
  white-space: nowrap;
}

.term-marker.current .term-name {
  color: #333;
  font-weight: bold;
}

.season-recommendations {
  margin: 15px 0;
  padding: 12px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 10px;
}

.season-recommendations h4 {
  margin: 0 0 10px 0;
  font-size: 14px;
}

.recommendation-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.rec-tag {
  padding: 4px 12px;
  border: 1px solid;
  border-radius: 15px;
  font-size: 12px;
  background: rgba(255, 255, 255, 0.8);
  transition: all 0.2s;
}

.rec-tag:hover {
  background: rgba(255, 255, 255, 1);
  transform: translateY(-1px);
}

.timeline-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.action-btn {
  flex: 1;
  padding: 10px;
  border: none;
  border-radius: 20px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.today-btn {
  background: rgba(255, 255, 255, 0.8);
  color: #333;
}

.today-btn:hover {
  background: #fff;
}

.play-btn {
  background: var(--season-primary, #FF69B4);
  color: #fff;
}

.play-btn:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}
</style>
