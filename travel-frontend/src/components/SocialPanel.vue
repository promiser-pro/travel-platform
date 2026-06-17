<template>
  <div class="social-panel">
    <div class="panel-header">
      <h3>💬 旅友互动</h3>
      <span class="online-count">{{ onlineCount }} 人在线</span>
      <button class="close-btn" @click="$emit('close')">×</button>
    </div>

    <div class="tabs">
      <button 
        :class="['tab-btn', { active: activeTab === 'feed' }]"
        @click="activeTab = 'feed'"
      >
        📰 动态
      </button>
      <button 
        :class="['tab-btn', { active: activeTab === 'markers' }]"
        @click="activeTab = 'markers'"
      >
        📍 标记
      </button>
      <button 
        :class="['tab-btn', { active: activeTab === 'post' }]"
        @click="activeTab = 'post'"
      >
        ✏️ 发布
      </button>
    </div>

    <div class="tab-content">
      <div v-if="activeTab === 'feed'" class="feed-tab">
        <div class="feed-list">
          <div 
            v-for="marker in markers" 
            :key="marker.id"
            class="feed-item"
          >
            <div class="feed-header">
              <span class="user-avatar">👤</span>
              <div class="user-info">
                <span class="user-name">{{ marker.user }}</span>
                <span class="feed-time">{{ marker.time }}</span>
              </div>
              <span class="feed-type" :class="marker.type">
                {{ getTypeIcon(marker.type) }}
              </span>
            </div>
            <div class="feed-content">
              {{ marker.content }}
            </div>
            <div class="feed-actions">
              <button class="action-btn" @click="likeMarker(marker)">
                ❤️ {{ marker.likes }}
              </button>
              <button class="action-btn" @click="commentOnMarker(marker)">
                💬 评论
              </button>
              <button class="action-btn" @click="locateMarker(marker)">
                📍 定位
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'markers'" class="markers-tab">
        <div class="marker-filters">
          <button 
            v-for="type in markerTypes" 
            :key="type.value"
            :class="['filter-btn', { active: selectedType === type.value }]"
            @click="selectedType = type.value"
          >
            {{ type.icon }} {{ type.label }}
          </button>
        </div>
        <div class="marker-list">
          <div 
            v-for="marker in filteredMarkers" 
            :key="marker.id"
            class="marker-item"
            @click="locateMarker(marker)"
          >
            <span class="marker-icon">{{ getTypeIcon(marker.type) }}</span>
            <div class="marker-content">
              <span class="marker-text">{{ marker.content }}</span>
              <span class="marker-user">by {{ marker.user }}</span>
            </div>
            <span class="marker-likes">❤️ {{ marker.likes }}</span>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'post'" class="post-tab">
        <div class="post-form">
          <div class="form-group">
            <label>类型</label>
            <div class="type-selector">
              <button 
                v-for="type in markerTypes" 
                :key="type.value"
                :class="['type-btn', { active: newMarker.type === type.value }]"
                @click="newMarker.type = type.value"
              >
                {{ type.icon }} {{ type.label }}
              </button>
            </div>
          </div>
          
          <div class="form-group">
            <label>内容</label>
            <textarea 
              v-model="newMarker.content"
              placeholder="分享你的旅行见闻..."
              rows="3"
            ></textarea>
          </div>

          <div class="form-group">
            <label>位置</label>
            <div class="location-input">
              <input 
                v-model="newMarker.location"
                placeholder="点击地图选择位置"
                readonly
              />
              <button class="pick-btn" @click="enableLocationPick">
                📍 选点
              </button>
            </div>
          </div>

          <button 
            class="submit-btn" 
            @click="submitMarker"
            :disabled="!canSubmit"
          >
            发布动态
          </button>
        </div>
      </div>
    </div>

    <div v-if="isPickingLocation" class="pick-overlay">
      <div class="pick-hint">
        点击地图选择位置
        <button @click="cancelPick">取消</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import heatmapService from '@/services/heatmapService'

const emit = defineEmits(['close', 'locateMarker', 'enablePick', 'newMarker'])

const activeTab = ref('feed')
const markers = ref([])
const selectedType = ref('all')
const onlineCount = ref(1234)
const isPickingLocation = ref(false)

const newMarker = ref({
  type: 'tip',
  content: '',
  location: '',
  coord: null
})

const markerTypes = [
  { value: 'all', label: '全部', icon: '📋' },
  { value: 'photo', label: '照片', icon: '📷' },
  { value: 'tip', label: '攻略', icon: '💡' },
  { value: 'warning', label: '提醒', icon: '⚠️' }
]

const filteredMarkers = computed(() => {
  if (selectedType.value === 'all') return markers.value
  return markers.value.filter(m => m.type === selectedType.value)
})

const canSubmit = computed(() => {
  return newMarker.value.content.trim() && newMarker.value.coord
})

const getTypeIcon = (type) => {
  const icons = {
    photo: '📷',
    tip: '💡',
    warning: '⚠️'
  }
  return icons[type] || '📌'
}

const likeMarker = (marker) => {
  marker.likes++
}

const commentOnMarker = (marker) => {
  console.log('评论:', marker.id)
}

