<template>
  <div class="footprint-view">
    <!-- 旅行足迹卡片 -->
    <div class="line-card">
      <div class="corner-decoration top-left"></div>
      <div class="corner-decoration top-right"></div>
      <div class="corner-decoration bottom-left"></div>
      <div class="corner-decoration bottom-right"></div>
      
      <h2 class="section-title">
        <span class="title-line"></span>
        旅行足迹
        <span class="title-line"></span>
      </h2>
      
      <div class="footprint-content">
        <!-- 足迹统计 -->
        <div class="footprint-stats">
          <div class="stat-item">
            <div class="stat-icon">🌍</div>
            <div class="stat-info">
              <div class="stat-number">{{ stats.countries }}</div>
              <div class="stat-label">国家</div>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon">🏙️</div>
            <div class="stat-info">
              <div class="stat-number">{{ stats.cities }}</div>
              <div class="stat-label">城市</div>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon">📍</div>
            <div class="stat-info">
              <div class="stat-number">{{ stats.places }}</div>
              <div class="stat-label">景点</div>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon">📅</div>
            <div class="stat-info">
              <div class="stat-number">{{ stats.days }}</div>
              <div class="stat-label">天数</div>
            </div>
          </div>
        </div>
        
        <!-- 足迹时间线 -->
        <div class="footprint-timeline" v-if="footprints.length > 0">
          <div v-for="(footprint, index) in footprints" :key="footprint.id" class="timeline-item">
            <div class="timeline-date">{{ footprint.date }}</div>
            <div class="timeline-content">
              <div class="timeline-card">
                <div class="card-header">
                  <h3 class="card-title">{{ footprint.location }}</h3>
                  <span class="card-tag">{{ footprint.type }}</span>
                </div>
                <div class="card-body">
                  <div class="card-image" v-if="footprint.image">
                    <img :src="footprint.image" :alt="footprint.location" />
                  </div>
                  <p class="card-description">{{ footprint.description }}</p>
                  <div class="card-meta">
                    <span class="meta-item">{{ footprint.duration }}</span>
                    <span class="meta-item">{{ footprint.weather }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div class="empty-state" v-else>
          <div class="empty-icon">👣</div>
          <h3>还没有旅行足迹</h3>
          <p>开始你的旅行，记录美好的回忆吧！</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

// 状态
const stats = ref({
  countries: 5,
  cities: 12,
  places: 36,
  days: 45
})

const footprints = ref([])

// 加载旅行足迹
const loadFootprints = async () => {
  try {
    // 模拟加载数据
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 模拟数据
    footprints.value = [
      {
        id: 1,
        date: '2024-03-15',
        location: '东京，日本',
        type: '城市',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tokyo%20city%20travel&image_size=landscape_4_3',
        description: '东京是一座融合了传统与现代的城市，有繁华的商业区，也有宁静的寺庙和花园。',
        duration: '5天',
        weather: '晴朗'
      },
      {
        id: 2,
        date: '2024-02-20',
        location: '巴黎，法国',
        type: '城市',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=paris%20city%20travel&image_size=landscape_4_3',
        description: '巴黎是浪漫之都，埃菲尔铁塔、卢浮宫、塞纳河都是必去的景点。',
        duration: '4天',
        weather: '多云'
      },
      {
        id: 3,
        date: '2024-01-10',
        location: '纽约，美国',
        type: '城市',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=new%20york%20city%20travel&image_size=landscape_4_3',
        description: '纽约是一座充满活力的城市，时代广场、自由女神像、中央公园都是必去的地方。',
        duration: '6天',
        weather: '寒冷'
      },
      {
        id: 4,
        date: '2023-12-25',
        location: '巴厘岛，印度尼西亚',
        type: '海岛',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=bali%20island%20travel&image_size=landscape_4_3',
        description: '巴厘岛是一个美丽的海岛，有美丽的海滩、神秘的寺庙和热情的当地居民。',
        duration: '7天',
        weather: '炎热'
      }
    ]
  } catch (error) {
    console.error('加载旅行足迹失败:', error)
  }
}

// 初始化
onMounted(() => {
  loadFootprints()
})
</script>

<style scoped>
/* 基础变量 */
:root {
  --line-primary: #e67e22;
  --line-hover: #d35400;
  --line-light: #f39c12;
  --text-dark: #333;
  --text-mid: #666;
  --text-light: #999;
  --bg-body: #fef7e8;
}

.footprint-view {
  color: var(--text-dark);
}

/* 线条卡片 - 三重边框 */
.line-card {
  position: relative;
  background: transparent;
  border: 1.5px solid var(--line-primary);
  border-radius: 16px;
  padding: 32px;
  margin-bottom: 32px;
}

.line-card::before {
  content: '';
  position: absolute;
  top: 6px;
  left: 6px;
  right: 6px;
  bottom: 6px;
  border: 1px dashed var(--line-light);
  border-radius: 12px;
  pointer-events: none;
}

.line-card::after {
  content: '';
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  bottom: 10px;
  border: 1px dotted var(--line-primary);
  border-radius: 10px;
  pointer-events: none;
}

/* 四角装饰 */
.corner-decoration {
  position: absolute;
  width: 20px;
  height: 20px;
  border-color: var(--line-primary);
  border-style: solid;
  border-width: 0;
  z-index: 1;
}

.corner-decoration.top-left {
  top: -1px;
  left: -1px;
  border-top-width: 2px;
  border-left-width: 2px;
  border-radius: 16px 0 0 0;
}

.corner-decoration.top-right {
  top: -1px;
  right: -1px;
  border-top-width: 2px;
  border-right-width: 2px;
  border-radius: 0 16px 0 0;
}

.corner-decoration.bottom-left {
  bottom: -1px;
  left: -1px;
  border-bottom-width: 2px;
  border-left-width: 2px;
  border-radius: 0 0 0 16px;
}

.corner-decoration.bottom-right {
  bottom: -1px;
  right: -1px;
  border-bottom-width: 2px;
  border-right-width: 2px;
  border-radius: 0 0 16px 0;
}

/* 标题 */
.section-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  font-size: 24px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 32px;
}

