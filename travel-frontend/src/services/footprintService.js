import api from './api'

const PROVINCE_COORDS = {
  '北京市': { center: [116.4074, 39.9042], adcode: '110000' },
  '天津市': { center: [117.1901, 39.1255], adcode: '120000' },
  '河北省': { center: [114.5025, 38.0455], adcode: '130000' },
  '山西省': { center: [112.5492, 37.8570], adcode: '140000' },
  '内蒙古自治区': { center: [111.6708, 40.8183], adcode: '150000' },
  '辽宁省': { center: [123.4291, 41.7968], adcode: '210000' },
  '吉林省': { center: [125.3245, 43.8868], adcode: '220000' },
  '黑龙江省': { center: [126.6424, 45.7569], adcode: '230000' },
  '上海市': { center: [121.4737, 31.2304], adcode: '310000' },
  '江苏省': { center: [118.7674, 32.0415], adcode: '320000' },
  '浙江省': { center: [120.1536, 30.2875], adcode: '330000' },
  '安徽省': { center: [117.2830, 31.8612], adcode: '340000' },
  '福建省': { center: [119.3062, 26.0753], adcode: '350000' },
  '江西省': { center: [115.8922, 28.6765], adcode: '360000' },
  '山东省': { center: [117.0009, 36.6758], adcode: '370000' },
  '河南省': { center: [113.6654, 34.7570], adcode: '410000' },
  '湖北省': { center: [114.2986, 30.5844], adcode: '420000' },
  '湖南省': { center: [112.9823, 28.1947], adcode: '430000' },
  '广东省': { center: [113.2644, 23.1291], adcode: '440000' },
  '广西壮族自治区': { center: [108.3200, 22.8240], adcode: '450000' },
  '海南省': { center: [110.3312, 20.0310], adcode: '460000' },
  '重庆市': { center: [106.5516, 29.5630], adcode: '500000' },
  '四川省': { center: [104.0657, 30.6595], adcode: '510000' },
  '贵州省': { center: [106.7135, 26.5783], adcode: '520000' },
  '云南省': { center: [102.7123, 25.0406], adcode: '530000' },
  '西藏自治区': { center: [91.1322, 29.6600], adcode: '540000' },
  '陕西省': { center: [108.9402, 34.3416], adcode: '610000' },
  '甘肃省': { center: [103.8236, 36.0580], adcode: '620000' },
  '青海省': { center: [101.7782, 36.6171], adcode: '630000' },
  '宁夏回族自治区': { center: [106.2782, 38.4664], adcode: '640000' },
  '新疆维吾尔自治区': { center: [87.6177, 43.7928], adcode: '650000' },
  '台湾省': { center: [121.5091, 25.0445], adcode: '710000' },
  '香港特别行政区': { center: [114.1694, 22.3193], adcode: '810000' },
  '澳门特别行政区': { center: [113.5439, 22.2006], adcode: '820000' }
}

const LEVEL_CONFIG = {
  1: { title: '旅行小白', color: '#95a5a6', icon: '🌱' },
  2: { title: '背包客', color: '#3498db', icon: '🎒' },
  3: { title: '驴友', color: '#2ecc71', icon: '🥾' },
  4: { title: '旅行达人', color: '#f1c40f', icon: '⭐' },
  5: { title: '环球旅行家', color: '#e74c3c', icon: '🌍' },
  6: { title: '探险家', color: '#9b59b6', icon: '🧭' },
  7: { title: '旅行大师', color: '#1abc9c', icon: '🏅' },
  8: { title: '旅行家', color: '#e67e22', icon: '🏆' },
  9: { title: '资深旅行家', color: '#c0392b', icon: '👑' },
  10: { title: '旅行传奇', color: '#8e44ad', icon: '💎' }
}

const BADGE_LEVELS = {
  bronze: { color: '#cd7f32', name: '铜牌' },
  silver: { color: '#c0c0c0', name: '银牌' },
  gold: { color: '#ffd700', name: '金牌' },
  diamond: { color: '#b9f2ff', name: '钻石' }
}

async function getUserStats() {
  const response = await api.get('/footprint/stats')
  return response.data
}

async function getUserFootprints() {
  const response = await api.get('/footprint/list')
  return response.data
}

async function addFootprint(footprint) {
  const response = await api.post('/footprint/add', footprint)
  return response.data
}

async function removeFootprint(footprintId) {
  const response = await api.delete(`/footprint/${footprintId}`)
  return response.data
}

async function getUserBadges() {
  const response = await api.get('/footprint/badges')
  return response.data
}

async function checkBadges() {
  const response = await api.post('/footprint/badges/check')
  return response.data
}

async function getFootprintMapData() {
  const response = await api.get('/footprint/map')
  return response.data
}

async function getLeaderboard(type = 'cities', limit = 10) {
  const response = await api.get('/footprint/leaderboard', {
    params: { type, limit }
  })
  return response.data
}

function calculateExpProgress(currentExp, nextLevelExp) {
  if (!nextLevelExp || nextLevelExp === 0) return 100
  return Math.min(100, (currentExp / nextLevelExp) * 100)
}

function getLevelConfig(level) {
  return LEVEL_CONFIG[level] || LEVEL_CONFIG[1]
}

function getBadgeLevelConfig(level) {
  return BADGE_LEVELS[level] || BADGE_LEVELS.bronze
}

function formatMiles(miles) {
  if (miles >= 10000) {
    return `${(miles / 10000).toFixed(1)}万公里`
  }
  return `${miles}公里`
}

function generateShareText(stats) {
  let text = `🗺️ 我的旅行足迹\n\n`
  text += `📍 已打卡 ${stats.totalCities} 个城市\n`
  text += `🗺️ 已探索 ${stats.totalProvinces} 个省份\n`
  text += `🚀 累计行程 ${formatMiles(stats.totalMiles)}\n`
  text += `🏅 获得徽章 ${stats.badgeCount} 个\n`
  text += `⭐ 当前等级: ${stats.title}\n\n`
  text += `快来记录你的旅行足迹吧！`
  return text
}

export default {
  PROVINCE_COORDS,
  LEVEL_CONFIG,
  BADGE_LEVELS,
  getUserStats,
  getUserFootprints,
  addFootprint,
  removeFootprint,
  getUserBadges,
  checkBadges,
  getFootprintMapData,
  getLeaderboard,
  calculateExpProgress,
  getLevelConfig,
  getBadgeLevelConfig,
  formatMiles,
  generateShareText
}
