const CROWD_LEVELS = {
  low: {
    name: '舒适',
    color: '#4CAF50',
    range: [0, 30],
    description: '人流较少，游览舒适'
  },
  medium: {
    name: '适中',
    color: '#FFC107',
    range: [30, 60],
    description: '人流适中，体验良好'
  },
  high: {
    name: '较多',
    color: '#FF9800',
    range: [60, 80],
    description: '人流较多，需注意'
  },
  crowded: {
    name: '拥挤',
    color: '#F44336',
    range: [80, 100],
    description: '人流拥挤，建议错峰'
  }
}

const HOTSPOTS = [
  { id: 1, name: '故宫博物院', province: '北京市', city: '北京市', coord: [116.3975, 39.9181], baseCrowd: 85, peakHours: [9, 10, 11, 14, 15] },
  { id: 2, name: '长城', province: '北京市', city: '北京市', coord: [116.5704, 40.4319], baseCrowd: 75, peakHours: [9, 10, 11, 14] },
  { id: 3, name: '西湖', province: '浙江省', city: '杭州市', coord: [120.1536, 30.2875], baseCrowd: 70, peakHours: [10, 11, 14, 15, 16] },
  { id: 4, name: '外滩', province: '上海市', city: '上海市', coord: [121.4903, 31.2397], baseCrowd: 80, peakHours: [18, 19, 20, 21] },
  { id: 5, name: '兵马俑', province: '陕西省', city: '西安市', coord: [109.2784, 34.3847], baseCrowd: 82, peakHours: [9, 10, 11, 14, 15] },
  { id: 6, name: '黄山', province: '安徽省', city: '黄山市', coord: [118.1810, 30.1350], baseCrowd: 65, peakHours: [6, 7, 8, 9, 10] },
  { id: 7, name: '九寨沟', province: '四川省', city: '阿坝藏族羌族自治州', coord: [103.9180, 33.2679], baseCrowd: 72, peakHours: [9, 10, 11, 14] },
  { id: 8, name: '张家界', province: '湖南省', city: '张家界市', coord: [110.4792, 29.1170], baseCrowd: 68, peakHours: [9, 10, 11, 14, 15] },
  { id: 9, name: '丽江古城', province: '云南省', city: '丽江市', coord: [100.2255, 26.8721], baseCrowd: 75, peakHours: [19, 20, 21, 22] },
  { id: 10, name: '鼓浪屿', province: '福建省', city: '厦门市', coord: [118.0690, 24.4478], baseCrowd: 78, peakHours: [10, 11, 14, 15, 16] },
  { id: 11, name: '三亚海滩', province: '海南省', city: '三亚市', coord: [109.5082, 18.2479], baseCrowd: 70, peakHours: [10, 11, 14, 15, 16] },
  { id: 12, name: '泰山', province: '山东省', city: '泰安市', coord: [117.1291, 36.1944], baseCrowd: 60, peakHours: [5, 6, 7, 8, 9] },
  { id: 13, name: '峨眉山', province: '四川省', city: '乐山市', coord: [103.4845, 29.6012], baseCrowd: 55, peakHours: [7, 8, 9, 10] },
  { id: 14, name: '桂林漓江', province: '广西壮族自治区', city: '桂林市', coord: [110.2900, 25.2740], baseCrowd: 65, peakHours: [9, 10, 11, 14] },
  { id: 15, name: '天山天池', province: '新疆维吾尔自治区', city: '昌吉回族自治州', coord: [88.1167, 43.8833], baseCrowd: 45, peakHours: [10, 11, 12, 13] }
]

