const TRANSPORT_TYPES = {
  flight: { name: '飞机', icon: '✈️', color: '#FF6B6B' },
  train: { name: '高铁', icon: '🚄', color: '#4ECDC4' },
  bus: { name: '大巴', icon: '🚌', color: '#45B7D1' },
  car: { name: '自驾', icon: '🚗', color: '#96CEB4' },
  walk: { name: '步行', icon: '🚶', color: '#FFEAA7' }
}

const INTEREST_TAGS = [
  { value: 'nature', label: '自然风光', icon: '🏔️' },
  { value: 'history', label: '历史人文', icon: '🏛️' },
  { value: 'park', label: '主题乐园', icon: '🎢' },
  { value: 'food', label: '美食探店', icon: '🍜' },
  { value: 'shopping', label: '购物休闲', icon: '🛍️' },
  { value: 'culture', label: '民族文化', icon: '🎭' }
]

const TRANSPORT_PREFERENCES = [
  { value: 'any', label: '不限' },
  { value: 'flight', label: '飞机优先' },
  { value: 'train', label: '高铁优先' },
  { value: 'car', label: '自驾游' }
]

const TRAVEL_STYLES = [
  { value: 'relax', label: '休闲放松' },
  { value: 'explore', label: '深度探索' },
  { value: 'budget', label: '经济实惠' },
  { value: 'luxury', label: '品质享受' }
]

const CITIES = [
  { name: '北京', province: '北京市', coordinates: [116.4074, 39.9042] },
  { name: '上海', province: '上海市', coordinates: [121.4737, 31.2304] },
  { name: '广州', province: '广东省', coordinates: [113.2644, 23.1291] },
  { name: '深圳', province: '广东省', coordinates: [114.0579, 22.5431] },
  { name: '杭州', province: '浙江省', coordinates: [120.1536, 30.2875] },
  { name: '成都', province: '四川省', coordinates: [104.0665, 30.5723] },
  { name: '西安', province: '陕西省', coordinates: [108.9402, 34.3416] },
  { name: '重庆', province: '重庆市', coordinates: [106.5516, 29.5630] },
  { name: '武汉', province: '湖北省', coordinates: [114.3054, 30.5931] },
  { name: '南京', province: '江苏省', coordinates: [118.7969, 32.0603] },
  { name: '苏州', province: '江苏省', coordinates: [120.5954, 31.2989] },
  { name: '三亚', province: '海南省', coordinates: [109.5082, 18.2479] },
  { name: '昆明', province: '云南省', coordinates: [102.8329, 24.8801] },
  { name: '大理', province: '云南省', coordinates: [100.2676, 25.6065] },
  { name: '丽江', province: '云南省', coordinates: [100.2250, 26.8763] },
  { name: '厦门', province: '福建省', coordinates: [118.0894, 24.4798] },
  { name: '青岛', province: '山东省', coordinates: [120.3826, 36.0671] },
  { name: '大连', province: '辽宁省', coordinates: [121.6147, 38.9140] },
  { name: '哈尔滨', province: '黑龙江省', coordinates: [126.5348, 45.8038] },
  { name: '桂林', province: '广西壮族自治区', coordinates: [110.1799, 25.2345] }
]

