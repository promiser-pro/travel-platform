<template>
  <div class="route-display-panel">
    <div class="panel-header">
      <h3>📍 {{ route.name }}</h3>
      <div class="header-actions">
        <button class="action-btn" @click="optimizeRoute" title="智能优化">
          ⚡ 优化
        </button>
        <button class="action-btn" @click="shareRoute" title="分享路线">
          📤 分享
        </button>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>
    </div>
    
    <div class="route-summary">
      <div class="summary-item">
        <span class="label">📅 天数</span>
        <span class="value">{{ route.totalDays }}天</span>
      </div>
      <div class="summary-item">
        <span class="label">💰 费用</span>
        <span class="value">¥{{ route.totalCost }}</span>
      </div>
      <div class="summary-item">
        <span class="label">📍 行程</span>
        <span class="value">{{ route.totalDistance }}公里</span>
      </div>
      <div class="summary-item score">
        <span class="label">⭐ 推荐指数</span>
        <span class="value">{{ route.score }}分</span>
      </div>
    </div>
    
    <div class="route-stops">
      <div 
        v-for="(stop, index) in route.stops" 
        :key="stop.order"
        class="stop-item"
        :class="{ 'drag-over': dragOverIndex === index }"
        draggable="true"
        @dragstart="handleDragStart(index, $event)"
        @dragover.prevent="dragOverIndex = index"
        @dragleave="dragOverIndex = -1"
        @drop="handleDrop(index)"
        @dragend="dragOverIndex = -1"
      >
        <div class="stop-marker">
          <span class="stop-number">{{ stop.order }}</span>
        </div>
        
        <div class="stop-content">
          <div class="stop-header">
            <span class="stop-city">{{ stop.location.name }}</span>
            <button class="remove-btn" @click="removeStop(index)">×</button>
          </div>
          <h4 class="stop-name">{{ stop.attraction.name }}</h4>
          <div class="stop-info">
            <span class="info-item">
              <span class="icon">⏱️</span>
              {{ stop.stayDuration }}小时
            </span>
            <span class="info-item">
              <span class="icon">💰</span>
              ¥{{ stop.estimatedCost }}
            </span>
            <span class="info-item">
              <span class="icon">⭐</span>
              {{ stop.attraction.rating }}
            </span>
          </div>
        </div>
        
        <div v-if="index < route.stops.length - 1" class="transport-segment">
          <div class="transport-line" :style="{ borderColor: getTransportColor(index) }">
            <span class="transport-icon">{{ getTransportIcon(index) }}</span>
          </div>
          <div class="transport-info">
            <span>{{ route.transportSegments[index].duration }}分钟</span>
            <span>{{ route.transportSegments[index].distance }}公里</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="panel-footer">
      <button class="btn-secondary" @click="$emit('edit', route)">
        ✏️ 编辑路线
      </button>
      <button class="btn-primary" @click="exportRoute">
        📥 导出行程
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import routeService from '@/services/routeService'

const props = defineProps({
  route: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'edit', 'update', 'share'])

const dragOverIndex = ref(-1)
const draggedIndex = ref(-1)

const getTransportIcon = (index) => {
  const segment = props.route.transportSegments[index]
  if (!segment) return '🚗'
  return routeService.TRANSPORT_TYPES[segment.transportType]?.icon || '🚗'
}

const getTransportColor = (index) => {
  const segment = props.route.transportSegments[index]
  if (!segment) return '#45B7D1'
  return routeService.TRANSPORT_TYPES[segment.transportType]?.color || '#45B7D1'
}

const handleDragStart = (index, event) => {
  draggedIndex.value = index
  event.dataTransfer.effectAllowed = 'move'
}

const handleDrop = (targetIndex) => {
  if (draggedIndex.value === -1 || draggedIndex.value === targetIndex) return
  
  const newStops = [...props.route.stops]
  const draggedStop = newStops[draggedIndex.value]
  newStops.splice(draggedIndex.value, 1)
  newStops.splice(targetIndex, 0, draggedStop)
  
  newStops.forEach((stop, i) => {
    stop.order = i + 1
  })
  
  const newTransportSegments = []
  for (let i = 0; i < newStops.length - 1; i++) {
    const from = newStops[i].location
    const to = newStops[i + 1].location
    const segment = routeService.createTransportSegment 
      ? routeService.createTransportSegment(from, to, 'any')
      : props.route.transportSegments[i] || {}
    newTransportSegments.push(segment)
  }
  
  emit('update', {
    ...props.route,
    stops: newStops,
    transportSegments: newTransportSegments
  })
  
  draggedIndex.value = -1
  dragOverIndex.value = -1
}

const removeStop = (index) => {
  if (props.route.stops.length <= 2) {
    alert('路线至少需要保留2个景点')
    return
  }
  
  const newStops = props.route.stops.filter((_, i) => i !== index)
  newStops.forEach((stop, i) => {
    stop.order = i + 1
  })
  
  emit('update', {
    ...props.route,
    stops: newStops
  })
}

