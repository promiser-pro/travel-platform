const SEASONS = {
  spring: {
    name: '春季',
    icon: '🌸',
    months: [3, 4, 5],
    colors: {
      primary: '#FFB7C5',
      secondary: '#FF69B4',
      accent: '#98D8C8',
      bg: '#FFF5F5',
      area: '#FFE4E1',
      border: '#FF69B4',
      emphasis: '#FFB6C1',
      text: '#8B4557'
    },
    gradient: {
      start: '#FFE4E1',
      mid: '#FFB7C5',
      end: '#FF69B4'
    },
    particles: {
      type: 'petals',
      color: '#FFB7C5',
      count: 30,
      speed: 2
    },
    description: '春暖花开，万物复苏',
    recommendations: ['赏花', '踏青', '登山', '古镇游']
  },
  summer: {
    name: '夏季',
    icon: '☀️',
    months: [6, 7, 8],
    colors: {
      primary: '#00CED1',
      secondary: '#1E90FF',
      accent: '#98FB98',
      bg: '#E0FFFF',
      area: '#87CEEB',
      border: '#1E90FF',
      emphasis: '#00CED1',
      text: '#1E5A7A'
    },
    gradient: {
      start: '#E0FFFF',
      mid: '#87CEEB',
      end: '#1E90FF'
    },
    particles: {
      type: 'sunshine',
      color: '#FFD700',
      count: 20,
      speed: 1.5
    },
    description: '夏日炎炎，清凉一夏',
    recommendations: ['避暑', '海滨', '漂流', '草原']
  },
  autumn: {
    name: '秋季',
    icon: '🍂',
    months: [9, 10, 11],
    colors: {
      primary: '#DAA520',
      secondary: '#CD853F',
      accent: '#F4A460',
      bg: '#FFF8DC',
      area: '#DEB887',
      border: '#CD853F',
      emphasis: '#DAA520',
      text: '#8B4513'
    },
    gradient: {
      start: '#FFF8DC',
      mid: '#DEB887',
      end: '#CD853F'
    },
    particles: {
      type: 'leaves',
      color: '#DAA520',
      count: 25,
      speed: 1.8
    },
    description: '金秋时节，层林尽染',
    recommendations: ['赏枫', '采摘', '摄影', '徒步']
  },
  winter: {
    name: '冬季',
    icon: '❄️',
    months: [12, 1, 2],
    colors: {
      primary: '#B0E0E6',
      secondary: '#4682B4',
      accent: '#E6E6FA',
      bg: '#F0F8FF',
      area: '#B0C4DE',
      border: '#4682B4',
      emphasis: '#87CEEB',
      text: '#2F4F6F'
    },
    gradient: {
      start: '#F0F8FF',
      mid: '#B0C4DE',
      end: '#4682B4'
    },
    particles: {
      type: 'snow',
      color: '#FFFFFF',
      count: 40,
      speed: 1
    },
    description: '银装素裹，冰雪奇缘',
    recommendations: ['滑雪', '温泉', '冰雪节', '冬捕']
  }
}

const SOLAR_TERMS = [
  { name: '立春', month: 2, day: 4, season: 'spring' },
  { name: '雨水', month: 2, day: 19, season: 'spring' },
  { name: '惊蛰', month: 3, day: 6, season: 'spring' },
  { name: '春分', month: 3, day: 21, season: 'spring' },
  { name: '清明', month: 4, day: 5, season: 'spring' },
  { name: '谷雨', month: 4, day: 20, season: 'spring' },
  { name: '立夏', month: 5, day: 6, season: 'summer' },
  { name: '小满', month: 5, day: 21, season: 'summer' },
  { name: '芒种', month: 6, day: 6, season: 'summer' },
  { name: '夏至', month: 6, day: 21, season: 'summer' },
  { name: '小暑', month: 7, day: 7, season: 'summer' },
  { name: '大暑', month: 7, day: 23, season: 'summer' },
  { name: '立秋', month: 8, day: 8, season: 'autumn' },
  { name: '处暑', month: 8, day: 23, season: 'autumn' },
  { name: '白露', month: 9, day: 8, season: 'autumn' },
  { name: '秋分', month: 9, day: 23, season: 'autumn' },
  { name: '寒露', month: 10, day: 8, season: 'autumn' },
  { name: '霜降', month: 10, day: 24, season: 'autumn' },
  { name: '立冬', month: 11, day: 8, season: 'winter' },
  { name: '小雪', month: 11, day: 22, season: 'winter' },
  { name: '大雪', month: 12, day: 7, season: 'winter' },
  { name: '冬至', month: 12, day: 22, season: 'winter' },
  { name: '小寒', month: 1, day: 6, season: 'winter' },
  { name: '大寒', month: 1, day: 20, season: 'winter' }
]

