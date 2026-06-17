<template>
  <div class="china-map-container" :class="currentTheme">
    <SeasonBorder :season="currentTheme" :transitionProgress="seasonTransitionProgress" />
    <div class="title">🇨🇳 中国旅游景点分布图</div>
    <div class="tooltip">鼠标悬停查看详情 | 滚轮缩放 | 拖拽移动 | 点击下钻至县级查看景点光柱</div>
    
    <!-- 搜索和筛选面板 -->
    <div class="search-filter-panel">
      <div class="search-row">
        <div class="search-box">
          <input 
            type="text" 
            v-model="searchKeyword" 
            placeholder="搜索景点名称、城市..."
            @input="handleSearch"
            class="search-input"
          />
          <button @click="clearSearch" class="clear-btn" v-if="searchKeyword">×</button>
          <div class="search-suggestions" v-if="showSuggestions && searchSuggestions.length > 0">
            <div 
              v-for="suggestion in searchSuggestions" 
              :key="suggestion.slug"
              class="suggestion-item"
              @click="selectSuggestion(suggestion)"
            >
              <span class="suggestion-name">{{ suggestion.name }}</span>
              <span class="suggestion-location">{{ suggestion.province }} {{ suggestion.city }}</span>
            </div>
          </div>
        </div>
        
        <div class="filter-toggle" @click="showFilters = !showFilters">
          <span>🔍</span> 筛选
          <span class="filter-count" v-if="activeFilterCount > 0">{{ activeFilterCount }}</span>
        </div>
        
        <!-- 主题切换 -->
        <div class="theme-switcher">
          <span class="theme-label">风格</span>
          <button 
            v-for="theme in themes" 
            :key="theme.value"
            :class="['theme-btn', { active: currentTheme === theme.value }]"
            @click="switchTheme(theme.value)"
            :title="theme.label"
          >
            {{ theme.icon }}
          </button>
        </div>
      </div>
      
      <div class="filter-panel" v-if="showFilters">
        <div class="filter-group">
          <label>景点类型</label>
          <div class="filter-options">
            <button 
              v-for="type in attractionTypes" 
              :key="type.value"
              :class="['filter-btn', { active: filters.type === type.value }]"
              @click="setFilter('type', type.value)"
            >
              {{ type.label }}
            </button>
          </div>
        </div>
        
        <div class="filter-group">
          <label>价格区间</label>
          <div class="filter-options">
            <button 
              v-for="price in priceRanges" 
              :key="price.value"
              :class="['filter-btn', { active: filters.price === price.value }]"
              @click="setFilter('price', price.value)"
            >
              {{ price.label }}
            </button>
          </div>
        </div>
        
        <div class="filter-group">
          <label>评分范围</label>
          <div class="filter-options">
            <button 
              v-for="rating in ratingRanges" 
              :key="rating.value"
              :class="['filter-btn', { active: filters.rating === rating.value }]"
              @click="setFilter('rating', rating.value)"
            >
              {{ rating.label }}
            </button>
          </div>
        </div>
        
        <div class="filter-group">
          <label>特色标签</label>
          <div class="filter-options tag-options">
            <button 
              v-for="tag in featureTags" 
              :key="tag.value"
              :class="['filter-btn tag-btn', { active: filters.tags.includes(tag.value) }]"
              @click="toggleTag(tag.value)"
            >
              {{ tag.label }}
            </button>
          </div>
        </div>
        
        <div class="filter-actions">
          <button class="reset-btn" @click="resetFilters">重置筛选</button>
          <button class="apply-btn" @click="applyFilters">应用筛选</button>
        </div>
      </div>
    </div>
    
    <!-- 路线规划面板 -->
    <div class="route-panel" v-if="routeMode">
      <div class="route-header">
        <h4>🗺️ 路线规划</h4>
        <button class="close-route-btn" @click="exitRouteMode">×</button>
      </div>
      <div class="route-stops">
        <div v-for="(stop, index) in routeStops" :key="index" class="route-stop">
          <span class="stop-number">{{ index + 1 }}</span>
          <span class="stop-name">{{ stop.name }}</span>
          <button class="remove-stop" @click="removeStop(index)">×</button>
        </div>
        <div class="route-empty" v-if="routeStops.length === 0">
          点击景点添加到路线
        </div>
      </div>
      <div class="route-info" v-if="routeStops.length > 1">
        <p>预计时间: {{ estimatedTime }}</p>
        <p>预估费用: ¥{{ estimatedCost }}</p>
      </div>
      <div class="route-actions">
        <button class="optimize-btn" @click="optimizeRoute" v-if="routeStops.length > 2">
          智能优化
        </button>
        <button class="generate-btn" @click="generateRoutePlan" v-if="routeStops.length >= 2">
          生成行程
        </button>
      </div>
    </div>
    
    <!-- 路线规划面板 -->
    <RouteInput 
      v-if="showRouteInput"
      @close="showRouteInput = false"
      @generate="handleRouteGenerate"
      class="route-input-container"
    />
    
    <RouteDisplay 
      v-if="currentRoute"
      :route="currentRoute"
      @close="currentRoute = null"
      @update="handleRouteUpdate"
      @share="handleRouteShare"
      class="route-display-container"
    />
    
    <FootprintPanel 
      v-if="showFootprintPanel"
      @close="closeFootprintPanel"
      @share="handleFootprintShare"
      class="footprint-panel-container"
    />
    
    <div class="timeline-container">
      <TimelineSlider 
        v-if="showTimeline"
        @seasonChange="handleSeasonChange"
        @monthChange="handleMonthChange"
      />
    </div>
    
    <SeasonParticles 
      :season="currentSeason"
      :intensity="0.8"
    />
    
    <SeasonPanel 
      v-if="showSeasonPanel"
      :season="currentSeason"
      @close="showSeasonPanel = false"
      @select="handleSeasonAttractionSelect"
      class="season-panel-container"
    />
    
    <CrowdPanel 
      v-if="showCrowdPanel"
      @close="showCrowdPanel = false"
      @selectHotspot="handleHotspotSelect"
      class="crowd-panel-container"
    />
    
    <SocialPanel 
      v-if="showSocialPanel"
      ref="socialPanelRef"
      @close="showSocialPanel = false"
      @locateMarker="handleLocateMarker"
      @enablePick="handleEnablePick"
      @newMarker="handleNewMarker"
      class="social-panel-container"
    />
    
    <InkCanvas 
      :active="showInkMode"
      :intensity="0.6"
      :showPoem="true"
    />
    
    <InkPanel 
      v-if="showInkPanel"
      @close="showInkPanel = false"
      @selectSite="handleInkSiteSelect"
      @periodChange="handleInkPeriodChange"
      class="ink-panel-container"
    />
    
    <div ref="mapContainer" class="map-container"></div>
    
    <div class="control-panel">
      <button @click="goBack" class="back-btn">
        <span>←</span> 返回首页
      </button>
      <button v-if="currentLevel !== 'country'" @click="backToUpper" class="back-btn">
        <span>↑</span> {{ currentLevel === 'city' ? '返回省级' : '返回全国' }}
      </button>
      <button v-if="currentLevel === 'city'" @click="toggleRouteMode" :class="['back-btn', { 'route-active': routeMode }]">
        <span>🗺️</span> {{ routeMode ? '退出规划' : '路线规划' }}
      </button>
      <button @click="toggleFootprintMode" :class="['back-btn', { 'footprint-active': footprintMode }]">
        <span>👣</span> {{ footprintMode ? '退出足迹' : '记录足迹' }}
      </button>
      <button @click="openFootprintPanel" class="back-btn">
        <span>🏅</span> 我的足迹
      </button>
      <button @click="toggleSeasonPanel" :class="['back-btn', { 'season-active': showSeasonPanel }]">
        <span>🌸</span> {{ showSeasonPanel ? '关闭推荐' : '当季推荐' }}
      </button>
      <button @click="toggleHeatmap" :class="['back-btn', { 'heatmap-active': showHeatmap }]">
        <span>🔥</span> {{ showHeatmap ? '关闭热力' : '人流热力' }}
      </button>
      <button @click="openCrowdPanel" class="back-btn">
        <span>📊</span> 人流详情
      </button>
      <button @click="toggleSocialPanel" :class="['back-btn', { 'social-active': showSocialPanel }]">
        <span>💬</span> {{ showSocialPanel ? '关闭互动' : '旅友互动' }}
      </button>
      <button @click="toggleInkMode" :class="['back-btn', { 'ink-active': showInkMode }]">
        <span>📜</span> {{ showInkMode ? '退出水墨' : '水墨时空' }}
      </button>
      <button v-if="showInkMode" @click="openInkPanel" class="back-btn">
        <span>🏛️</span> 历史穿越
      </button>
      <button @click="showTimeline = !showTimeline" :class="['back-btn', { 'timeline-active': showTimeline }]">
        <span>📅</span> {{ showTimeline ? '隐藏时间轴' : '显示时间轴' }}
      </button>
    </div>
    
    <div v-if="footprintMode" class="footprint-guide">
      <div class="guide-content">
        <span class="guide-icon">👣</span>
        <span class="guide-text">足迹模式已开启：点击景点标记可记录您的旅行足迹</span>
        <span class="guide-hint">（点击县级区域查看景点）</span>
      </div>
    </div>
    
    <div class="info-panel">
      <h4>地图信息</h4>
      <p>当前层级: {{ levelText }}</p>
      <p>缩放级别: {{ currentZoom.toFixed(1) }}</p>
      <div v-if="currentLevel === 'city'" class="attraction-info">
        <p>景点数量: {{ filteredAttractionsCount }}</p>
        <p class="sweet-count">🌸 甜美风格: {{ sweetAttractionsCount }}</p>
      </div>
      <div v-else class="level-hint">
        <p class="hint-text">💡 点击区域进入下一级</p>
        <p class="hint-text">县级视图显示景点光柱</p>
      </div>
      <div class="legend">
        <h5>行政区划图例</h5>
        <div class="legend-item">
          <span class="legend-color province"></span>
          <span>省级行政区</span>
        </div>
        <div class="legend-item">
          <span class="legend-color city"></span>
          <span>地级市</span>
        </div>
        <div class="legend-item">
          <span class="legend-color district"></span>
          <span>区/县</span>
        </div>
      </div>
      <div v-if="currentLevel === 'city'" class="legend">
        <h5>景点光柱图例</h5>
        <div class="legend-item">
          <span class="legend-pillar super-hot"></span>
          <span>🔥 超热门 (200+)</span>
        </div>
        <div class="legend-item">
          <span class="legend-pillar hot"></span>
          <span>热门景点 (180-200)</span>
        </div>
        <div class="legend-item">
          <span class="legend-pillar medium"></span>
          <span>普通景点 (150-180)</span>
        </div>
        <div class="legend-item">
          <span class="legend-pillar normal"></span>
          <span>其他景点 (&lt;150)</span>
        </div>
        <div class="legend-item">
          <span class="legend-pillar sweet"></span>
          <span>🌸 甜美风格</span>
        </div>
      </div>
    </div>
    
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import api from '@/services/api'
import RouteInput from '@/components/RouteInput.vue'
import RouteDisplay from '@/components/RouteDisplay.vue'
import FootprintPanel from '@/components/FootprintPanel.vue'
import TimelineSlider from '@/components/TimelineSlider.vue'
import SeasonParticles from '@/components/SeasonParticles.vue'
import SeasonPanel from '@/components/SeasonPanel.vue'
import CrowdPanel from '@/components/CrowdPanel.vue'
import SocialPanel from '@/components/SocialPanel.vue'
import InkCanvas from '@/components/InkCanvas.vue'
import InkPanel from '@/components/InkPanel.vue'
import SeasonBorder from '@/components/SeasonBorder.vue'
import routeService from '@/services/routeService'
import footprintService from '@/services/footprintService'
import seasonService from '@/services/seasonService'
import heatmapService from '@/services/heatmapService'
import inkService from '@/services/inkService'

