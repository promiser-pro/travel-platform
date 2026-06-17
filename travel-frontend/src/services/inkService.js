const INK_THEME = {
  name: '水墨中国',
  colors: {
    bg: '#f5f0e6',
    paper: '#f8f4eb',
    ink: '#1a1a1a',
    lightInk: '#4a4a4a',
    faintInk: '#8a8a8a',
    accent: '#8b4513',
    gold: '#d4a574',
    red: '#c41e3a',
    blue: '#2e5a88',
    green: '#2d5a3d'
  },
  brush: {
    sizes: [2, 4, 6, 8, 12],
    opacity: [0.3, 0.5, 0.7, 0.9, 1]
  }
}

const HISTORICAL_PERIODS = [
  {
    id: 'pre_qin',
    name: '先秦时期',
    era: '公元前21世纪-公元前221年',
    icon: '🏛️',
    description: '华夏文明的起源与奠基',
    highlights: ['夏商周遗址', '春秋战国', '诸子百家'],
    style: {
      primary: '#8b7355',
      secondary: '#a08060',
      accent: '#c4a87c'
    }
  },
  {
    id: 'qin_han',
    name: '秦汉时期',
    era: '公元前221年-公元220年',
    icon: '⚔️',
    description: '大一统帝国的建立与巩固',
    highlights: ['秦始皇统一', '丝绸之路', '汉武帝'],
    style: {
      primary: '#8b4513',
      secondary: '#a0522d',
      accent: '#cd853f'
    }
  },
  {
    id: 'three_kingdoms',
    name: '三国两晋南北朝',
    era: '公元220年-公元589年',
    icon: '🎭',
    description: '英雄辈出的乱世风云',
    highlights: ['三国鼎立', '魏晋风骨', '南北融合'],
    style: {
      primary: '#6b4423',
      secondary: '#8b5a2b',
      accent: '#a67b5b'
    }
  },
  {
    id: 'sui_tang',
    name: '隋唐时期',
    era: '公元581年-公元907年',
    icon: '🌸',
    description: '盛世华章，万国来朝',
    highlights: ['大运河', '贞观之治', '开元盛世', '唐诗'],
    style: {
      primary: '#c41e3a',
      secondary: '#d4374a',
      accent: '#e8505a'
    }
  },
  {
    id: 'song_yuan',
    name: '宋元时期',
    era: '公元960年-公元1368年',
    icon: '📜',
    description: '文化繁荣与民族融合',
    highlights: ['宋词', '四大发明', '元曲', '马可波罗'],
    style: {
      primary: '#2e5a88',
      secondary: '#3d6b9a',
      accent: '#4c7bac'
    }
  },
  {
    id: 'ming_qing',
    name: '明清时期',
    era: '公元1368年-公元1912年',
    icon: '🏯',
    description: '帝国的辉煌与落幕',
    highlights: ['郑和下西洋', '故宫', '康乾盛世', '四大名著'],
    style: {
      primary: '#d4a574',
      secondary: '#e0b68a',
      accent: '#ecc7a0'
    }
  },
  {
    id: 'modern',
    name: '近现代',
    era: '公元1840年-至今',
    icon: '🚀',
    description: '百年沧桑，民族复兴',
    highlights: ['辛亥革命', '抗日战争', '新中国成立', '改革开放'],
    style: {
      primary: '#2d5a3d',
      secondary: '#3d6b4d',
      accent: '#4d7c5d'
    }
  }
]