const locateMarker = (marker) => {
  emit('locateMarker', marker)
}

const enableLocationPick = () => {
  isPickingLocation.value = true
  emit('enablePick')
}

const cancelPick = () => {
  isPickingLocation.value = false
}

const setLocation = (coord, name) => {
  newMarker.value.coord = coord
  newMarker.value.location = name || `${coord[0].toFixed(2)}, ${coord[1].toFixed(2)}`
  isPickingLocation.value = false
}

const submitMarker = () => {
  if (!canSubmit.value) return
  
  const marker = heatmapService.addSocialMarker({
    type: newMarker.value.type,
    coord: newMarker.value.coord,
    content: newMarker.value.content,
    user: '我'
  })
  
  markers.value.unshift(marker)
  
  newMarker.value = {
    type: 'tip',
    content: '',
    location: '',
    coord: null
  }
  
  activeTab.value = 'feed'
  emit('newMarker', marker)
}

const loadMarkers = () => {
  markers.value = heatmapService.generateSocialMarkers()
}

onMounted(() => {
  loadMarkers()
})

defineExpose({
  setLocation,
  cancelPick
})
</script>

<style scoped>
.social-panel {
  width: 340px;
  max-height: 80vh;
  background: rgba(20, 30, 50, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  border: 1px solid rgba(100, 150, 255, 0.3);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(100, 150, 255, 0.2);
}

.panel-header h3 {
  color: #fff;
  margin: 0;
  font-size: 18px;
}

.online-count {
  color: #4CAF50;
  font-size: 12px;
}

.close-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 24px;
  cursor: pointer;
}

.tabs {
  display: flex;
  border-bottom: 1px solid rgba(100, 150, 255, 0.2);
}

.tab-btn {
  flex: 1;
  padding: 12px;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 13px;
  cursor: pointer;
  border-bottom: 2px solid transparent;
}

.tab-btn.active {
  color: #6496FF;
  border-bottom-color: #6496FF;
}

.tab-content {
  flex: 1;
  overflow-y: auto;
  padding: 15px;
}

.feed-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.feed-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 12px;
}

.feed-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.user-avatar {
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.user-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.user-name {
  color: #fff;
  font-size: 13px;
}

.feed-time {
  color: rgba(255, 255, 255, 0.4);
  font-size: 11px;
}

.feed-type {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.feed-type.photo { background: rgba(255, 107, 107, 0.2); }
.feed-type.tip { background: rgba(78, 205, 196, 0.2); }
.feed-type.warning { background: rgba(255, 193, 7, 0.2); }

.feed-content {
  color: rgba(255, 255, 255, 0.9);
  font-size: 13px;
  line-height: 1.5;
  margin-bottom: 10px;
}

.feed-actions {
  display: flex;
  gap: 10px;
}

.action-btn {
  background: rgba(255, 255, 255, 0.05);
  border: none;
  color: rgba(255, 255, 255, 0.6);
  padding: 6px 12px;
  border-radius: 15px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.marker-filters {
  display: flex;
  gap: 8px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.filter-btn {
  background: rgba(255, 255, 255, 0.05);
  border: none;
  color: rgba(255, 255, 255, 0.6);
  padding: 6px 12px;
  border-radius: 15px;
  font-size: 12px;
  cursor: pointer;
}

.filter-btn.active {
  background: rgba(100, 150, 255, 0.3);
  color: #fff;
}

.marker-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.marker-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  cursor: pointer;
}

.marker-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.marker-icon {
  font-size: 20px;
}

.marker-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.marker-text {
  color: #fff;
  font-size: 12px;
}

.marker-user {
  color: rgba(255, 255, 255, 0.4);
  font-size: 10px;
}

.marker-likes {
  color: rgba(255, 255, 255, 0.5);
  font-size: 11px;
}

.post-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.form-group label {
  display: block;
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  margin-bottom: 8px;
}

.type-selector {
  display: flex;
  gap: 8px;
}

.type-btn {
  flex: 1;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
  cursor: pointer;
}

.type-btn.active {
  background: rgba(100, 150, 255, 0.3);
  border-color: #6496FF;
  color: #fff;
}

textarea {
  width: 100%;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  padding: 12px;
  color: #fff;
  font-size: 13px;
  resize: none;
}

textarea::placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.location-input {
  display: flex;
  gap: 8px;
}

.location-input input {
  flex: 1;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  padding: 10px;
  color: #fff;
  font-size: 13px;
}

.pick-btn {
  background: rgba(100, 150, 255, 0.3);
  border: none;
  border-radius: 10px;
  padding: 10px 15px;
  color: #fff;
  cursor: pointer;
}

.submit-btn {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #6496FF, #4A7AFF);
  border: none;
  border-radius: 10px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.submit-btn:not(:disabled):hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(100, 150, 255, 0.4);
}

.pick-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.pick-hint {
  background: rgba(20, 30, 50, 0.95);
  padding: 20px 30px;
  border-radius: 15px;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 15px;
}

.pick-hint button {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: #fff;
  padding: 8px 15px;
  border-radius: 8px;
  cursor: pointer;
}
</style>