const ATTRACTIONS_DATABASE = [
  { id: 'forbidden-city', name: '故宫博物院', city: '北京', type: 'history', rating: 4.9, price: 60, duration: 3, coordinates: [116.397, 39.916] },
  { id: 'great-wall', name: '八达岭长城', city: '北京', type: 'history', rating: 4.9, price: 40, duration: 4, coordinates: [116.570, 40.431] },
  { id: 'summer-palace', name: '颐和园', city: '北京', type: 'history', rating: 4.7, price: 30, duration: 2.5, coordinates: [116.275, 39.999] },
  { id: 'temple-heaven', name: '天坛公园', city: '北京', type: 'history', rating: 4.6, price: 15, duration: 2, coordinates: [116.407, 39.882] },
  { id: 'west-lake', name: '西湖', city: '杭州', type: 'nature', rating: 4.8, price: 0, duration: 3, coordinates: [120.153, 30.287] },
  { id: 'lingyin-temple', name: '灵隐寺', city: '杭州', type: 'history', rating: 4.6, price: 45, duration: 2, coordinates: [120.101, 30.242] },
  { id: 'xixi-wetland', name: '西溪湿地', city: '杭州', type: 'nature', rating: 4.5, price: 80, duration: 3, coordinates: [120.058, 30.259] },
  { id: 'terracotta', name: '秦始皇兵马俑', city: '西安', type: 'history', rating: 4.8, price: 120, duration: 3, coordinates: [109.278, 34.384] },
  { id: 'city-wall-xian', name: '西安古城墙', city: '西安', type: 'history', rating: 4.6, price: 54, duration: 2, coordinates: [108.940, 34.261] },
  { id: 'big-wild-goose', name: '大雁塔', city: '西安', type: 'history', rating: 4.5, price: 50, duration: 1.5, coordinates: [108.959, 34.218] },
  { id: 'panda-base', name: '大熊猫繁育基地', city: '成都', type: 'nature', rating: 4.7, price: 55, duration: 3, coordinates: [104.146, 30.732] },
  { id: 'jinli-street', name: '锦里古街', city: '成都', type: 'culture', rating: 4.4, price: 0, duration: 2, coordinates: [104.043, 30.647] },
  { id: 'wide-narrow', name: '宽窄巷子', city: '成都', type: 'culture', rating: 4.5, price: 0, duration: 2, coordinates: [104.059, 30.671] },
  { id: 'erhai', name: '洱海', city: '大理', type: 'nature', rating: 4.8, price: 0, duration: 4, coordinates: [100.183, 25.783] },
  { id: 'dali-old-town', name: '大理古城', city: '大理', type: 'history', rating: 4.5, price: 0, duration: 2, coordinates: [100.163, 25.689] },
  { id: 'lijiang-old-town', name: '丽江古城', city: '丽江', type: 'history', rating: 4.5, price: 50, duration: 3, coordinates: [100.234, 26.872] },
  { id: 'jade-dragon', name: '玉龙雪山', city: '丽江', type: 'nature', rating: 4.7, price: 130, duration: 5, coordinates: [100.133, 27.104] },
  { id: 'gulangyu', name: '鼓浪屿', city: '厦门', type: 'culture', rating: 4.6, price: 0, duration: 4, coordinates: [118.072, 24.448] },
  { id: 'nanputuo', name: '南普陀寺', city: '厦门', type: 'history', rating: 4.5, price: 0, duration: 1.5, coordinates: [118.097, 24.437] },
  { id: 'huangshan', name: '黄山风景区', city: '黄山', type: 'nature', rating: 4.8, price: 190, duration: 6, coordinates: [118.181, 30.135] },
  { id: 'zhangjiajie', name: '张家界国家森林公园', city: '张家界', type: 'nature', rating: 4.7, price: 225, duration: 6, coordinates: [110.479, 29.117] },
  { id: 'jiuzhaigou', name: '九寨沟', city: '阿坝', type: 'nature', rating: 4.7, price: 169, duration: 6, coordinates: [103.918, 33.268] },
  { id: 'guilin-lijiang', name: '漓江风光', city: '桂林', type: 'nature', rating: 4.6, price: 210, duration: 4, coordinates: [110.290, 25.273] },
  { id: 'yangshuo', name: '阳朔西街', city: '桂林', type: 'culture', rating: 4.4, price: 0, duration: 2, coordinates: [110.494, 24.782] },
  { id: 'sanya-bay', name: '亚龙湾', city: '三亚', type: 'nature', rating: 4.7, price: 0, duration: 4, coordinates: [109.632, 18.217] },
  { id: 'tianya-haijiao', name: '天涯海角', city: '三亚', type: 'nature', rating: 4.3, price: 81, duration: 2, coordinates: [109.203, 18.306] },
  { id: 'the-bund', name: '外滩', city: '上海', type: 'culture', rating: 4.6, price: 0, duration: 1.5, coordinates: [121.490, 31.240] },
  { id: 'disney-shanghai', name: '上海迪士尼乐园', city: '上海', type: 'park', rating: 4.8, price: 399, duration: 8, coordinates: [121.657, 31.143] },
  { id: 'yu-garden', name: '豫园', city: '上海', type: 'history', rating: 4.5, price: 40, duration: 2, coordinates: [121.492, 31.227] },
  { id: 'humble-garden', name: '拙政园', city: '苏州', type: 'history', rating: 4.6, price: 70, duration: 2.5, coordinates: [120.630, 31.313] },
  { id: 'suzhou-gardens', name: '苏州园林', city: '苏州', type: 'history', rating: 4.6, price: 80, duration: 3, coordinates: [120.619, 31.319] },
  { id: 'confucius-temple', name: '夫子庙', city: '南京', type: 'history', rating: 4.4, price: 0, duration: 2, coordinates: [118.791, 32.023] },
  { id: 'sun-yat-sen', name: '中山陵', city: '南京', type: 'history', rating: 4.6, price: 0, duration: 2, coordinates: [118.864, 32.058] },
  { id: 'qingdao-pier', name: '栈桥', city: '青岛', type: 'nature', rating: 4.4, price: 0, duration: 1, coordinates: [120.322, 36.059] },
  { id: 'badaguan', name: '八大关', city: '青岛', type: 'culture', rating: 4.5, price: 0, duration: 2, coordinates: [120.357, 36.056] },
  { id: 'ice-snow-world', name: '冰雪大世界', city: '哈尔滨', type: 'park', rating: 4.6, price: 330, duration: 4, coordinates: [126.534, 45.804] },
  { id: 'central-street', name: '中央大街', city: '哈尔滨', type: 'culture', rating: 4.4, price: 0, duration: 1.5, coordinates: [126.642, 45.757] }
]