const mapContainer = ref(null)
const socialPanelRef = ref(null)
const router = useRouter()
let myChart = null
let chinaGeoJson = null
let provinceGeoJsonCache = {}
let cityGeoJsonCache = {}
let mapInitialized = false

const currentLevel = ref('country')
const currentProvince = ref('')
const currentProvinceCode = ref('')
const currentCity = ref('')
const currentCityCode = ref('')
const attractionsData = ref([])
const loading = ref(false)
const currentZoom = ref(1.2)

// 路线规划功能
const showRouteInput = ref(false)
const currentRoute = ref(null)

// 足迹功能
const showFootprintPanel = ref(false)
const footprintMode = ref(false)
const userFootprints = ref([])
const visitedProvinces = ref([])
const visitedCities = ref([])
const userStats = ref(null)

// 季节时间轴功能
const currentSeason = ref(seasonService.getSeasonByDate())
const currentMonth = ref(new Date().getMonth() + 1)
const showSeasonPanel = ref(false)
const showTimeline = ref(true)
const seasonalAttractions = ref([])
const seasonColors = ref(seasonService.getSeasonConfig(currentSeason.value).colors)
const seasonTransitionProgress = ref(0)

// 人流热力图功能
const showCrowdPanel = ref(false)
const showHeatmap = ref(false)
const heatmapData = ref([])
const crowdHotspots = ref([])

// 社交互动功能
const showSocialPanel = ref(false)
const isPickingLocation = ref(false)
const socialMarkers = ref([])

// 水墨时空穿梭功能
const showInkMode = ref(false)
const showInkPanel = ref(false)
const currentInkPeriod = ref('sui_tang')

// 搜索功能
const searchKeyword = ref('')
const showSuggestions = ref(false)
const searchSuggestions = ref([])

// 筛选功能
const showFilters = ref(false)
const filters = ref({
  type: '',
  price: '',
  rating: '',
  tags: []
})

const attractionTypes = [
  { label: '全部', value: '' },
  { label: '自然风光', value: 'nature' },
  { label: '历史人文', value: 'history' },
  { label: '主题乐园', value: 'park' },
  { label: '城市景观', value: 'city' }
]

const priceRanges = [
  { label: '全部', value: '' },
  { label: '免费', value: 'free' },
  { label: '50元以下', value: 'low' },
  { label: '50-100元', value: 'medium' },
  { label: '100元以上', value: 'high' }
]

const ratingRanges = [
  { label: '全部', value: '' },
  { label: '4.5分以上', value: 'high' },
  { label: '4.0-4.5分', value: 'medium' },
  { label: '4.0分以下', value: 'low' }
]

const featureTags = [
  { label: '亲子', value: 'family' },
  { label: '情侣', value: 'couple' },
  { label: '摄影', value: 'photo' },
  { label: '徒步', value: 'hiking' },
  { label: '美食', value: 'food' },
  { label: '购物', value: 'shopping' }
]

// 主题切换
const currentTheme = ref('spring')
const themes = [
  { label: '春', value: 'spring', icon: '🌸' },
  { label: '夏', value: 'summer', icon: '☀️' },
  { label: '秋', value: 'autumn', icon: '🍂' },
  { label: '冬', value: 'winter', icon: '❄️' }
]

// 路线规划
const routeMode = ref(false)
const routeStops = ref([])
const estimatedTime = ref('0小时')
const estimatedCost = ref(0)

const activeFilterCount = computed(() => {
  let count = 0
  if (filters.value.type) count++
  if (filters.value.price) count++
  if (filters.value.rating) count++
  count += filters.value.tags.length
  return count
})

const levelText = computed(() => {
  if (currentLevel.value === 'country') return '全国'
  if (currentLevel.value === 'province') return currentProvince.value
  return `${currentProvince.value} - ${currentCity.value}`
})

const filteredAttractionsCount = computed(() => {
  return getFilteredAttractions().length
})

const sweetAttractionsCount = computed(() => {
  return getFilteredAttractions().filter(a => a.style === 'sweet').length
})

// 搜索功能方法
const handleSearch = () => {
  if (!searchKeyword.value.trim()) {
    showSuggestions.value = false
    searchSuggestions.value = []
    renderCurrentMap()
    return
  }
  
  const keyword = searchKeyword.value.toLowerCase()
  searchSuggestions.value = attractionsData.value
    .filter(a => 
      a.name.toLowerCase().includes(keyword) ||
      a.province?.toLowerCase().includes(keyword) ||
      a.city?.toLowerCase().includes(keyword)
    )
    .slice(0, 5)
  
  showSuggestions.value = searchSuggestions.value.length > 0
  
  // 实时更新地图显示搜索结果
  renderCurrentMap()
}

const clearSearch = () => {
  searchKeyword.value = ''
  showSuggestions.value = false
  searchSuggestions.value = []
  renderCurrentMap()
}

const selectSuggestion = (suggestion) => {
  searchKeyword.value = suggestion.name
  showSuggestions.value = false
  
  // 重新渲染地图以显示选中的景点
  renderCurrentMap()
  
  // 高亮显示选中的景点
  setTimeout(() => {
    highlightAttraction(suggestion)
  }, 300)
}

const highlightAttraction = (attraction) => {
  if (!myChart || !attraction) return
  
  const filteredData = getFilteredAttractions()
  const dataIndex = filteredData.findIndex(a => a.slug === attraction.slug)
  
  if (dataIndex >= 0) {
    myChart.dispatchAction({
      type: 'showTip',
      seriesIndex: 0,
      dataIndex: dataIndex
    })
  }
}

// 筛选功能方法
const setFilter = (type, value) => {
  filters.value[type] = value
}

const toggleTag = (tag) => {
  const index = filters.value.tags.indexOf(tag)
  if (index > -1) {
    filters.value.tags.splice(index, 1)
  } else {
    filters.value.tags.push(tag)
  }
}

const resetFilters = () => {
  filters.value = {
    type: '',
    price: '',
    rating: '',
    tags: []
  }
  applyFilters()
}

const applyFilters = () => {
  showFilters.value = false
  renderCurrentMap()
}

const renderCurrentMap = () => {
  if (!myChart) return
  
  if (currentLevel.value === 'country' && chinaGeoJson) {
    renderMap(chinaGeoJson, attractionsData.value, 'country')
  } else if (currentLevel.value === 'province') {
    const provinceGeoJson = provinceGeoJsonCache[currentProvinceCode.value]
    if (provinceGeoJson) {
      renderMap(provinceGeoJson, attractionsData.value, 'province')
    }
  } else if (currentLevel.value === 'city') {
    const cityGeoJson = cityGeoJsonCache[currentCityCode.value]
    if (cityGeoJson) {
      renderMap(cityGeoJson, attractionsData.value, 'city')
    }
  }
}

// 主题切换方法
const switchTheme = (theme) => {
  currentTheme.value = theme
  renderCurrentMap()
}

const getThemeColors = () => {
  if (currentTheme.value === 'season') {
    return seasonColors.value
  }
  
  const themeConfigs = {
    spring: {
      bg: '#fdf6f0',
      area: '#e8f5e9',
      border: '#81c784',
      emphasis: '#c8e6c9',
      text: '#2e7d32',
      gradient: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
      accent: '#ff9a9e'
    },
    summer: {
      bg: '#e3f2fd',
      area: '#bbdefb',
      border: '#42a5f5',
      emphasis: '#90caf9',
      text: '#1565c0',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      accent: '#f093fb'
    },
    autumn: {
      bg: '#fff3e0',
      area: '#ffe0b2',
      border: '#ffb74d',
      emphasis: '#ffcc80',
      text: '#e65100',
      gradient: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
      accent: '#f5576c'
    },
    winter: {
      bg: '#e8eaf6',
      area: '#c5cae9',
      border: '#7986cb',
      emphasis: '#9fa8da',
      text: '#303f9f',
      gradient: 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)',
      accent: '#a8edea'
    }
  }
  return themeConfigs[currentTheme.value] || themeConfigs.spring
}

// 路线规划方法
const toggleRouteMode = () => {
  if (currentRoute.value) {
    currentRoute.value = null
    renderCurrentMap()
  } else {
    showRouteInput.value = !showRouteInput.value
  }
}

const exitRouteMode = () => {
  showRouteInput.value = false
  currentRoute.value = null
}

const addToRoute = (attraction) => {
  if (routeStops.value.find(s => s.slug === attraction.slug)) {
    return
  }
  routeStops.value.push(attraction)
  calculateRouteInfo()
  drawRouteLine()
}

const removeStop = (index) => {
  routeStops.value.splice(index, 1)
  calculateRouteInfo()
  drawRouteLine()
}

const calculateRouteInfo = () => {
  if (routeStops.value.length < 2) {
    estimatedTime.value = '0小时'
    estimatedCost.value = 0
    return
  }
  
  let totalDistance = 0
  for (let i = 0; i < routeStops.value.length - 1; i++) {
    const from = routeStops.value[i].coord
    const to = routeStops.value[i + 1].coord
    totalDistance += calculateDistance(from, to)
  }
  
  const hours = Math.ceil(totalDistance / 100 * 2)
  estimatedTime.value = `${hours}小时`
  estimatedCost.value = Math.round(totalDistance * 0.5 + routeStops.value.length * 100)
}