const SEASONAL_ATTRACTIONS = {
  spring: [
    { name: '武汉樱花', province: '湖北省', city: '武汉市', coord: [114.3052, 30.5931], highlight: '武汉大学樱花大道', peak: '3月中旬-4月初' },
    { name: '婺源油菜花', province: '江西省', city: '上饶市', coord: [117.8612, 29.2476], highlight: '江岭梯田花海', peak: '3月-4月' },
    { name: '林芝桃花', province: '西藏自治区', city: '林芝市', coord: [94.3615, 29.6491], highlight: '雅鲁藏布江大峡谷', peak: '3月下旬-4月中旬' },
    { name: '洛阳牡丹', province: '河南省', city: '洛阳市', coord: [112.4540, 34.6197], highlight: '王城公园', peak: '4月中旬' },
    { name: '无锡鼋头渚', province: '江苏省', city: '无锡市', coord: [120.2143, 31.5362], highlight: '太湖樱花', peak: '3月下旬-4月中旬' },
    { name: '杭州西湖', province: '浙江省', city: '杭州市', coord: [120.1536, 30.2875], highlight: '苏堤春晓', peak: '3月-5月' },
    { name: '扬州瘦西湖', province: '江苏省', city: '扬州市', coord: [119.4193, 32.4294], highlight: '烟花三月下扬州', peak: '3月-4月' },
    { name: '大理洱海', province: '云南省', city: '大理白族自治州', coord: [100.1833, 25.7832], highlight: '苍山洱海春色', peak: '3月-5月' }
  ],
  summer: [
    { name: '青海湖', province: '青海省', city: '海南藏族自治州', coord: [100.1907, 36.9199], highlight: '油菜花海与蓝天碧水', peak: '7月-8月' },
    { name: '呼伦贝尔草原', province: '内蒙古自治区', city: '呼伦贝尔市', coord: [119.7585, 49.2112], highlight: '草原骑马', peak: '6月-8月' },
    { name: '长白山天池', province: '吉林省', city: '延边朝鲜族自治州', coord: [128.0583, 42.0086], highlight: '避暑胜地', peak: '7月-8月' },
    { name: '北戴河', province: '河北省', city: '秦皇岛市', coord: [119.5032, 39.8259], highlight: '海滨避暑', peak: '6月-8月' },
    { name: '九寨沟', province: '四川省', city: '阿坝藏族羌族自治州', coord: [103.9180, 33.2679], highlight: '清凉水世界', peak: '7月-9月' },
    { name: '承德避暑山庄', province: '河北省', city: '承德市', coord: [117.9633, 40.9747], highlight: '皇家园林', peak: '6月-8月' },
    { name: '三亚亚龙湾', province: '海南省', city: '三亚市', coord: [109.6320, 18.2168], highlight: '热带海滨', peak: '全年' },
    { name: '庐山', province: '江西省', city: '九江市', coord: [115.9928, 29.5763], highlight: '避暑名山', peak: '6月-8月' }
  ],
  autumn: [
    { name: '喀纳斯', province: '新疆维吾尔自治区', city: '阿勒泰地区', coord: [86.9136, 48.4806], highlight: '金色童话世界', peak: '9月中旬-10月初' },
    { name: '九寨沟秋色', province: '四川省', city: '阿坝藏族羌族自治州', coord: [103.9180, 33.2679], highlight: '彩林倒影', peak: '10月中旬-11月初' },
    { name: '北京香山', province: '北京市', city: '北京市', coord: [116.1887, 39.9925], highlight: '红叶节', peak: '10月中旬-11月初' },
    { name: '额济纳胡杨林', province: '内蒙古自治区', city: '阿拉善盟', coord: [101.0688, 41.9645], highlight: '金色胡杨', peak: '10月初-中旬' },
    { name: '稻城亚丁', province: '四川省', city: '甘孜藏族自治州', coord: [100.3310, 28.5858], highlight: '秋日神山', peak: '9月-10月' },
    { name: '坝上草原', province: '河北省', city: '承德市', coord: [117.5000, 42.4000], highlight: '金秋草原', peak: '9月-10月' },
    { name: '南京栖霞山', province: '江苏省', city: '南京市', coord: [118.9614, 32.1445], highlight: '栖霞红叶', peak: '10月下旬-11月' },
    { name: '本溪关门山', province: '辽宁省', city: '本溪市', coord: [123.7849, 41.2867], highlight: '枫叶之都', peak: '9月下旬-10月' }
  ],
  winter: [
    { name: '哈尔滨冰雪大世界', province: '黑龙江省', city: '哈尔滨市', coord: [126.5348, 45.8038], highlight: '冰雕艺术', peak: '12月-次年2月' },
    { name: '长白山滑雪', province: '吉林省', city: '延边朝鲜族自治州', coord: [128.0583, 42.0086], highlight: '滑雪胜地', peak: '11月-次年3月' },
    { name: '雪乡', province: '黑龙江省', city: '牡丹江市', coord: [129.0667, 44.4000], highlight: '中国雪乡', peak: '12月-次年2月' },
    { name: '黄山冬景', province: '安徽省', city: '黄山市', coord: [118.1810, 30.1350], highlight: '雾凇云海', peak: '12月-次年2月' },
    { name: '三亚避寒', province: '海南省', city: '三亚市', coord: [109.5082, 18.2479], highlight: '热带天堂', peak: '11月-次年3月' },
    { name: '云南腾冲', province: '云南省', city: '保山市', coord: [98.4867, 25.0206], highlight: '温泉养生', peak: '11月-次年2月' },
    { name: '西藏拉萨', province: '西藏自治区', city: '拉萨市', coord: [91.1170, 29.6570], highlight: '冬日暖阳', peak: '11月-次年3月' },
    { name: '吉林雾凇岛', province: '吉林省', city: '吉林市', coord: [126.5496, 43.8378], highlight: '雾凇奇观', peak: '12月-次年2月' }
  ]
}