function generateRoute(input) {
  const { startPoint, days, budget, interests, transportPreference } = input
  
  const startCity = CITIES.find(c => c.name === startPoint.name)
  if (!startCity) return null
  
  const suitableAttractions = ATTRACTIONS_DATABASE.filter(a => {
    if (interests.length > 0 && !interests.includes(a.type)) return false
    return true
  })
  
  const maxAttractions = days * 2
  const selectedAttractions = selectAttractions(suitableAttractions, startCity, maxAttractions, budget)
  
  const stops = selectedAttractions.map((attraction, index) => ({
    order: index + 1,
    location: {
      name: attraction.city,
      province: CITIES.find(c => c.name === attraction.city)?.province || '',
      coordinates: attraction.coordinates
    },
    attraction: {
      id: attraction.id,
      name: attraction.name,
      type: attraction.type,
      rating: attraction.rating,
      price: attraction.price,
      duration: attraction.duration
    },
    stayDuration: attraction.duration,
    estimatedCost: attraction.price
  }))
  
  const transportSegments = []
  for (let i = 0; i < stops.length - 1; i++) {
    const from = stops[i].location
    const to = stops[i + 1].location
    const segment = createTransportSegment(from, to, transportPreference)
    transportSegments.push(segment)
  }
  
  const totalCost = stops.reduce((sum, stop) => sum + stop.estimatedCost, 0) +
                    transportSegments.reduce((sum, seg) => sum + seg.cost, 0)
  const totalDistance = transportSegments.reduce((sum, seg) => sum + seg.distance, 0)
  
  return {
    id: `route_${Date.now()}`,
    name: `${startPoint.name}${days}日游`,
    totalDays: days,
    totalCost: Math.round(totalCost),
    totalDistance: Math.round(totalDistance),
    stops,
    transportSegments,
    tags: interests,
    score: calculateScore(stops, totalCost, budget)
  }
}

function selectAttractions(attractions, startCity, maxCount, budget) {
  const scored = attractions.map(a => ({
    ...a,
    distance: calculateDistance(startCity.coordinates, a.coordinates),
    score: a.rating * 10 - a.price / 10
  }))
  
  scored.sort((a, b) => {
    const distanceDiff = a.distance - b.distance
    if (distanceDiff < 100) return b.score - a.score
    return distanceDiff
  })
  
  let totalCost = 0
  const selected = []
  for (const attraction of scored) {
    if (selected.length >= maxCount) break
    if (totalCost + attraction.price <= budget * 0.6) {
      selected.push(attraction)
      totalCost += attraction.price
    }
  }
  
  return selected
}

function createTransportSegment(from, to, preference) {
  const distance = calculateDistance(from.coordinates, to.coordinates)
  
  let transportType = 'car'
  let duration = distance * 1.2
  let cost = distance * 0.5
  
  if (distance > 500) {
    if (preference === 'flight' || preference === 'any') {
      transportType = 'flight'
      duration = 60 + distance / 10
      cost = 300 + distance * 0.8
    } else if (preference === 'train') {
      transportType = 'train'
      duration = distance / 3
      cost = distance * 0.4
    }
  } else if (distance > 100) {
    if (preference === 'train') {
      transportType = 'train'
      duration = distance / 2
      cost = distance * 0.3
    } else if (preference === 'car') {
      transportType = 'car'
      duration = distance * 1.2
      cost = distance * 0.8
    }
  } else {
    transportType = 'car'
    duration = distance * 1.5
    cost = distance * 0.5
  }
  
  return {
    from,
    to,
    transportType,
    duration: Math.round(duration),
    distance: Math.round(distance),
    cost: Math.round(cost)
  }
}

function calculateDistance(coord1, coord2) {
  const R = 6371
  const dLat = (coord2[1] - coord1[1]) * Math.PI / 180
  const dLon = (coord2[0] - coord1[0]) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(coord1[1] * Math.PI / 180) * Math.cos(coord2[1] * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

function calculateScore(stops, totalCost, budget) {
  const avgRating = stops.reduce((sum, s) => sum + s.attraction.rating, 0) / stops.length
  const budgetScore = totalCost <= budget ? 20 : Math.max(0, 20 - (totalCost - budget) / budget * 20)
  const diversityScore = new Set(stops.map(s => s.attraction.type)).size * 5
  return Math.round(avgRating * 10 + budgetScore + diversityScore)
}

export default {
  TRANSPORT_TYPES,
  INTEREST_TAGS,
  TRANSPORT_PREFERENCES,
  TRAVEL_STYLES,
  CITIES,
  ATTRACTIONS_DATABASE,
  generateRoute,
  calculateDistance
}