const calculateDistance = (coord1, coord2) => {
  const R = 6371
  const dLat = (coord2[1] - coord1[1]) * Math.PI / 180
  const dLon = (coord2[0] - coord1[0]) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(coord1[1] * Math.PI / 180) * Math.cos(coord2[1] * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

const optimizeRoute = () => {
  // 简单的最近邻算法优化路线
  if (routeStops.value.length < 3) return
  
  const optimized = [routeStops.value[0]]
  const remaining = routeStops.value.slice(1)
  
  while (remaining.length > 0) {
    const current = optimized[optimized.length - 1]
    let nearestIndex = 0
    let nearestDistance = Infinity
    
    remaining.forEach((stop, index) => {
      const dist = calculateDistance(current.coord, stop.coord)
      if (dist < nearestDistance) {
        nearestDistance = dist
        nearestIndex = index
      }
    })
    
    optimized.push(remaining[nearestIndex])
    remaining.splice(nearestIndex, 1)
  }
  
  routeStops.value = optimized
  calculateRouteInfo()
  drawRouteLine()
}

const drawRouteLine = () => {
  if (!myChart || routeStops.value.length < 2) return
  
  const option = myChart.getOption()
  
  const routeSeries = {
    name: '路线',
    type: 'lines',
    coordinateSystem: 'geo',
    geoIndex: 0,
    zlevel: 20,
    effect: {
      show: true,
      period: 6,
      trailLength: 0.7,
      color: '#fff',
      symbolSize: 3
    },
    lineStyle: {
      color: '#ffa500',
      width: 2,
      curveness: 0.2
    },
    data: []
  }
  
  for (let i = 0; i < routeStops.value.length - 1; i++) {
    routeSeries.data.push({
      fromName: routeStops.value[i].name,
      toName: routeStops.value[i + 1].name,
      coords: [routeStops.value[i].coord, routeStops.value[i + 1].coord]
    })
  }
  
  const existingRouteIndex = option.series?.findIndex(s => s.name === '路线')
  if (existingRouteIndex > -1) {
    option.series[existingRouteIndex] = routeSeries
  } else {
    option.series = option.series || []
    option.series.push(routeSeries)
  }
  
  myChart.setOption(option)
}

const generateRoutePlan = () => {
  console.log('生成行程计划:', routeStops.value)
  alert(`行程已生成！共${routeStops.value.length}个景点，预计${estimatedTime.value}，费用约¥${estimatedCost.value}`)
}

// 路线规划处理方法
const handleRouteGenerate = (route) => {
  currentRoute.value = route
  showRouteInput.value = false
  drawRouteOnMap(route)
}

const handleRouteUpdate = (updatedRoute) => {
  currentRoute.value = updatedRoute
  drawRouteOnMap(updatedRoute)
}

const handleRouteShare = (route) => {
  let shareText = `🗺️ ${route.name}\n\n`
  shareText += `📅 ${route.totalDays}天 | 💰 ¥${route.totalCost} | 📍 ${route.totalDistance}公里\n\n`
  shareText += `行程安排:\n`
  route.stops.forEach((stop, i) => {
    shareText += `${i + 1}. ${stop.attraction.name} (${stop.location.name})\n`
  })
  
  if (navigator.share) {
    navigator.share({
      title: route.name,
      text: shareText
    })
  } else {
    navigator.clipboard.writeText(shareText)
    alert('路线已复制到剪贴板！')
  }
}

// 足迹功能方法
const toggleFootprintMode = () => {
  footprintMode.value = !footprintMode.value
  if (footprintMode.value) {
    routeMode.value = false
    showRouteInput.value = false
    currentRoute.value = null
  }
}

const openFootprintPanel = () => {
  showFootprintPanel.value = true
  loadFootprintData()
}

const closeFootprintPanel = () => {
  showFootprintPanel.value = false
}

const loadFootprintData = async () => {
  try {
    const [statsRes, mapDataRes] = await Promise.all([
      footprintService.getUserStats(),
      footprintService.getFootprintMapData()
    ])
    
    if (statsRes.success) {
      userStats.value = statsRes.data
    }
    
    if (mapDataRes.success && mapDataRes.data) {
      userFootprints.value = mapDataRes.data.markers || []
      visitedProvinces.value = mapDataRes.data.visitedProvinces || []
      visitedCities.value = mapDataRes.data.visitedCities || []
      renderCurrentMap()
    }
  } catch (error) {
    console.error('加载足迹数据失败:', error)
  }
}

const addAttractionToFootprint = async (attraction) => {
  try {
    const footprint = {
      scenicSpot: attraction.name,
      province: attraction.province,
      city: attraction.city,
      latitude: attraction.coord[1],
      longitude: attraction.coord[0],
      visitDate: new Date().toISOString().split('T')[0],
      notes: ''
    }
    
    const result = await footprintService.addFootprint(footprint)
    if (result.success) {
      await loadFootprintData()
      
      const badgesResult = await footprintService.checkBadges()
      if (badgesResult.success && badgesResult.data && badgesResult.data.length > 0) {
        console.log('获得新徽章:', badgesResult.data)
      }
      
      alert(`✅ 已将「${attraction.name}」添加到您的旅行足迹！`)
    } else {
      alert(result.message || '添加足迹失败')
    }
  } catch (error) {
    console.error('添加足迹失败:', error)
    alert('添加足迹失败，请稍后重试')
  }
}

const handleFootprintShare = (stats) => {
  const shareText = footprintService.generateShareText(stats)
  
  if (navigator.share) {
    navigator.share({
      title: '我的旅行足迹',
      text: shareText
    })
  } else {
    navigator.clipboard.writeText(shareText)
    alert('足迹信息已复制到剪贴板！')
  }
}

// 人流热力图方法
const toggleHeatmap = () => {
  showHeatmap.value = !showHeatmap.value
  if (showHeatmap.value) {
    loadHeatmapData()
  }
  renderCurrentMap()
}

const loadHeatmapData = () => {
  heatmapData.value = heatmapService.generateHeatmapData()
  crowdHotspots.value = heatmapService.generateCrowdData()
}

const openCrowdPanel = () => {
  showCrowdPanel.value = true
  loadHeatmapData()
}

const handleHotspotSelect = (hotspot) => {
  showCrowdPanel.value = false
  
  if (!mapInitialized || !myChart || !hotspot.coord) return
  
  myChart.setOption({
    geo: {
      center: hotspot.coord,
      zoom: 6
    }
  })
}

// 社交互动方法
const toggleSocialPanel = () => {
  showSocialPanel.value = !showSocialPanel.value
  if (showSocialPanel.value) {
    socialMarkers.value = heatmapService.generateSocialMarkers()
  }
}

const handleLocateMarker = (marker) => {
  if (!mapInitialized || !myChart || !marker.coord) return
  
  myChart.setOption({
    geo: {
      center: marker.coord,
      zoom: 8
    }
  })
}

const handleEnablePick = () => {
  isPickingLocation.value = true
}

const handleMapClickForPick = (params) => {
  if (isPickingLocation.value && params.componentType === 'geo') {
    const coord = [params.event.event.offsetX, params.event.event.offsetY]
    socialPanelRef.value?.setLocation(coord, '选中位置')
    isPickingLocation.value = false
  }
}

const handleNewMarker = (marker) => {
  socialMarkers.value.unshift(marker)
}

// 水墨时空穿梭方法
const toggleInkMode = () => {
  showInkMode.value = !showInkMode.value
  if (showInkMode.value) {
    currentTheme.value = 'winter'
  } else {
    currentTheme.value = currentSeason.value
  }
  
  if (mapInitialized && myChart) {
    const colors = getThemeColors()
    const option = myChart.getOption()
    if (option && option.geo && option.geo[0]) {
      option.geo[0].itemStyle = {
        areaColor: colors.area,
        borderColor: colors.border,
        borderWidth: currentLevel.value === 'country' ? 1 : 2
      }
      option.geo[0].emphasis = {
        label: {
          show: true,
          color: colors.text,
          fontSize: 14
        },
        itemStyle: {
          areaColor: colors.emphasis,
          borderColor: colors.border,
          borderWidth: 3
        }
      }
      myChart.setOption(option)
    }
  }
}

const openInkPanel = () => {
  showInkPanel.value = true
}

const handleInkPeriodChange = (periodId) => {
  currentInkPeriod.value = periodId
}

const handleInkSiteSelect = (site) => {
  showInkPanel.value = false
  
  if (!mapInitialized || !myChart || !site.coord) return
  
  myChart.setOption({
    geo: {
      center: site.coord,
      zoom: 6
    }
  })
}

// 季节时间轴方法
const handleSeasonChange = (season) => {
  currentSeason.value = season
  currentTheme.value = season
  seasonColors.value = seasonService.getSeasonConfig(season).colors
  seasonalAttractions.value = seasonService.getSeasonalAttractions(season)
  
  if (mapInitialized && myChart) {
    updateMapTheme()
  }
}

const handleMonthChange = (month) => {
  currentMonth.value = month
  
  const seasonMap = {
    spring: [3, 4, 5],
    summer: [6, 7, 8],
    autumn: [9, 10, 11],
    winter: [12, 1, 2]
  }
  
  let newSeason = 'spring'
  for (const [season, months] of Object.entries(seasonMap)) {
    if (months.includes(month)) {
      newSeason = season
      break
    }
  }
  
  const seasonMonths = seasonMap[newSeason]
  const monthIndex = seasonMonths.indexOf(month)
  seasonTransitionProgress.value = monthIndex / (seasonMonths.length - 1)
  
  if (currentTheme.value !== newSeason) {
    currentTheme.value = newSeason
    currentSeason.value = newSeason
    seasonColors.value = seasonService.getSeasonConfig(newSeason).colors
    seasonalAttractions.value = seasonService.getSeasonalAttractions(newSeason)
    
    if (mapInitialized && myChart) {
      updateMapTheme()
    }
  }
}

const toggleSeasonPanel = () => {
  showSeasonPanel.value = !showSeasonPanel.value
  if (showSeasonPanel.value) {
    seasonalAttractions.value = seasonService.getSeasonalAttractions(currentSeason.value)
  }
}

const handleSeasonAttractionSelect = (attraction) => {
  showSeasonPanel.value = false
  
  if (!mapInitialized || !myChart || !attraction.coord) return
  
  myChart.setOption({
    geo: {
      center: attraction.coord,
      zoom: 5
    }
  })
  
  setTimeout(() => {
    if (mapInitialized && myChart) {
      myChart.dispatchAction({
        type: 'showTip',
        seriesIndex: 0,
        name: attraction.name
      })
    }
  }, 500)
}

const updateMapTheme = () => {
  if (!mapInitialized || !myChart) return
  
  const colors = seasonColors.value
  
  const option = myChart.getOption()
  if (option && option.geo && option.geo[0]) {
    option.geo[0].itemStyle = {
      areaColor: colors.area,
      borderColor: colors.border,
      borderWidth: currentLevel.value === 'country' ? 1 : 2
    }
    option.geo[0].emphasis = {
      label: {
        show: true,
        color: colors.text,
        fontSize: 14
      },
      itemStyle: {
        areaColor: colors.emphasis,
        borderColor: colors.border,
        borderWidth: 3
      }
    }
    
    myChart.setOption(option)
  }
}

const drawRouteOnMap = (route) => {
  if (!myChart || !route || !route.stops || route.stops.length < 2) return
  
  const routeLines = []
  const routePoints = []
  
  for (let i = 0; i < route.stops.length; i++) {
    const stop = route.stops[i]
    routePoints.push({
      name: stop.attraction.name,
      value: [...stop.location.coordinates, stop.order],
      itemStyle: {
        color: i === 0 ? '#4ECDC4' : (i === route.stops.length - 1 ? '#FF6B6B' : '#ffa500')
      }
    })
    
    if (i < route.stops.length - 1) {
      const segment = route.transportSegments[i]
      const transportType = segment?.transportType || 'car'
      const transportConfig = routeService.TRANSPORT_TYPES[transportType]
      
      routeLines.push({
        fromName: stop.attraction.name,
        toName: route.stops[i + 1].attraction.name,
        coords: [stop.location.coordinates, route.stops[i + 1].location.coordinates],
        lineStyle: {
          color: transportConfig?.color || '#ffa500',
          width: 3,
          curveness: transportType === 'flight' ? 0.3 : 0.1,
          type: transportType === 'train' ? 'dashed' : 'solid'
        },
        effect: {
          show: true,
          period: 4,
          trailLength: 0.2,
          symbol: transportConfig?.icon || '🚗',
          symbolSize: 8
        }
      })
    }
  }
  
  const option = myChart.getOption()
  
  option.series = option.series || []
  
  const existingLineIndex = option.series.findIndex(s => s.name === 'routeLines')
  if (existingLineIndex > -1) {
    option.series[existingLineIndex] = {
      name: 'routeLines',
      type: 'lines',
      coordinateSystem: 'geo',
      geoIndex: 0,
      zlevel: 20,
      effect: {
        show: true,
        period: 4,
        trailLength: 0.2,
        symbol: 'arrow',
        symbolSize: 6
      },
      lineStyle: {
        width: 2,
        curveness: 0.2
      },
      data: routeLines
    }
  } else {
    option.series.push({
      name: 'routeLines',
      type: 'lines',
      coordinateSystem: 'geo',
      geoIndex: 0,
      zlevel: 20,
      effect: {
        show: true,
        period: 4,
        trailLength: 0.2,
        symbol: 'arrow',
        symbolSize: 6
      },
      lineStyle: {
        width: 2,
        curveness: 0.2
      },
      data: routeLines
    })
  }
  
  const existingPointIndex = option.series.findIndex(s => s.name === 'routePoints')
  if (existingPointIndex > -1) {
    option.series[existingPointIndex] = {
      name: 'routePoints',
      type: 'effectScatter',
      coordinateSystem: 'geo',
      geoIndex: 0,
      zlevel: 21,
      symbolSize: 15,
      showEffectOn: 'render',
      rippleEffect: {
        brushType: 'stroke',
        scale: 3,
        period: 3
      },
      label: {
        show: true,
        position: 'top',
        formatter: '{b}',
        fontSize: 11,
        color: '#fff'
      },
      data: routePoints
    }
  } else {
    option.series.push({
      name: 'routePoints',
      type: 'effectScatter',
      coordinateSystem: 'geo',
      geoIndex: 0,
      zlevel: 21,
      symbolSize: 15,
      showEffectOn: 'render',
      rippleEffect: {
        brushType: 'stroke',
        scale: 3,
        period: 3
      },
      label: {
        show: true,
        position: 'top',
        formatter: '{b}',
        fontSize: 11,
        color: '#fff'
      },
      data: routePoints
    })
  }
  
  myChart.setOption(option)
  
  // 调整视图以包含整个路线
  const allCoords = route.stops.map(s => s.location.coordinates)
  const lngs = allCoords.map(c => c[0])
  const lats = allCoords.map(c => c[1])
  const center = [
    (Math.min(...lngs) + Math.max(...lngs)) / 2,
    (Math.min(...lats) + Math.max(...lats)) / 2
  ]
  
  myChart.setOption({
    geo: {
      center: center,
      zoom: 3
    }
  })
}

const goBack = () => {
  router.push('/')
}

const backToUpper = () => {
  if (currentLevel.value === 'city') {
    backToProvince()
  } else if (currentLevel.value === 'province') {
    backToCountry()
  }
}

const backToCountry = () => {
  if (!myChart || !chinaGeoJson) return
  
  currentLevel.value = 'country'
  currentProvince.value = ''
  currentProvinceCode.value = ''
  currentCity.value = ''
  currentCityCode.value = ''
  currentZoom.value = 1.2
  
  myChart.clear()
  echarts.registerMap('china', chinaGeoJson)
  renderMap(chinaGeoJson, attractionsData.value, 'country')
  setupCountryClickHandler()
}

const backToProvince = () => {
  if (!myChart || !currentProvinceCode.value) return
  
  currentLevel.value = 'province'
  currentCity.value = ''
  currentCityCode.value = ''
  currentZoom.value = 1.2
  
  const provinceGeoJson = provinceGeoJsonCache[currentProvinceCode.value]
  if (provinceGeoJson) {
    myChart.clear()
    echarts.registerMap('province', provinceGeoJson)
    renderMap(provinceGeoJson, attractionsData.value, 'province')
    setupProvinceClickHandler()
  }
}

const getAttractionsData = async () => {
  try {
    const response = await api.get('/scenic-spot/list', {
      params: {
        page: 1,
        size: 100
      }
    })
    
    if (response.data && response.data.data) {
      return response.data.data.map(spot => ({
        name: spot.name,
        coord: [spot.longitude || 116.397, spot.latitude || 39.916],
        value: spot.viewCount || 100,
        slug: spot.projectId || spot.id,
        province: spot.region || '',
        city: spot.region || '',
        attractionType: spot.type || 'nature',
        price: spot.price || 0,
        rating: spot.rating || 4.5,
        tags: []
      }))
    }
  } catch (error) {
    console.error('获取景点数据失败，使用默认数据:', error)
  }
  
  return getDefaultAttractions()
}

const getDefaultAttractions = () => {
  const sweetStyleAttractions = [
    { name: '上海迪士尼乐园', coord: [121.6570, 31.1434], value: 240, slug: 'shanghai-disneyland', province: '上海市', city: '上海市', style: 'sweet', attractionType: 'park', price: 399, rating: 4.8, tags: ['family', 'couple'] },
    { name: '上海薰衣草庄园', coord: [121.7891, 31.0523], value: 180, slug: 'shanghai-lavender', province: '上海市', city: '上海市', style: 'sweet', attractionType: 'nature', price: 60, rating: 4.5, tags: ['couple', 'photo'] },
    { name: '西湖樱花谷', coord: [120.1452, 30.2387], value: 196, slug: 'west-lake-cherry', province: '浙江省', city: '杭州市', style: 'sweet', attractionType: 'nature', price: 0, rating: 4.7, tags: ['couple', 'photo'] },
    { name: '鼓浪屿', coord: [118.0723, 24.4478], value: 188, slug: 'gulangyu-island', province: '福建省', city: '厦门市', style: 'sweet', attractionType: 'city', price: 0, rating: 4.6, tags: ['couple', 'photo', 'food'] },
    { name: '成都香薰山谷', coord: [104.1234, 30.2856], value: 176, slug: 'chengdu-lavender', province: '四川省', city: '成都市', style: 'sweet', attractionType: 'nature', price: 80, rating: 4.4, tags: ['couple', 'photo'] },
    { name: '千岛湖', coord: [119.0423, 29.6085], value: 184, slug: 'qiandao-lake', province: '浙江省', city: '杭州市', style: 'sweet', attractionType: 'nature', price: 150, rating: 4.7, tags: ['family', 'hiking'] },
    { name: '拙政园', coord: [120.6295, 31.3128], value: 192, slug: 'humble-administrator-garden', province: '江苏省', city: '苏州市', style: 'sweet', attractionType: 'history', price: 70, rating: 4.6, tags: ['photo', 'history'] },
    { name: '丽江古城', coord: [100.2335, 26.8721], value: 184, slug: 'lijiang-old-town', province: '云南省', city: '丽江市', style: 'sweet', attractionType: 'history', price: 50, rating: 4.5, tags: ['couple', 'photo', 'shopping'] },
    { name: '大理洱海', coord: [100.1833, 25.7832], value: 188, slug: 'erhai-lake', province: '云南省', city: '大理白族自治州', style: 'sweet', attractionType: 'nature', price: 0, rating: 4.8, tags: ['couple', 'photo', 'hiking'] },
    { name: '成都大熊猫基地', coord: [104.1456, 30.7325], value: 192, slug: 'chengdu-panda-base', province: '四川省', city: '成都市', style: 'sweet', attractionType: 'nature', price: 55, rating: 4.7, tags: ['family', 'photo'] }
  ]
  
  const classicAttractions = [
    { name: '故宫', coord: [116.397, 39.916], value: 200, slug: 'forbidden-city', province: '北京市', city: '北京市', attractionType: 'history', price: 60, rating: 4.9, tags: ['history', 'photo'] },
    { name: '西湖', coord: [120.153, 30.287], value: 180, slug: 'west-lake', province: '浙江省', city: '杭州市', attractionType: 'nature', price: 0, rating: 4.8, tags: ['couple', 'photo', 'hiking'] },
    { name: '九寨沟', coord: [103.918, 33.268], value: 150, slug: 'jiuzhaigou', province: '四川省', city: '阿坝藏族羌族自治州', attractionType: 'nature', price: 169, rating: 4.7, tags: ['photo', 'hiking'] },
    { name: '黄山', coord: [118.181, 30.135], value: 160, slug: 'huangshan', province: '安徽省', city: '黄山市', attractionType: 'nature', price: 190, rating: 4.8, tags: ['hiking', 'photo'] },
    { name: '张家界', coord: [110.479, 29.117], value: 170, slug: 'zhangjiajie', province: '湖南省', city: '张家界市', attractionType: 'nature', price: 225, rating: 4.7, tags: ['hiking', 'photo'] },
    { name: '长城', coord: [116.570, 40.431], value: 190, slug: 'great-wall', province: '北京市', city: '北京市', attractionType: 'history', price: 40, rating: 4.9, tags: ['history', 'hiking', 'photo'] },
    { name: '布达拉宫', coord: [91.117, 29.657], value: 120, slug: 'potala-palace', province: '西藏自治区', city: '拉萨市', attractionType: 'history', price: 200, rating: 4.8, tags: ['history', 'photo'] },
    { name: '桂林山水', coord: [110.290, 25.273], value: 155, slug: 'guilin', province: '广西壮族自治区', city: '桂林市', attractionType: 'nature', price: 0, rating: 4.6, tags: ['couple', 'photo'] },
    { name: '泰山', coord: [117.129, 36.194], value: 165, slug: 'mount-tai', province: '山东省', city: '泰安市', attractionType: 'nature', price: 115, rating: 4.7, tags: ['hiking', 'history'] },
    { name: '华山', coord: [110.090, 34.527], value: 155, slug: 'mount-hua', province: '陕西省', city: '渭南市', attractionType: 'nature', price: 160, rating: 4.6, tags: ['hiking', 'photo'] },
    { name: '峨眉山', coord: [103.484, 29.587], value: 145, slug: 'mount-emei', province: '四川省', city: '乐山市', attractionType: 'nature', price: 160, rating: 4.5, tags: ['hiking', 'history'] },
    { name: '武夷山', coord: [118.035, 27.756], value: 135, slug: 'mount-wuyi', province: '福建省', city: '南平市', attractionType: 'nature', price: 140, rating: 4.5, tags: ['hiking', 'photo'] },
    { name: '外滩', coord: [121.490, 31.240], value: 175, slug: 'the-bund', province: '上海市', city: '上海市', attractionType: 'city', price: 0, rating: 4.6, tags: ['couple', 'photo', 'shopping'] },
    { name: '颐和园', coord: [116.275, 39.999], value: 170, slug: 'summer-palace', province: '北京市', city: '北京市', attractionType: 'history', price: 30, rating: 4.7, tags: ['history', 'photo'] },
    { name: '三亚亚龙湾', coord: [109.632, 18.217], value: 185, slug: 'sanya-yalong-bay', province: '海南省', city: '三亚市', attractionType: 'nature', price: 0, rating: 4.7, tags: ['couple', 'family'] },
    { name: '苏州园林', coord: [120.619, 31.319], value: 165, slug: 'suzhou-gardens', province: '江苏省', city: '苏州市', attractionType: 'history', price: 80, rating: 4.6, tags: ['history', 'photo'] },
    { name: '西安兵马俑', coord: [109.278, 34.384], value: 195, slug: 'terracotta-warriors', province: '陕西省', city: '西安市', attractionType: 'history', price: 120, rating: 4.8, tags: ['history', 'photo'] },
    { name: '青岛栈桥', coord: [120.322, 36.059], value: 140, slug: 'qingdao-pier', province: '山东省', city: '青岛市', attractionType: 'city', price: 0, rating: 4.4, tags: ['couple', 'photo', 'food'] },
    { name: '厦门大学', coord: [118.097, 24.437], value: 155, slug: 'xiamen-university', province: '福建省', city: '厦门市', attractionType: 'city', price: 0, rating: 4.5, tags: ['photo', 'couple'] },
    { name: '长白山天池', coord: [128.058, 42.009], value: 160, slug: 'changbai-mountain', province: '吉林省', city: '延边朝鲜族自治州', attractionType: 'nature', price: 125, rating: 4.6, tags: ['hiking', 'photo'] }
  ]
  
  return [...sweetStyleAttractions, ...classicAttractions]
}

const getFilteredAttractions = () => {
  let result = attractionsData.value
  
  if (currentLevel.value === 'province') {
    result = result.filter(a => {
      if (!a.province || !currentProvince.value) return false
      const attractionProvince = a.province.replace(/省|市|自治区|壮族|回族|维吾尔/g, '')
      const currentProv = currentProvince.value.replace(/省|市|自治区|壮族|回族|维吾尔/g, '')
      return attractionProvince === currentProv || a.province.includes(currentProvince.value) || currentProvince.value.includes(a.province)
    })
  } else if (currentLevel.value === 'city') {
    result = result.filter(a => {
      if (!a.city || !currentCity.value) return false
      const attractionCity = a.city.replace(/市|自治州|地区|盟/g, '')
      const currentCit = currentCity.value.replace(/市|自治州|地区|盟/g, '')
      return attractionCity === currentCit || a.city.includes(currentCity.value) || currentCity.value.includes(a.city)
    })
  }
  
  // 根据搜索关键词过滤
  if (searchKeyword.value && searchKeyword.value.trim()) {
    const keyword = searchKeyword.value.toLowerCase().trim()
    result = result.filter(a => 
      a.name.toLowerCase().includes(keyword) ||
      (a.province && a.province.toLowerCase().includes(keyword)) ||
      (a.city && a.city.toLowerCase().includes(keyword))
    )
  }
  
  // 根据筛选条件过滤
  if (filters.value.type) {
    result = result.filter(a => a.attractionType === filters.value.type)
  }
  
  if (filters.value.price) {
    result = result.filter(a => {
      const price = a.price || 0
      switch (filters.value.price) {
        case 'free': return price === 0
        case 'low': return price > 0 && price < 50
        case 'medium': return price >= 50 && price <= 100
        case 'high': return price > 100
        default: return true
      }
    })
  }
  
  if (filters.value.rating) {
    result = result.filter(a => {
      const rating = a.rating || 0
      switch (filters.value.rating) {
        case 'high': return rating >= 4.5
        case 'medium': return rating >= 4.0 && rating < 4.5
        case 'low': return rating < 4.0
        default: return true
      }
    })
  }
  
  if (filters.value.tags.length > 0) {
    result = result.filter(a => {
      if (!a.tags || !Array.isArray(a.tags)) return false
      return filters.value.tags.some(tag => a.tags.includes(tag))
    })
  }
  
  return result
}

const getMapCenter = (level) => {
  if (level === 'province' && currentProvinceCode.value) {
    const provinceCenters = {
      '110000': [116.405285, 39.904989],
      '120000': [117.190182, 39.125596],
      '130000': [114.502461, 38.045474],
      '140000': [112.549248, 37.857014],
      '150000': [111.670801, 40.818311],
      '210000': [123.429096, 41.796767],
      '220000': [125.3245, 43.886841],
      '230000': [126.642464, 45.756967],
      '310000': [121.472644, 31.231706],
      '320000': [118.767413, 32.041544],
      '330000': [120.153576, 30.287459],
      '340000': [117.283042, 31.86119],
      '350000': [119.306239, 26.075302],
      '360000': [115.892151, 28.676493],
      '370000': [117.000923, 36.675807],
      '410000': [113.665412, 34.757975],
      '420000': [114.298572, 30.584355],
      '430000': [112.982279, 28.19409],
      '440000': [113.280637, 23.125178],
      '450000': [108.320004, 22.82402],
      '460000': [110.33119, 20.031971],
      '500000': [106.504962, 29.533155],
      '510000': [104.065735, 30.659462],
      '520000': [106.713478, 26.578343],
      '530000': [102.712251, 25.040609],
      '540000': [91.132212, 29.660361],
      '610000': [108.948024, 34.263161],
      '620000': [103.823557, 36.058039],
      '630000': [101.778916, 36.623178],
      '640000': [106.278179, 38.46637],
      '650000': [87.617733, 43.792818]
    }
    return provinceCenters[currentProvinceCode.value] || undefined
  }
  
  if (level === 'city' && currentCityCode.value) {
    const filteredAttractions = getFilteredAttractions()
    if (filteredAttractions.length > 0) {
      const coords = filteredAttractions.map(a => a.coord)
      const avgLng = coords.reduce((sum, c) => sum + c[0], 0) / coords.length
      const avgLat = coords.reduce((sum, c) => sum + c[1], 0) / coords.length
      return [avgLng, avgLat]
    }
  }
  
  return undefined
}

const getCityLevelStyle = (level, zoom) => {
  if (currentLevel.value === 'country') {
    return {
      fontSize: 10,
      color: '#ffffff',
      fontWeight: 'normal',
      show: true
    }
  }
  
  const styles = {
    province: {
      fontSize: 14,
      color: '#ffffff',
      fontWeight: 'bold',
      show: zoom >= 0.8
    },
    city: {
      fontSize: 12,
      color: '#e0e0e0',
      fontWeight: 'normal',
      show: zoom >= 1.0
    },
    district: {
      fontSize: 10,
      color: '#b0b0b0',
      fontWeight: 'normal',
      show: zoom >= 1.5
    }
  }
  
  return styles[level] || styles.city
}

const renderMap = (geoJson, attractions, level) => {
  if (!myChart) return
  
  const zoom = currentZoom.value
  const filteredAttractions = getFilteredAttractions()
  
  const showAttractions = level === 'city' || level === 'province'
  
  const series = []
  
  if (showAttractions && filteredAttractions.length > 0) {
    const enhancedPillarPath = 'M0,0 C-12,0 -10,-20 -8,-40 C-6,-60 -4,-75 0,-90 C4,-75 6,-60 8,-40 C10,-20 12,0 0,0 Z'
    
    series.push({
      name: '景点光柱',
      type: 'scatter',
      coordinateSystem: 'geo',
      geoIndex: 0,
      data: filteredAttractions.map(item => ({
        name: item.name,
        value: [item.coord[0], item.coord[1], item.value],
        slug: item.slug,
        style: item.style || 'classic',
        province: item.province,
        city: item.city,
        price: item.price,
        rating: item.rating
      })),
      symbol: 'path://' + enhancedPillarPath,
      symbolSize: function(val) {
        const baseSize = 20
        const bonus = Math.min(30, Math.sqrt(val[2]) * 1.2)
        return Math.max(18, baseSize + bonus)
      },
      label: {
        show: true,
        position: 'top',
        formatter: function(params) {
          const data = filteredAttractions.find(item => item.name === params.name)
          let label = params.name
          if (data && data.value >= 200) {
            label = '🔥 ' + params.name
          }
          return label
        },
        fontSize: 11,
        color: '#fff',
        textBorderColor: '#000',
        textBorderWidth: 2,
        offset: [0, -100]
      },
      itemStyle: {
        color: function(params) {
          const value = params.value[2]
          const data = filteredAttractions.find(item => item.name === params.name)
          
          if (data && data.style === 'sweet') {
            return {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(255, 20, 147, 1)' },
                { offset: 0.3, color: 'rgba(255, 105, 180, 0.9)' },
                { offset: 0.6, color: 'rgba(255, 182, 193, 0.7)' },
                { offset: 1, color: 'rgba(255, 105, 180, 0.3)' }
              ]
            }
          }
          
          if (value >= 200) {
            return {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(255, 0, 0, 1)' },
                { offset: 0.3, color: 'rgba(255, 69, 0, 0.9)' },
                { offset: 0.6, color: 'rgba(255, 140, 0, 0.7)' },
                { offset: 1, color: 'rgba(255, 69, 0, 0.3)' }
              ]
            }
          }
          
          if (value >= 180) {
            return {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(255, 69, 0, 1)' },
                { offset: 0.3, color: 'rgba(255, 107, 107, 0.9)' },
                { offset: 0.6, color: 'rgba(255, 165, 0, 0.7)' },
                { offset: 1, color: 'rgba(255, 107, 107, 0.3)' }
              ]
            }
          }
          
          if (value >= 150) {
            return {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(255, 165, 0, 1)' },
                { offset: 0.3, color: 'rgba(255, 215, 0, 0.9)' },
                { offset: 0.6, color: 'rgba(255, 223, 0, 0.7)' },
                { offset: 1, color: 'rgba(255, 165, 0, 0.3)' }
              ]
            }
          }
          
          return {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0, 206, 209, 1)' },
              { offset: 0.3, color: 'rgba(78, 205, 196, 0.9)' },
              { offset: 0.6, color: 'rgba(100, 200, 180, 0.7)' },
              { offset: 1, color: 'rgba(78, 205, 196, 0.3)' }
            ]
          }
        },
        shadowBlur: function(params) {
          const value = params.value[2]
          if (value >= 200) return 35
          if (value >= 180) return 28
          if (value >= 150) return 22
          return 18
        },
        shadowColor: function(params) {
          const data = filteredAttractions.find(item => item.name === params.name)
          if (data && data.style === 'sweet') {
            return 'rgba(255, 20, 147, 0.8)'
          }
          const value = params.value[2]
          if (value >= 200) return 'rgba(255, 0, 0, 0.8)'
          if (value >= 180) return 'rgba(255, 69, 0, 0.7)'
          if (value >= 150) return 'rgba(255, 165, 0, 0.6)'
          return 'rgba(78, 205, 196, 0.5)'
        }
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 50,
          shadowColor: function(params) {
            const data = filteredAttractions.find(item => item.name === params.name)
            if (data && data.style === 'sweet') {
              return 'rgba(255, 20, 147, 1)'
            }
            return 'rgba(255, 255, 255, 0.9)'
          }
        },
        label: {
          fontSize: 14,
          fontWeight: 'bold'
        }
      },
      zlevel: 10,
      animation: true,
      animationDuration: 1000,
      animationEasing: 'elasticOut',
      animationDelay: function(idx) {
        return idx * 50
      }
    })
    
    series.push({
      name: '景点底座',
      type: 'effectScatter',
      coordinateSystem: 'geo',
      geoIndex: 0,
      data: filteredAttractions.map(item => ({
        name: item.name,
        value: [item.coord[0], item.coord[1], item.value],
        slug: item.slug,
        style: item.style || 'classic'
      })),
      symbolSize: function(val) {
        const baseSize = 10
        const bonus = Math.min(8, Math.sqrt(val[2]) * 0.4)
        return Math.max(8, baseSize + bonus)
      },
      showEffectOn: 'render',
      rippleEffect: {
        brushType: 'stroke',
        scale: function(params) {
          const value = params.value[2]
          if (value >= 200) return 5
          if (value >= 180) return 4
          return 3
        },
        period: function(params) {
          const value = params.value[2]
          if (value >= 200) return 2
          if (value >= 180) return 3
          return 4
        }
      },
      itemStyle: {
        color: function(params) {
          const data = filteredAttractions.find(item => item.name === params.name)
          if (data && data.style === 'sweet') {
            return '#FF1493'
          }
          const value = params.value[2]
          if (value >= 200) return '#FF0000'
          if (value >= 180) return '#FF4500'
          if (value >= 150) return '#FFA500'
          return '#00CED1'
        },
        shadowBlur: 20,
        shadowColor: 'rgba(255, 255, 255, 0.6)'
      },
      zlevel: 11
    })
    
    series.push({
      name: '顶部亮点',
      type: 'scatter',
      coordinateSystem: 'geo',
      geoIndex: 0,
      data: filteredAttractions.filter(item => item.value >= 180).map(item => ({
        name: item.name,
        value: [item.coord[0], item.coord[1], item.value]
      })),
      symbol: 'circle',
      symbolSize: 5,
      itemStyle: {
        color: '#FFFFFF',
        shadowBlur: 15,
        shadowColor: function(params) {
          const value = params.value[2]
          if (value >= 200) return 'rgba(255, 0, 0, 1)'
          return 'rgba(255, 165, 0, 1)'
        }
      },
      zlevel: 12
    })
  }
  
  if (showHeatmap.value && heatmapData.value.length > 0) {
    series.push({
      name: '人流热力',
      type: 'scatter',
      coordinateSystem: 'geo',
      geoIndex: 0,
      data: heatmapData.value.map(item => ({
        name: item.name,
        value: [item.coord[0], item.coord[1], item.value * 100]
      })),
      symbolSize: function(val) {
        return Math.max(15, Math.min(50, val[2] * 0.5))
      },
      itemStyle: {
        color: function(params) {
          const value = params.value[2]
          if (value >= 80) return 'rgba(255, 0, 0, 0.9)'
          if (value >= 60) return 'rgba(255, 50, 0, 0.85)'
          if (value >= 40) return 'rgba(255, 100, 0, 0.8)'
          return 'rgba(255, 150, 0, 0.75)'
        },
        shadowBlur: 20,
        shadowColor: 'rgba(255, 0, 0, 0.6)'
      },
      emphasis: {
        itemStyle: {
          color: 'rgba(255, 0, 0, 1)',
          shadowBlur: 30,
          shadowColor: 'rgba(255, 0, 0, 0.8)'
        }
      },
      zlevel: 5
    })
    
    series.push({
      name: '热力光晕',
      type: 'effectScatter',
      coordinateSystem: 'geo',
      geoIndex: 0,
      data: heatmapData.value.filter(item => item.value > 0.6).map(item => ({
        name: item.name,
        value: [item.coord[0], item.coord[1], item.value * 100]
      })),
      symbolSize: function(val) {
        return Math.max(20, Math.min(60, val[2] * 0.6))
      },
      showEffectOn: 'render',
      rippleEffect: {
        brushType: 'stroke',
        scale: 4,
        period: 3
      },
      itemStyle: {
        color: 'rgba(255, 0, 0, 0.6)',
        shadowBlur: 25,
        shadowColor: 'rgba(255, 0, 0, 0.8)'
      },
      zlevel: 4
    })
  }
  
  const themeColors = getThemeColors()
  
  const option = {
    backgroundColor: themeColors.bg,
    tooltip: {
      trigger: 'item',
      formatter: function(params) {
        if (params.seriesType === 'scatter' || params.seriesType === 'effectScatter' || params.seriesType === 'lines') {
          const data = filteredAttractions.find(item => item.name === params.name)
          let info = `<div style="font-weight:bold;font-size:14px;">${params.name}</div>`
          info += `<div>热度: ${params.value[2]}</div>`
          if (data) {
            if (data.rating) {
              info += `<div style="color:#ffa500;">⭐ 评分: ${data.rating}</div>`
            }
            if (data.price !== undefined) {
              info += `<div style="color:#4ecdc4;">💰 价格: ${data.price === 0 ? '免费' : '¥' + data.price}</div>`
            }
            if (data.style === 'sweet') {
              info += `<div style="color:#FF69B4;">🌸 甜美风格景点</div>`
            }
            if (data.tags && data.tags.length > 0) {
              const tagNames = {
                'family': '亲子', 'couple': '情侣', 'photo': '摄影', 
                'hiking': '徒步', 'food': '美食', 'shopping': '购物', 'history': '历史'
              }
              const tagLabels = data.tags.map(t => tagNames[t] || t).join('、')
              info += `<div style="color:#aaa;">🏷️ ${tagLabels}</div>`
            }
            if (data.province) {
              info += `<div style="color:#aaa;">📍 ${data.province} ${data.city || ''}</div>`
            }
          }
          if (routeMode.value) {
            info += `<div style="color:#ffa500;margin-top:5px;">点击添加到路线</div>`
          }
          if (footprintMode.value) {
            info += `<div style="color:#4ecdc4;margin-top:5px;">点击记录足迹</div>`
          }
          return info
        }
        const properties = params.data?.properties || {}
        let info = `<div style="font-weight:bold;font-size:14px;">${params.name}</div>`
        if (properties.level) {
          const levelMap = {
            'province': '省级',
            'city': '地级市',
            'district': '区/县'
          }
          info += `<div style="color:#aaa;">级别: ${levelMap[properties.level] || properties.level}</div>`
        }
        if (level === 'country') {
          info += `<div style="color:#3a9eff;">点击查看详情</div>`
        }
        return info
      }
    },
    geo: {
      map: level === 'country' ? 'china' : (level === 'province' ? 'province' : 'city'),
      roam: true,
      zoom: zoom,
      center: level === 'country' ? undefined : getMapCenter(level),
      scaleLimit: {
        min: 0.5,
        max: 10
      },
      zoomSensitive: true,
      moveSensitive: 1,
      label: {
        show: true,
        formatter: function(params) {
          return params.name
        },
        color: function(params) {
          if (level === 'country') {
            return themeColors.text
          }
          const properties = params.data?.properties || {}
          const cityLevel = properties.level || 'city'
          const style = getCityLevelStyle(cityLevel, zoom)
          return style.color
        },
        fontSize: function(params) {
          if (level === 'country') {
            return 11
          }
          const properties = params.data?.properties || {}
          const cityLevel = properties.level || 'city'
          const style = getCityLevelStyle(cityLevel, zoom)
          return style.fontSize
        },
        fontWeight: function(params) {
          if (level === 'country') {
            return 'bold'
          }
          const properties = params.data?.properties || {}
          const cityLevel = properties.level || 'city'
          const style = getCityLevelStyle(cityLevel, zoom)
          return style.fontWeight
        }
      },
      itemStyle: {
        areaColor: themeColors.area,
        borderColor: themeColors.border,
        borderWidth: level === 'country' ? 1 : 2
      },
      emphasis: {
        label: {
          show: true,
          color: themeColors.text,
          fontSize: 14
        },
        itemStyle: {
          areaColor: themeColors.emphasis,
          borderColor: themeColors.border,
          borderWidth: 3
        }
      },
      select: {
        label: {
          color: themeColors.text,
          fontSize: 14
        },
        itemStyle: {
          areaColor: themeColors.emphasis,
          borderColor: themeColors.border,
          borderWidth: 3
        }
      },
      regions: level === 'country' ? Object.keys(footprintService.PROVINCE_COORDS).map(provinceName => {
        if (visitedProvinces.value.includes(provinceName)) {
          return {
            name: provinceName,
            itemStyle: {
              areaColor: 'rgba(78, 205, 196, 0.6)'
            },
            emphasis: {
              itemStyle: {
                areaColor: 'rgba(78, 205, 196, 0.8)'
              }
            }
          }
        }
        return null
      }).filter(Boolean) : []
    },
    series: series
  }
  
  myChart.setOption(option, { notMerge: true })
}