const MONTH_NAMES = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']

function getSeasonByMonth(month) {
  if (month >= 3 && month <= 5) return 'spring'
  if (month >= 6 && month <= 8) return 'summer'
  if (month >= 9 && month <= 11) return 'autumn'
  return 'winter'
}

function getSeasonByDate(date = new Date()) {
  const month = date.getMonth() + 1
  return getSeasonByMonth(month)
}

function getCurrentSolarTerm(date = new Date()) {
  const month = date.getMonth() + 1
  const day = date.getDate()
  
  for (let i = SOLAR_TERMS.length - 1; i >= 0; i--) {
    const term = SOLAR_TERMS[i]
    if (month > term.month || (month === term.month && day >= term.day)) {
      return term
    }
  }
  return SOLAR_TERMS[SOLAR_TERMS.length - 1]
}

function getNextSolarTerm(date = new Date()) {
  const month = date.getMonth() + 1
  const day = date.getDate()
  
  for (let i = 0; i < SOLAR_TERMS.length; i++) {
    const term = SOLAR_TERMS[i]
    if (month < term.month || (month === term.month && day < term.day)) {
      return term
    }
  }
  return SOLAR_TERMS[0]
}

function getSeasonalAttractions(season) {
  return SEASONAL_ATTRACTIONS[season] || []
}

function getSeasonConfig(season) {
  return SEASONS[season] || SEASONS.spring
}

function interpolateColor(color1, color2, factor) {
  const hex1 = color1.replace('#', '')
  const hex2 = color2.replace('#', '')
  
  const r1 = parseInt(hex1.substring(0, 2), 16)
  const g1 = parseInt(hex1.substring(2, 4), 16)
  const b1 = parseInt(hex1.substring(4, 6), 16)
  
  const r2 = parseInt(hex2.substring(0, 2), 16)
  const g2 = parseInt(hex2.substring(2, 4), 16)
  const b2 = parseInt(hex2.substring(4, 6), 16)
  
  const r = Math.round(r1 + (r2 - r1) * factor)
  const g = Math.round(g1 + (g2 - g1) * factor)
  const b = Math.round(b1 + (b2 - b1) * factor)
  
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

function getTransitionColors(fromSeason, toSeason, progress) {
  const from = SEASONS[fromSeason] || SEASONS.spring
  const to = SEASONS[toSeason] || SEASONS.spring
  
  return {
    primary: interpolateColor(from.colors.primary, to.colors.primary, progress),
    secondary: interpolateColor(from.colors.secondary, to.colors.secondary, progress),
    bg: interpolateColor(from.colors.bg, to.colors.bg, progress),
    area: interpolateColor(from.colors.area, to.colors.area, progress),
    border: interpolateColor(from.colors.border, to.colors.border, progress),
    emphasis: interpolateColor(from.colors.emphasis, to.colors.emphasis, progress),
    text: interpolateColor(from.colors.text, to.colors.text, progress)
  }
}

export default {
  SEASONS,
  SOLAR_TERMS,
  SEASONAL_ATTRACTIONS,
  MONTH_NAMES,
  getSeasonByMonth,
  getSeasonByDate,
  getCurrentSolarTerm,
  getNextSolarTerm,
  getSeasonalAttractions,
  getSeasonConfig,
  interpolateColor,
  getTransitionColors
}