const HISTORICAL_SITES = [
  {
    id: 1,
    name: '长城',
    currentName: '万里长城',
    province: '北京市',
    city: '北京市',
    coord: [116.5704, 40.4319],
    periods: ['qin_han', 'ming_qing'],
    history: {
      'qin_han': {
        name: '秦长城',
        description: '秦始皇统一六国后，连接各国长城，形成万里长城雏形',
        facts: ['长度约5000公里', '主要用于防御匈奴', '蒙恬主持修建']
      },
      'ming_qing': {
        name: '明长城',
        description: '明朝重修长城，形成今日所见之雄伟规模',
        facts: ['现存长城多为明代所建', '总长度超过6000公里', '戚继光曾主持修缮']
      }
    }
  },
  {
    id: 2,
    name: '故宫',
    currentName: '故宫博物院',
    province: '北京市',
    city: '北京市',
    coord: [116.3975, 39.9181],
    periods: ['ming_qing'],
    history: {
      'ming_qing': {
        name: '紫禁城',
        description: '明清两代皇宫，世界上现存规模最大的宫殿建筑群',
        facts: ['始建于明永乐年间', '共有9999间半房屋', '24位皇帝在此居住']
      }
    }
  },
  {
    id: 3,
    name: '兵马俑',
    currentName: '秦始皇兵马俑',
    province: '陕西省',
    city: '西安市',
    coord: [109.2784, 34.3847],
    periods: ['qin_han'],
    history: {
      'qin_han': {
        name: '秦始皇陵',
        description: '秦始皇的陵墓，被誉为"世界第八大奇迹"',
        facts: ['建于公元前246年', '占地约56平方公里', '陶俑超过8000件']
      }
    }
  },
  {
    id: 4,
    name: '西湖',
    currentName: '杭州西湖',
    province: '浙江省',
    city: '杭州市',
    coord: [120.1536, 30.2875],
    periods: ['sui_tang', 'song_yuan', 'ming_qing'],
    history: {
      'sui_tang': {
        name: '钱塘湖',
        description: '唐代诗人白居易任杭州刺史时疏浚西湖',
        facts: ['白居易修筑白堤', '苏轼称其为"西子湖"', '唐代已是游览胜地']
      },
      'song_yuan': {
        name: '西湖',
        description: '苏轼任杭州知州时大规模疏浚，奠定今日格局',
        facts: ['苏轼修筑苏堤', '西湖十景形成', '南宋时为皇家园林']
      }
    }
  },
  {
    id: 5,
    name: '敦煌莫高窟',
    currentName: '敦煌莫高窟',
    province: '甘肃省',
    city: '敦煌市',
    coord: [94.8091, 40.0358],
    periods: ['three_kingdoms', 'sui_tang', 'song_yuan'],
    history: {
      'sui_tang': {
        name: '千佛洞',
        description: '唐代是莫高窟艺术发展的鼎盛时期',
        facts: ['现存洞窟492个', '壁画4.5万平方米', '丝绸之路上的艺术宝库']
      }
    }
  },
  {
    id: 6,
    name: '丽江古城',
    currentName: '丽江古城',
    province: '云南省',
    city: '丽江市',
    coord: [100.2255, 26.8721],
    periods: ['ming_qing'],
    history: {
      'ming_qing': {
        name: '大研古镇',
        description: '纳西族聚居地，茶马古道重镇',
        facts: ['始建于宋末元初', '木氏土司统治中心', '世界文化遗产']
      }
    }
  },
  {
    id: 7,
    name: '苏州园林',
    currentName: '苏州古典园林',
    province: '江苏省',
    city: '苏州市',
    coord: [120.6199, 31.2990],
    periods: ['song_yuan', 'ming_qing'],
    history: {
      'ming_qing': {
        name: '姑苏园林',
        description: '明清时期江南园林艺术的巅峰之作',
        facts: ['拙政园建于明代', '留园为清代名园', '被誉为"人间天堂"']
      }
    }
  },
  {
    id: 8,
    name: '泰山',
    currentName: '泰山风景区',
    province: '山东省',
    city: '泰安市',
    coord: [117.1291, 36.1944],
    periods: ['pre_qin', 'qin_han', 'ming_qing'],
    history: {
      'pre_qin': {
        name: '岱宗',
        description: '五岳之首，古代帝王封禅之地',
        facts: ['孔子登泰山而小天下', '秦始皇曾封禅泰山', '被誉为"天下第一山"']
      },
      'qin_han': {
        name: '东岳',
        description: '汉武帝曾七次登泰山封禅',
        facts: ['汉武帝立无字碑', '封禅大典在此举行', '道教名山']
      }
    }
  }
]

const INK_POEMS = [
  { text: '会当凌绝顶，一览众山小', author: '杜甫', period: 'sui_tang' },
  { text: '欲把西湖比西子，淡妆浓抹总相宜', author: '苏轼', period: 'song_yuan' },
  { text: '不到长城非好汉', author: '毛泽东', period: 'modern' },
  { text: '明月几时有，把酒问青天', author: '苏轼', period: 'song_yuan' },
  { text: '大漠孤烟直，长河落日圆', author: '王维', period: 'sui_tang' },
  { text: '春风又绿江南岸，明月何时照我还', author: '王安石', period: 'song_yuan' },
  { text: '人生自古谁无死，留取丹心照汗青', author: '文天祥', period: 'song_yuan' },
  { text: '秦时明月汉时关，万里长征人未还', author: '王昌龄', period: 'sui_tang' }
]

function getPeriodById(periodId) {
  return HISTORICAL_PERIODS.find(p => p.id === periodId)
}

function getSitesByPeriod(periodId) {
  return HISTORICAL_SITES.filter(site => site.periods.includes(periodId))
}

function getSiteHistory(siteId, periodId) {
  const site = HISTORICAL_SITES.find(s => s.id === siteId)
  if (site && site.history[periodId]) {
    return {
      ...site.history[periodId],
      currentName: site.currentName,
      coord: site.coord
    }
  }
  return null
}

function getRandomPoem(periodId = null) {
  let poems = INK_POEMS
  if (periodId) {
    poems = INK_POEMS.filter(p => p.period === periodId)
  }
  if (poems.length === 0) poems = INK_POEMS
  return poems[Math.floor(Math.random() * poems.length)]
}

function generateInkEffect(type = 'splash') {
  const effects = {
    splash: {
      count: 5 + Math.floor(Math.random() * 10),
      size: { min: 2, max: 20 },
      opacity: { min: 0.1, max: 0.5 }
    },
    brush: {
      count: 3 + Math.floor(Math.random() * 5),
      size: { min: 5, max: 30 },
      opacity: { min: 0.3, max: 0.8 }
    },
    drip: {
      count: 10 + Math.floor(Math.random() * 20),
      size: { min: 1, max: 5 },
      opacity: { min: 0.1, max: 0.3 }
    }
  }
  return effects[type] || effects.splash
}

export default {
  INK_THEME,
  HISTORICAL_PERIODS,
  HISTORICAL_SITES,
  INK_POEMS,
  getPeriodById,
  getSitesByPeriod,
  getSiteHistory,
  getRandomPoem,
  generateInkEffect
}