const loadProvinceGeoJson = async (provinceCode) => {
  if (provinceGeoJsonCache[provinceCode]) {
    console.log('使用缓存的省级地图数据:', provinceCode)
    return provinceGeoJsonCache[provinceCode]
  }
  
  try {
    loading.value = true
    console.log('加载省级地图数据:', provinceCode)
    
    const url = `https://geo.datav.aliyun.com/areas_v3/bound/${provinceCode}_full.json`
    console.log('请求URL:', url)
    
    const response = await fetch(url)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const geoJson = await response.json()
    
    console.log('省级地图数据加载成功:', {
      type: geoJson.type,
      featuresCount: geoJson.features ? geoJson.features.length : 0,
      levels: geoJson.features ? [...new Set(geoJson.features.map(f => f.properties.level))].join(', ') : ''
    })
    
    provinceGeoJsonCache[provinceCode] = geoJson
    return geoJson
  } catch (error) {
    console.error('加载省级地图失败:', error)
    return null
  } finally {
    loading.value = false
  }
}

const loadCityGeoJson = async (cityCode) => {
  if (cityGeoJsonCache[cityCode]) {
    console.log('使用缓存的市级地图数据:', cityCode)
    return cityGeoJsonCache[cityCode]
  }
  
  try {
    loading.value = true
    console.log('加载市级地图数据:', cityCode)
    
    const url = `https://geo.datav.aliyun.com/areas_v3/bound/${cityCode}_full.json`
    console.log('请求URL:', url)
    
    const response = await fetch(url)
    
    if (!response.ok) {
      console.warn('市级地图数据不存在，尝试加载简化版本')
      const simpleUrl = `https://geo.datav.aliyun.com/areas_v3/bound/${cityCode}.json`
      const simpleResponse = await fetch(simpleUrl)
      
      if (!simpleResponse.ok) {
        throw new Error(`HTTP error! status: ${simpleResponse.status}`)
      }
      
      const geoJson = await simpleResponse.json()
      cityGeoJsonCache[cityCode] = geoJson
      return geoJson
    }
    
    const geoJson = await response.json()
    
    console.log('市级地图数据加载成功:', {
      type: geoJson.type,
      featuresCount: geoJson.features ? geoJson.features.length : 0,
      levels: geoJson.features ? [...new Set(geoJson.features.map(f => f.properties.level))].join(', ') : ''
    })
    
    cityGeoJsonCache[cityCode] = geoJson
    return geoJson
  } catch (error) {
    console.error('加载市级地图失败:', error)
    return null
  } finally {
    loading.value = false
  }
}