const SOCIAL_MARKERS = [
  { id: 1, type: 'photo', coord: [116.3975, 39.9181], content: '故宫的雪景太美了！', user: '旅行者小王', time: '2分钟前', likes: 128 },
  { id: 2, type: 'tip', coord: [120.1536, 30.2875], content: '西湖边的小众咖啡馆推荐', user: '咖啡爱好者', time: '5分钟前', likes: 56 },
  { id: 3, type: 'warning', coord: [109.2784, 34.3847], content: '兵马俑排队较长，建议早到', user: '历史迷', time: '10分钟前', likes: 89 },
  { id: 4, type: 'photo', coord: [118.0690, 24.4478], content: '鼓浪屿日落绝美', user: '摄影师阿杰', time: '15分钟前', likes: 234 },
  { id: 5, type: 'tip', coord: [100.2255, 26.8721], content: '丽江古城夜景更美', user: '夜游达人', time: '20分钟前', likes: 67 }
]

function getCrowdLevel(value) {
  if (value < 30) return CROWD_LEVELS.low
  if (value < 60) return CROWD_LEVELS.medium
  if (value < 80) return CROWD_LEVELS.high
  return CROWD_LEVELS.crowded
}

function generateCrowdData() {
  const now = new Date()
  const hour = now.getHours()
  const dayOfWeek = now.getDay()
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
  
  return HOTSPOTS.map(spot => {
    let crowdValue = spot.baseCrowd
    
    const hourFactor = spot.peakHours.includes(hour) ? 1.2 : 0.8
    const weekendFactor = isWeekend ? 1.15 : 1
    const randomFactor = 0.9 + Math.random() * 0.2
    
    crowdValue = Math.min(100, Math.max(0, crowdValue * hourFactor * weekendFactor * randomFactor))
    
    return {
      ...spot,
      crowdValue: Math.round(crowdValue),
      crowdLevel: getCrowdLevel(crowdValue),
      trend: crowdValue > spot.baseCrowd ? 'up' : crowdValue < spot.baseCrowd * 0.9 ? 'down' : 'stable',
      lastUpdate: now.toISOString()
    }
  })
}

function generateHeatmapData() {
  const crowdData = generateCrowdData()
  const heatmapPoints = []
  
  crowdData.forEach(spot => {
    const intensity = spot.crowdValue / 100
    heatmapPoints.push({
      coord: spot.coord,
      value: intensity,
      name: spot.name,
      crowdLevel: spot.crowdLevel
    })
    
    for (let i = 0; i < 3; i++) {
      const offsetLat = (Math.random() - 0.5) * 0.5
      const offsetLon = (Math.random() - 0.5) * 0.5
      heatmapPoints.push({
        coord: [spot.coord[0] + offsetLon, spot.coord[1] + offsetLat],
        value: intensity * (0.5 + Math.random() * 0.3),
        name: spot.name,
        crowdLevel: spot.crowdLevel
      })
    }
  })
  
  return heatmapPoints
}

function generateSocialMarkers() {
  return SOCIAL_MARKERS.map(marker => ({
    ...marker,
    likes: marker.likes + Math.floor(Math.random() * 5)
  }))
}

function addSocialMarker(marker) {
  const newMarker = {
    id: SOCIAL_MARKERS.length + 1,
    ...marker,
    time: '刚刚',
    likes: 0
  }
  SOCIAL_MARKERS.unshift(newMarker)
  return newMarker
}

function getHotspotsByProvince(province) {
  return HOTSPOTS.filter(spot => spot.province === province)
}

function getHotspotsByCity(city) {
  return HOTSPOTS.filter(spot => spot.city === city)
}

function getCrowdTrend() {
  const now = new Date()
  const hour = now.getHours()
  
  const trendData = []
  for (let i = 6; i <= 22; i++) {
    const baseValue = i >= 9 && i <= 11 || i >= 14 && i <= 16 ? 70 : 
                      i >= 18 && i <= 20 ? 65 : 40
    trendData.push({
      hour: i,
      value: baseValue + Math.floor(Math.random() * 20 - 10)
    })
  }
  
  return trendData
}

export default {
  CROWD_LEVELS,
  HOTSPOTS,
  SOCIAL_MARKERS,
  getCrowdLevel,
  generateCrowdData,
  generateHeatmapData,
  generateSocialMarkers,
  addSocialMarker,
  getHotspotsByProvince,
  getHotspotsByCity,
  getCrowdTrend
}