const optimizeRoute = () => {
  const stops = [...props.route.stops]
  const optimized = [stops[0]]
  const remaining = stops.slice(1)
  
  while (remaining.length > 0) {
    const current = optimized[optimized.length - 1]
    let nearestIndex = 0
    let nearestDistance = Infinity
    
    remaining.forEach((stop, index) => {
      const dist = routeService.calculateDistance(
        current.location.coordinates,
        stop.location.coordinates
      )
      if (dist < nearestDistance) {
        nearestDistance = dist
        nearestIndex = index
      }
    })
    
    optimized.push(remaining[nearestIndex])
    remaining.splice(nearestIndex, 1)
  }
  
  optimized.forEach((stop, i) => {
    stop.order = i + 1
  })
  
  emit('update', {
    ...props.route,
    stops: optimized
  })
}

const shareRoute = () => {
  emit('share', props.route)
}

const exportRoute = () => {
  let content = `🗺️ ${props.route.name}\n\n`
  content += `📅 天数: ${props.route.totalDays}天\n`
  content += `💰 费用: ¥${props.route.totalCost}\n`
  content += `📍 行程: ${props.route.totalDistance}公里\n\n`
  content += `📍 行程安排:\n`
  
  props.route.stops.forEach((stop, index) => {
    content += `\n${index + 1}. ${stop.attraction.name} (${stop.location.name})\n`
    content += `   ⏱️ ${stop.stayDuration}小时 | 💰 ¥${stop.estimatedCost} | ⭐ ${stop.attraction.rating}\n`
    
    if (index < props.route.stops.length - 1) {
      const segment = props.route.transportSegments[index]
      if (segment) {
        content += `   ${getTransportIcon(index)} ${segment.duration}分钟 | ${segment.distance}公里\n`
      }
    }
  })
  
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.route.name}.txt`
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<style scoped>
.route-display-panel {
  width: 320px;
  background: rgba(20, 30, 50, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  border: 1px solid rgba(58, 158, 255, 0.3);
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: linear-gradient(135deg, rgba(255, 165, 0, 0.2), rgba(255, 140, 0, 0.1));
  border-bottom: 1px solid rgba(255, 165, 0, 0.2);
}

.panel-header h3 {
  margin: 0;
  color: #fff;
  font-size: 16px;
}

.header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.action-btn {
  padding: 6px 10px;
  border: 1px solid rgba(255, 165, 0, 0.3);
  border-radius: 6px;
  background: transparent;
  color: #ffa500;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: rgba(255, 165, 0, 0.2);
}

.close-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 20px;
  cursor: pointer;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #fff;
}

.route-summary {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  padding: 15px 20px;
  background: rgba(255, 255, 255, 0.02);
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-item .label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

.summary-item .value {
  font-size: 14px;
  color: #fff;
  font-weight: 500;
}

.summary-item.score .value {
  color: #ffa500;
}

.route-stops {
  max-height: 300px;
  overflow-y: auto;
  padding: 15px;
}

.stop-item {
  position: relative;
  padding-left: 40px;
  margin-bottom: 10px;
  cursor: grab;
}

.stop-item:active {
  cursor: grabbing;
}

.stop-item.drag-over {
  background: rgba(58, 158, 255, 0.1);
  border-radius: 8px;
}

.stop-marker {
  position: absolute;
  left: 0;
  top: 0;
}

.stop-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, #ffa500, #ff8c00);
  border-radius: 50%;
  color: #fff;
  font-size: 12px;
  font-weight: bold;
}

.stop-content {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  padding: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.stop-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.stop-city {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

.remove-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.3);
  font-size: 16px;
  cursor: pointer;
  transition: color 0.2s;
}

.remove-btn:hover {
  color: #ff6b6b;
}

.stop-name {
  margin: 0 0 8px 0;
  color: #fff;
  font-size: 14px;
}

.stop-info {
  display: flex;
  gap: 12px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
}

.info-item .icon {
  font-size: 12px;
}

.transport-segment {
  position: relative;
  padding: 10px 0 10px 12px;
}

.transport-line {
  position: absolute;
  left: 14px;
  top: 0;
  bottom: 0;
  width: 2px;
  border-left: 2px dashed #45B7D1;
}

.transport-icon {
  position: absolute;
  left: 6px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 14px;
  background: rgba(20, 30, 50, 0.95);
  padding: 2px;
}

.transport-info {
  display: flex;
  gap: 10px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

.panel-footer {
  display: flex;
  gap: 10px;
  padding: 15px 20px;
  border-top: 1px solid rgba(58, 158, 255, 0.2);
}

.btn-secondary, .btn-primary {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: rgba(255, 255, 255, 0.7);
}

.btn-secondary:hover {
  border-color: #fff;
  color: #fff;
}

.btn-primary {
  background: linear-gradient(135deg, #ffa500, #ff8c00);
  border: none;
  color: #fff;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(255, 165, 0, 0.4);
}
</style>