const setupCountryClickHandler = () => {
  myChart.off('click')
  myChart.off('georoam')
  
  myChart.on('georoam', function(params) {
    const option = myChart.getOption()
    if (option && option.geo && option.geo[0]) {
      currentZoom.value = option.geo[0].zoom
    }
  })
  
  myChart.on('click', async (params) => {
    console.log('点击事件:', {
      componentType: params.componentType,
      seriesType: params.seriesType,
      name: params.name
    })
    
    if (params.componentType === 'series' && params.seriesType === 'effectScatter') {
      const slug = params.data.slug
      if (slug) {
        router.push(`/attraction/${slug}`)
      }
      return
    }
    
    if (params.componentType === 'geo') {
      const regionName = params.name
      const regionProperties = chinaGeoJson.features.find(f => f.properties.name === regionName)?.properties
      
      console.log('点击省份:', {
        name: regionName,
        properties: regionProperties
      })
      
      if (regionProperties && regionProperties.adcode) {
        const provinceCode = regionProperties.adcode.toString()
        const provinceGeoJson = await loadProvinceGeoJson(provinceCode)
        
        if (provinceGeoJson) {
          currentLevel.value = 'province'
          currentProvince.value = regionName
          currentProvinceCode.value = provinceCode
          currentZoom.value = 1.2
          
          myChart.clear()
          echarts.registerMap('province', provinceGeoJson)
          renderMap(provinceGeoJson, attractionsData.value, 'province')
          
          setupProvinceClickHandler()
        }
      }
    }
  })
}

