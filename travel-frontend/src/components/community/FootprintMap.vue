<template>
  <div class="footprint-map">
    <h3 class="map-title">旅行足迹</h3>
    <div class="map-container">
      <svg width="400" height="300" viewBox="0 0 1000 700" class="china-map">
        <!-- 中国地图SVG路径 -->
        <g id="provinces">
          <!-- 北京 -->
          <path 
            d="M840,180 Q860,160 880,170 T900,190 Q890,210 870,200 T840,180" 
            :class="{ 'highlighted': locations.includes('北京') }" 
            data-name="北京"
          />
          <!-- 上海 -->
          <path 
            d="M700,320 Q720,300 740,310 T760,330 Q750,350 730,340 T700,320" 
            :class="{ 'highlighted': locations.includes('上海') }" 
            data-name="上海"
          />
          <!-- 杭州 -->
          <path 
            d="M680,300 Q700,280 720,290 T740,310 Q730,330 710,320 T680,300" 
            :class="{ 'highlighted': locations.includes('杭州') }" 
            data-name="杭州"
          />
          <!-- 成都 -->
          <path 
            d="M400,350 Q420,330 440,340 T460,360 Q450,380 430,370 T400,350" 
            :class="{ 'highlighted': locations.includes('成都') }" 
            data-name="成都"
          />
          <!-- 西安 -->
          <path 
            d="M500,250 Q520,230 540,240 T560,260 Q550,280 530,270 T500,250" 
            :class="{ 'highlighted': locations.includes('西安') }" 
            data-name="西安"
          />
          <!-- 其他省份可以继续添加 -->
        </g>
        
        <!-- 高亮动画 -->
        <g v-for="location in locations" :key="location" class="pulse" :style="getPulseStyle(location)"></g>
      </svg>
      
      <div class="location-list" v-if="locations.length > 0">
        <h4>已识别地点</h4>
        <ul>
          <li v-for="(location, index) in locations" :key="index">
            <span class="location-dot"></span>
            {{ location }}
          </li>
        </ul>
      </div>
      
      <div class="no-locations" v-else>
        <p>未识别地点，可手动添加</p>
        <div class="add-location">
          <el-select v-model="selectedLocation" placeholder="选择地点">
            <el-option 
              v-for="city in availableCities" 
              :key="city" 
              :label="city" 
              :value="city"
            />
          </el-select>
          <el-button type="primary" @click="addLocation">添加</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, defineProps, defineEmits } from 'vue'

const props = defineProps({
  content: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['locations-updated'])

const locations = ref([])
const selectedLocation = ref('')

// 可用城市列表
const availableCities = [
  '北京', '上海', '广州', '深圳', '杭州', '成都', '西安', '南京', '武汉', '重庆',
  '厦门', '青岛', '大连', '三亚', '丽江', '大理', '桂林', '黄山', '庐山', '泰山'
]

// 从内容中提取地点
const extractLocations = () => {
  const content = props.content
  if (!content) return []
  
  // 地点词库
  const locationKeywords = availableCities
  
  // 提取匹配的地点
  const foundLocations = []
  locationKeywords.forEach(city => {
    if (content.includes(city)) {
      foundLocations.push(city)
    }
  })
  
  return [...new Set(foundLocations)] // 去重
}

// 初始化时提取地点
const initLocations = () => {
  locations.value = extractLocations()
  emit('locations-updated', locations.value)
}

// 添加地点
const addLocation = () => {
  if (selectedLocation.value && !locations.value.includes(selectedLocation.value)) {
    locations.value.push(selectedLocation.value)
    emit('locations-updated', locations.value)
    selectedLocation.value = ''
  }
}

// 获取脉冲动画样式
const getPulseStyle = (location) => {
  // 这里简化处理，实际项目中应该根据地点位置计算坐标
  const positionMap = {
    '北京': { x: 870, y: 180 },
    '上海': { x: 730, y: 320 },
    '杭州': { x: 710, y: 300 },
    '成都': { x: 430, y: 350 },
    '西安': { x: 530, y: 250 }
  }
  
  const position = positionMap[location] || { x: 500, y: 350 }
  return {
    left: `${position.x}px`,
    top: `${position.y}px`
  }
}

// 初始化
initLocations()
</script>

<style scoped>
.footprint-map {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 20px;
  margin: 20px 0;
}

.map-title {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 20px;
  text-align: center;
}

.map-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.china-map {
  width: 100%;
  max-width: 400px;
  height: auto;
  position: relative;
}

#provinces path {
  fill: rgba(255, 200, 150, 0.3);
  stroke: rgba(255, 200, 150, 0.5);
  stroke-width: 1;
  transition: all 0.3s ease;
  cursor: pointer;
}

#provinces path:hover {
  fill: rgba(255, 150, 100, 0.5);
}

#provinces path.highlighted {
  fill: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
  fill: #ff9a9e;
  stroke: #fff;
  stroke-width: 2;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    filter: brightness(1);
  }
  50% {
    filter: brightness(1.2);
  }
  100% {
    filter: brightness(1);
  }
}

.pulse {
  position: absolute;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(255, 150, 100, 0.6);
  transform: translate(-50%, -50%);
  animation: pulse-ring 2s infinite;
}

@keyframes pulse-ring {
  0% {
    transform: translate(-50%, -50%) scale(0.8);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) scale(2);
    opacity: 0;
  }
}

.location-list {
  width: 100%;
  max-width: 400px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 15px;
}

.location-list h4 {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 10px;
}

.location-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.location-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
}

.location-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ff9a9e;
  animation: pulse 2s infinite;
}

.no-locations {
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
  padding: 20px;
}

.add-location {
  display: flex;
  gap: 10px;
  margin-top: 15px;
  justify-content: center;
}

.add-location .el-select {
  width: 150px;
}

.add-location .el-select .el-input__wrapper {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
}

.add-location .el-select .el-input__wrapper input {
  color: #fff;
}

@media (max-width: 768px) {
  .china-map {
    max-width: 300px;
  }
  
  .add-location {
    flex-direction: column;
    align-items: center;
  }
  
  .add-location .el-select {
    width: 200px;
  }
}
</style>