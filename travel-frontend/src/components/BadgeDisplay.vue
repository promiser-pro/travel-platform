<template>
  <div class="badge-display" v-if="badges && badges.length > 0">
    <div class="badge-header">
      <span class="badge-title">🏅 我的徽章</span>
      <span class="badge-count">{{ badges.length }}</span>
    </div>
    <div class="badge-scroll">
      <div 
        v-for="badge in displayBadges" 
        :key="badge.id"
        class="badge-chip"
        :style="{ borderColor: getBadgeColor(badge.badgeLevel) }"
        @click="showBadgeDetail(badge)"
      >
        <span class="chip-icon">{{ badge.badgeIcon }}</span>
        <span class="chip-name">{{ badge.badgeName }}</span>
      </div>
      <div v-if="badges.length > maxDisplay" class="more-badge" @click="$emit('showAll')">
        +{{ badges.length - maxDisplay }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import footprintService from '@/services/footprintService'

const props = defineProps({
  badges: {
    type: Array,
    default: () => []
  },
  maxDisplay: {
    type: Number,
    default: 5
  }
})

const emit = defineEmits(['showAll', 'select'])

const displayBadges = computed(() => {
  return props.badges.slice(0, props.maxDisplay)
})

const getBadgeColor = (level) => {
  const config = footprintService.getBadgeLevelConfig(level)
  return config.color
}

const showBadgeDetail = (badge) => {
  emit('select', badge)
}
</script>

<style scoped>
.badge-display {
  padding: 10px 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  margin-bottom: 10px;
}

.badge-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.badge-title {
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
}

.badge-count {
  background: rgba(255, 215, 0, 0.2);
  color: #ffd700;
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px;
}

.badge-scroll {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 5px;
}

.badge-scroll::-webkit-scrollbar {
  height: 4px;
}

.badge-scroll::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
}

.badge-chip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid transparent;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.badge-chip:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-1px);
}

.chip-icon {
  font-size: 14px;
}

.chip-name {
  color: #fff;
  font-size: 12px;
}

.more-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px 12px;
  background: rgba(58, 158, 255, 0.2);
  border-radius: 20px;
  color: #3a9eff;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}

.more-badge:hover {
  background: rgba(58, 158, 255, 0.3);
}
</style>