const setupProvinceClickHandler = () => {
  myChart.off('click')
  myChart.off('georoam')
  
  myChart.on('georoam', function(params) {
    const option = myChart.getOption()
    if (option && option.geo && option.geo[0]) {
      currentZoom.value = option.geo[0].zoom
    }
  })
  
  myChart.on('click', async (params) => {
    console.log('省级地图点击事件:', {
      componentType: params.componentType,
      seriesType: params.seriesType,
      name: params.name
    })
    
    if (params.componentType === 'series' && (params.seriesType === 'effectScatter' || params.seriesType === 'scatter')) {
      const attraction = getFilteredAttractions().find(a => a.name === params.name)
      
      if (footprintMode.value && attraction) {
        addAttractionToFootprint(attraction)
        return
      }
      
      if (routeMode.value && attraction) {
        addToRoute(attraction)
        return
      }
      
      const slug = params.data?.slug || attraction?.slug
      if (slug) {
        router.push(`/attraction/${slug}`)
      }
      return
    }
    
    if (params.componentType === 'geo') {
      const regionName = params.name
      const provinceGeoJson = provinceGeoJsonCache[currentProvinceCode.value]
      const regionProperties = provinceGeoJson.features.find(f => f.properties.name === regionName)?.properties
      
      console.log('点击地级市:', {
        name: regionName,
        properties: regionProperties
      })
      
      if (regionProperties && regionProperties.adcode) {
        const cityCode = regionProperties.adcode.toString()
        const cityGeoJson = await loadCityGeoJson(cityCode)
        
        if (cityGeoJson) {
          currentLevel.value = 'city'
          currentCity.value = regionName
          currentCityCode.value = cityCode
          currentZoom.value = 1.2
          
          myChart.clear()
          echarts.registerMap('city', cityGeoJson)
          renderMap(cityGeoJson, attractionsData.value, 'city')
          
          setupCityClickHandler()
        }
      }
    }
  })
}