.title-line {
  flex: 1;
  height: 1px;
  background: repeating-linear-gradient(90deg, var(--line-primary), var(--line-primary) 8px, transparent 8px, transparent 16px);
  max-width: 100px;
}

/* 足迹内容 */
.footprint-content {
  max-width: 1000px;
  margin: 0 auto;
}

/* 足迹统计 */
.footprint-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: transparent;
  border: 1px solid var(--line-primary);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.stat-item:hover {
  border-color: var(--line-hover);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(230, 126, 34, 0.1);
}

.stat-icon {
  font-size: 32px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(230, 126, 34, 0.1);
  border-radius: 12px;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-number {
  font-size: 24px;
  font-weight: 600;
  color: var(--line-primary);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: var(--text-mid);
}

/* 足迹时间线 */
.footprint-timeline {
  position: relative;
  padding-left: 40px;
}

.footprint-timeline::before {
  content: '';
  position: absolute;
  left: 15px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: repeating-linear-gradient(180deg, var(--line-primary), var(--line-primary) 10px, transparent 10px, transparent 20px);
}

.timeline-item {
  position: relative;
  margin-bottom: 40px;
}

.timeline-item::before {
  content: '';
  position: absolute;
  left: -40px;
  top: 8px;
  width: 12px;
  height: 12px;
  background: var(--line-primary);
  border-radius: 50%;
  border: 3px solid var(--bg-body);
  box-shadow: 0 0 0 2px var(--line-primary);
}

.timeline-date {
  font-size: 14px;
  font-weight: 600;
  color: var(--line-primary);
  margin-bottom: 12px;
}

.timeline-content {
  background: transparent;
  border: 1px solid var(--line-primary);
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.timeline-content:hover {
  border-color: var(--line-hover);
  transform: translateX(10px);
  box-shadow: 0 4px 12px rgba(230, 126, 34, 0.1);
}

.timeline-card {
  padding: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-dark);
  margin: 0;
}

.card-tag {
  font-size: 12px;
  padding: 4px 12px;
  background: rgba(230, 126, 34, 0.1);
  border: 1px solid var(--line-primary);
  border-radius: 12px;
  color: var(--line-primary);
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card-image {
  width: 100%;
  height: 200px;
  overflow: hidden;
  border-radius: 8px;
  border: 1px solid var(--line-primary);
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.timeline-content:hover .card-image img {
  transform: scale(1.05);
}

.card-description {
  font-size: 14px;
  color: var(--text-mid);
  line-height: 1.6;
  margin: 0;
}

.card-meta {
  display: flex;
  gap: 24px;
  font-size: 12px;
  color: var(--text-light);
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 64px 24px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 24px;
}

.empty-state h3 {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-dark);
  margin-bottom: 12px;
}

.empty-state p {
  font-size: 14px;
  color: var(--text-mid);
  margin-bottom: 32px;
}

/* 响应式 */
@media (max-width: 768px) {
  .line-card {
    padding: 20px;
  }
  
  .footprint-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .footprint-timeline {
    padding-left: 30px;
  }
  
  .timeline-item::before {
    left: -30px;
  }
  
  .card-image {
    height: 150px;
  }
}

@media (max-width: 480px) {
  .footprint-stats {
    grid-template-columns: 1fr;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>