const setupCityClickHandler = () => {
  myChart.off('click')
  myChart.off('georoam')
  
  myChart.on('georoam', function(params) {
    const option = myChart.getOption()
    if (option && option.geo && option.geo[0]) {
      currentZoom.value = option.geo[0].zoom
    }
  })
  
  myChart.on('click', async (params) => {
    console.log('市级地图点击事件:', {
      componentType: params.componentType,
      seriesType: params.seriesType,
      name: params.name
    })
    
    if (params.componentType === 'series' && (params.seriesType === 'effectScatter' || params.seriesType === 'scatter')) {
      const attraction = getFilteredAttractions().find(a => a.name === params.name)
      
      // 如果在足迹模式，添加景点到足迹
      if (footprintMode.value && attraction) {
        addAttractionToFootprint(attraction)
        return
      }
      
      // 如果在路线规划模式，添加景点到路线
      if (routeMode.value && attraction) {
        addToRoute(attraction)
        return
      }
      
      // 否则跳转到景点详情页
      const slug = params.data?.slug || attraction?.slug
      if (slug) {
        router.push(`/attraction/${slug}`)
      }
      return
    }
    
    if (params.componentType === 'geo') {
      console.log('点击区/县:', params.name)
    }
  })
}

const initMap = async () => {
  try {
    console.log('初始化地图...')
    
    await nextTick()
    
    if (!mapContainer.value) {
      console.error('地图容器不存在')
      return
    }
    
    myChart = echarts.init(mapContainer.value)
    
    const response = await fetch('/data/china.json')
    chinaGeoJson = await response.json()
    
    console.log('全国地图数据加载成功:', {
      type: chinaGeoJson.type,
      featuresCount: chinaGeoJson.features ? chinaGeoJson.features.length : 0
    })
    
    echarts.registerMap('china', chinaGeoJson)
    
    attractionsData.value = await getAttractionsData()
    
    renderMap(chinaGeoJson, attractionsData.value, 'country')
    
    setupCountryClickHandler()
    
    window.addEventListener('resize', handleResize)
    
    mapInitialized = true
    
    console.log('地图初始化完成')
    
  } catch (error) {
    console.error('地图初始化失败:', error)
  }
}

const handleResize = () => {
  if (myChart) {
    myChart.resize()
  }
}

onMounted(() => {
  initMap()
})

onBeforeUnmount(() => {
  if (myChart) {
    myChart.dispose()
    myChart = null
  }
  mapInitialized = false
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.china-map-container {
  position: relative;
  width: 100%;
  height: 100vh;
  background-color: #0a1a2a;
  overflow: hidden;
}

.map-container {
  width: 100%;
  height: 100%;
}

.title {
  position: absolute;
  top: 20px;
  left: 20px;
  color: #fff;
  font-size: 24px;
  font-weight: bold;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.7);
  z-index: 10;
  pointer-events: none;
}

.tooltip {
  position: absolute;
  bottom: 30px;
  left: 20px;
  color: #ccc;
  font-size: 14px;
  background: rgba(20,30,50,0.7);
  padding: 8px 16px;
  border-radius: 20px;
  backdrop-filter: blur(4px);
  z-index: 10;
  pointer-events: none;
  border-left: 4px solid #3a9eff;
}

.control-panel {
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 10;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 22px;
  border: none;
  border-radius: 25px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  color: white;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

.back-btn.route-active {
  background: linear-gradient(135deg, #ffa500, #ff8c00);
  box-shadow: 0 0 15px rgba(255, 165, 0, 0.5);
}

.info-panel {
  position: absolute;
  bottom: 30px;
  right: 20px;
  background: rgba(20, 30, 50, 0.8);
  backdrop-filter: blur(10px);
  padding: 15px 20px;
  border-radius: 15px;
  border: 1px solid rgba(58, 158, 255, 0.3);
  z-index: 10;
  min-width: 200px;
}

.info-panel h4 {
  color: #3a9eff;
  margin: 0 0 10px 0;
  font-size: 16px;
}

.info-panel p {
  color: #fff;
  margin: 5px 0;
  font-size: 13px;
}

.legend {
  margin-top: 15px;
  padding-top: 10px;
  border-top: 1px solid rgba(58, 158, 255, 0.3);
}

.legend h5 {
  color: #3a9eff;
  margin: 0 0 10px 0;
  font-size: 14px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
}

.legend-color {
  width: 20px;
  height: 3px;
  border-radius: 2px;
}

.legend-color.province {
  background: #5abaff;
  height: 4px;
}

.legend-color.city {
  background: #3a9eff;
}

.legend-color.district {
  background: #2a7edf;
  height: 2px;
}

.legend-item span:last-child {
  color: #fff;
  font-size: 12px;
}

.sweet-count {
  color: #FFB6C1 !important;
  font-weight: 500;
}

.attraction-info {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(58, 158, 255, 0.3);
}

.level-hint {
  margin-top: 10px;
  padding: 10px;
  background: rgba(58, 158, 255, 0.1);
  border-radius: 8px;
}

.hint-text {
  color: #aaa !important;
  font-size: 12px !important;
  margin: 5px 0 !important;
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  box-shadow: 0 0 8px rgba(255, 105, 180, 0.6);
}

.legend-dot.sweet {
  background: linear-gradient(135deg, #FF69B4, #FFB6C1);
  animation: pulse-sweet 2s infinite;
}

.legend-dot.classic {
  background: linear-gradient(135deg, #ff6b6b, #ffa500);
}

.legend-pillar {
  width: 8px;
  height: 24px;
  border-radius: 4px 4px 0 0;
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
}

.legend-pillar.super-hot {
  background: linear-gradient(to top, rgba(255, 0, 0, 0.3), rgba(255, 0, 0, 1));
  box-shadow: 0 0 15px rgba(255, 0, 0, 0.8);
}

.legend-pillar.hot {
  background: linear-gradient(to top, rgba(255, 69, 0, 0.3), rgba(255, 69, 0, 0.9));
  box-shadow: 0 0 12px rgba(255, 69, 0, 0.6);
}

.legend-pillar.medium {
  background: linear-gradient(to top, rgba(255, 165, 0, 0.3), rgba(255, 165, 0, 0.9));
}

.legend-pillar.normal {
  background: linear-gradient(to top, rgba(78, 205, 196, 0.3), rgba(78, 205, 196, 0.9));
}

.legend-pillar.sweet {
  background: linear-gradient(to top, rgba(255, 20, 147, 0.3), rgba(255, 20, 147, 0.9));
  box-shadow: 0 0 12px rgba(255, 20, 147, 0.6);
}

@keyframes pulse-sweet {
  0%, 100% {
    box-shadow: 0 0 8px rgba(255, 105, 180, 0.6);
  }
  50% {
    box-shadow: 0 0 15px rgba(255, 105, 180, 0.9);
  }
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(10, 26, 42, 0.9);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 100;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(58, 158, 255, 0.3);
  border-top-color: #3a9eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-overlay p {
  color: #fff;
  margin-top: 15px;
  font-size: 14px;
}

/* 搜索和筛选面板样式 */
.search-filter-panel {
  position: absolute;
  top: 70px;
  left: 20px;
  z-index: 15;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
}

.search-row {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.search-box {
  position: relative;
}

.search-input {
  width: 280px;
  padding: 12px 40px 12px 16px;
  border: none;
  border-radius: 25px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  color: #fff;
  font-size: 14px;
  outline: none;
  transition: all 0.3s ease;
}

.search-input::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.search-input:focus {
  background: rgba(255, 255, 255, 0.15);
  box-shadow: 0 0 20px rgba(58, 158, 255, 0.3);
}

.clear-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 18px;
  cursor: pointer;
  transition: color 0.3s;
}

.clear-btn:hover {
  color: #fff;
}

.search-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 8px;
  background: rgba(20, 30, 50, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  border: 1px solid rgba(58, 158, 255, 0.3);
  overflow: hidden;
}

.suggestion-item {
  padding: 12px 16px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: background 0.2s;
}

.suggestion-item:hover {
  background: rgba(58, 158, 255, 0.2);
}

.suggestion-name {
  color: #fff;
  font-size: 14px;
}

.suggestion-location {
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
}

.filter-toggle {
  padding: 12px 20px;
  border-radius: 25px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.3s ease;
}

.filter-toggle:hover {
  background: rgba(255, 255, 255, 0.2);
}

.filter-count {
  background: #ff6b6b;
  color: #fff;
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}

.filter-panel {
  position: absolute;
  top: 50px;
  left: 0;
  width: 320px;
  background: rgba(20, 30, 50, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  border: 1px solid rgba(58, 158, 255, 0.3);
  padding: 20px;
  z-index: 20;
}

.filter-group {
  margin-bottom: 15px;
}

.filter-group label {
  display: block;
  color: #3a9eff;
  font-size: 13px;
  margin-bottom: 8px;
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-btn {
  padding: 6px 12px;
  border: 1px solid rgba(58, 158, 255, 0.3);
  border-radius: 15px;
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-btn:hover {
  border-color: #3a9eff;
  color: #fff;
}

.filter-btn.active {
  background: rgba(58, 158, 255, 0.3);
  border-color: #3a9eff;
  color: #fff;
}

.tag-options {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-btn {
  font-size: 11px;
  padding: 4px 10px;
}

.filter-actions {
  display: flex;
  gap: 10px;
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid rgba(58, 158, 255, 0.2);
}

.reset-btn, .apply-btn {
  flex: 1;
  padding: 10px;
  border-radius: 20px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.reset-btn {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: rgba(255, 255, 255, 0.7);
}

.reset-btn:hover {
  border-color: #fff;
  color: #fff;
}

.apply-btn {
  background: linear-gradient(135deg, #3a9eff, #2a7edf);
  border: none;
  color: #fff;
}

.apply-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(58, 158, 255, 0.4);
}

/* 主题切换样式 */
.theme-switcher {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
}

.theme-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 11px;
  margin-right: 2px;
}

.theme-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.theme-btn:hover {
  transform: scale(1.1);
  border-color: rgba(255, 255, 255, 0.5);
}

.theme-btn.active {
  border-color: #3a9eff;
  box-shadow: 0 0 15px rgba(58, 158, 255, 0.5);
}

/* 路线规划面板样式 */
.route-panel {
  position: absolute;
  top: 120px;
  right: 20px;
  width: 280px;
  background: rgba(20, 30, 50, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  border: 1px solid rgba(255, 165, 0, 0.3);
  padding: 15px;
  z-index: 15;
}

.route-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.route-header h4 {
  color: #ffa500;
  margin: 0;
  font-size: 16px;
}

.close-route-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 20px;
  cursor: pointer;
  transition: color 0.2s;
}

.close-route-btn:hover {
  color: #fff;
}

.route-stops {
  max-height: 200px;
  overflow-y: auto;
}

.route-stop {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  margin-bottom: 8px;
}

.stop-number {
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #ffa500, #ff8c00);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 12px;
  font-weight: bold;
}

.stop-name {
  flex: 1;
  color: #fff;
  font-size: 13px;
}

.remove-stop {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.3);
  font-size: 16px;
  cursor: pointer;
  transition: color 0.2s;
}

.remove-stop:hover {
  color: #ff6b6b;
}

.route-empty {
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
  padding: 20px;
  font-size: 13px;
}

.route-info {
  padding: 12px;
  background: rgba(255, 165, 0, 0.1);
  border-radius: 8px;
  margin: 10px 0;
}

.route-info p {
  color: #fff;
  font-size: 13px;
  margin: 5px 0;
}

.route-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.optimize-btn, .generate-btn {
  flex: 1;
  padding: 10px;
  border-radius: 20px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.optimize-btn {
  background: transparent;
  border: 1px solid rgba(255, 165, 0, 0.5);
  color: #ffa500;
}

.optimize-btn:hover {
  background: rgba(255, 165, 0, 0.2);
}

.generate-btn {
  background: linear-gradient(135deg, #ffa500, #ff8c00);
  border: none;
  color: #fff;
}

.generate-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(255, 165, 0, 0.4);
}

/* 主题变体样式 - 四季风格 */
.china-map-container.spring {
  background: linear-gradient(135deg, #fdf6f0 0%, #ffecd2 50%, #fcb69f 100%);
}

.china-map-container.spring .title {
  color: #2e7d32;
  text-shadow: 1px 1px 2px rgba(46, 125, 50, 0.3);
}

.china-map-container.spring .tooltip {
  color: #4a3c2a;
  background: rgba(255, 236, 210, 0.9);
  border-left-color: #81c784;
}

.china-map-container.spring .info-panel p,
.china-map-container.spring .search-input,
.china-map-container.spring .suggestion-name {
  color: #2e7d32;
}

.china-map-container.spring .search-input {
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(129, 199, 132, 0.5);
}

.china-map-container.spring .search-input::placeholder {
  color: rgba(46, 125, 50, 0.5);
}

.china-map-container.spring .filter-toggle,
.china-map-container.spring .theme-switcher {
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(129, 199, 132, 0.5);
}

.china-map-container.spring .filter-toggle {
  color: #2e7d32;
}

.china-map-container.spring .back-btn {
  background: rgba(255, 255, 255, 0.9);
  color: #2e7d32;
  border: 1px solid rgba(129, 199, 132, 0.5);
}

.china-map-container.spring .back-btn:hover {
  background: rgba(255, 255, 255, 1);
  border-color: #81c784;
}

.china-map-container.summer {
  background: linear-gradient(135deg, #e3f2fd 0%, #667eea 50%, #764ba2 100%);
}

.china-map-container.summer .title,
.china-map-container.summer .filter-btn.active {
  color: #1565c0;
  text-shadow: 0 0 10px rgba(21, 101, 192, 0.3);
}

.china-map-container.summer .theme-btn.active {
  border-color: #42a5f5;
  box-shadow: 0 0 15px rgba(66, 165, 245, 0.5);
}

.china-map-container.summer .tooltip {
  color: #1565c0;
  background: rgba(227, 242, 253, 0.9);
  border-left-color: #42a5f5;
}

.china-map-container.summer .search-input {
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(66, 165, 245, 0.5);
  color: #1565c0;
}

.china-map-container.summer .back-btn {
  background: rgba(255, 255, 255, 0.9);
  color: #1565c0;
  border: 1px solid rgba(66, 165, 245, 0.5);
}

.china-map-container.autumn {
  background: linear-gradient(135deg, #fff3e0 0%, #f6d365 50%, #fda085 100%);
}

.china-map-container.autumn .title,
.china-map-container.autumn .info-panel p,
.china-map-container.autumn .search-input {
  color: #e65100;
}

.china-map-container.autumn .search-input::placeholder {
  color: rgba(230, 81, 0, 0.5);
}

.china-map-container.autumn .tooltip {
  color: #e65100;
  background: rgba(255, 243, 224, 0.9);
  border-left-color: #ffb74d;
}

.china-map-container.autumn .back-btn {
  background: rgba(255, 255, 255, 0.9);
  color: #e65100;
  border: 1px solid rgba(255, 183, 77, 0.5);
}

.china-map-container.winter {
  background: linear-gradient(135deg, #e8eaf6 0%, #e0c3fc 50%, #8ec5fc 100%);
}

.china-map-container.winter .title {
  color: #303f9f;
  text-shadow: 1px 1px 2px rgba(48, 63, 159, 0.3);
}

.china-map-container.winter .tooltip {
  color: #303f9f;
  background: rgba(232, 234, 246, 0.9);
  border-left-color: #7986cb;
}

.china-map-container.winter .info-panel p,
.china-map-container.winter .search-input,
.china-map-container.winter .suggestion-name {
  color: #303f9f;
}

.china-map-container.winter .search-input {
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(121, 134, 203, 0.5);
}

.china-map-container.winter .search-input::placeholder {
  color: rgba(48, 63, 159, 0.5);
}

.china-map-container.winter .filter-toggle,
.china-map-container.winter .theme-switcher {
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(121, 134, 203, 0.5);
}

.china-map-container.winter .filter-toggle {
  color: #303f9f;
}

.china-map-container.winter .back-btn {
  background: rgba(255, 255, 255, 0.9);
  color: #303f9f;
  border: 1px solid rgba(121, 134, 203, 0.5);
}

.china-map-container.winter .back-btn:hover {
  background: rgba(255, 255, 255, 1);
  border-color: #7986cb;
}

/* 路线规划组件定位 */
.route-input-container {
  position: absolute;
  top: 120px;
  left: 20px;
  z-index: 25;
}

.route-display-container {
  position: absolute;
  top: 120px;
  left: 20px;
  z-index: 25;
}

.footprint-panel-container {
  position: absolute;
  top: 70px;
  right: 20px;
  z-index: 25;
}

.back-btn.footprint-active {
  background: linear-gradient(135deg, #4ecdc4, #44bd32);
  box-shadow: 0 0 15px rgba(78, 205, 196, 0.5);
}

.footprint-guide {
  position: fixed;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  animation: guidePulse 2s ease-in-out infinite;
}

.guide-content {
  display: flex;
  align-items: center;
  gap: 10px;
  background: linear-gradient(135deg, rgba(78, 205, 196, 0.95), rgba(68, 189, 50, 0.95));
  color: white;
  padding: 12px 24px;
  border-radius: 30px;
  box-shadow: 0 4px 20px rgba(78, 205, 196, 0.4);
  font-size: 14px;
}

.guide-icon {
  font-size: 20px;
}

.guide-text {
  font-weight: 500;
}

.guide-hint {
  opacity: 0.8;
  font-size: 12px;
}

@keyframes guidePulse {
  0%, 100% { transform: translateX(-50%) scale(1); }
  50% { transform: translateX(-50%) scale(1.02); }
}

.back-btn.season-active {
  background: linear-gradient(135deg, #FFB7C5, #FF69B4);
  box-shadow: 0 0 15px rgba(255, 105, 180, 0.5);
}

.back-btn.timeline-active {
  background: linear-gradient(135deg, #87CEEB, #1E90FF);
  box-shadow: 0 0 15px rgba(30, 144, 255, 0.5);
}

.timeline-container {
  position: absolute;
  bottom: 30px;
  left: 20px;
  right: 240px;
  z-index: 15;
  pointer-events: auto;
}

.timeline-container :deep(.timeline-slider) {
  pointer-events: auto;
}

.season-panel-container {
  position: absolute;
  top: 70px;
  right: 20px;
  z-index: 25;
}

.crowd-panel-container {
  position: absolute;
  top: 70px;
  left: 20px;
  z-index: 25;
}

.social-panel-container {
  position: absolute;
  top: 70px;
  right: 20px;
  z-index: 25;
}

.back-btn.heatmap-active {
  background: linear-gradient(135deg, #FF6B6B, #FF4757);
  box-shadow: 0 0 15px rgba(255, 107, 107, 0.5);
}

.back-btn.social-active {
  background: linear-gradient(135deg, #6496FF, #4A7AFF);
  box-shadow: 0 0 15px rgba(100, 150, 255, 0.5);
}

.back-btn.ink-active {
  background: linear-gradient(135deg, #d4a574, #8b4513);
  box-shadow: 0 0 15px rgba(212, 165, 116, 0.5);
}

.ink-panel-container {
  position: absolute;
  top: 70px;
  left: 20px;
  z-index: 25;
}

/* 响应式样式 */
@media (max-width: 768px) {
  .search-filter-panel {
    left: 10px;
    right: 10px;
    top: 60px;
  }
  
  .search-row {
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .search-input {
    width: 100%;
    min-width: 200px;
  }
  
  .filter-toggle,
  .theme-switcher {
    flex-shrink: 0;
  }
  
  .theme-switcher {
    padding: 4px 8px;
  }
  
  .theme-btn {
    width: 24px;
    height: 24px;
    font-size: 12px;
  }
  
  .theme-label {
    font-size: 10px;
  }
}

@media (max-width: 480px) {
  .search-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-box {
    width: 100%;
  }
  
  .filter-toggle,
  .theme-switcher {
    width: 100%;
    justify-content: center;
  }
}
</style>
