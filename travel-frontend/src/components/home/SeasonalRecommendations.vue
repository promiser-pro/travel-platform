<template>
  <section class="seasonal-section">
    <div class="section-header">
      <h2 class="section-title">
        <span class="season-icon">{{ currentSeason.icon }}</span>
        {{ currentSeason.title }}
      </h2>
      <div class="season-decoration">
        <span v-for="n in 3" :key="n" class="floating-item" :style="{ animationDelay: n * 0.5 + 's' }">
          {{ currentSeason.decoration }}
        </span>
      </div>
    </div>
    
    <div class="seasonal-grid">
      <div 
        v-for="destination in currentSeason.destinations" 
        :key="destination.id"
        class="seasonal-card"
        @click="goToDetail(destination)"
      >
        <div class="card-frame">
          <div class="corner top-left"></div>
          <div class="corner top-right"></div>
          <div class="corner bottom-left"></div>
          <div class="corner bottom-right"></div>
          
          <div class="card-image">
            <img :src="destination.image" :alt="destination.name">
            <div class="image-overlay">
              <span class="season-tag">{{ currentSeason.name }}</span>
            </div>
          </div>
          
          <div class="card-content">
            <div class="destination-icon">{{ destination.icon }}</div>
            <h3 class="destination-name">{{ destination.name }}</h3>
            <p class="destination-desc">{{ destination.description }}</p>
            <div class="destination-tags">
              <span v-for="tag in destination.tags" :key="tag" class="tag">{{ tag }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 获取当前季节
const getCurrentSeason = () => {
  const month = new Date().getMonth() + 1
  if (month >= 3 && month <= 5) return 'spring'
  if (month >= 6 && month <= 8) return 'summer'
  if (month >= 9 && month <= 11) return 'autumn'
  return 'winter'
}

const seasons = {
  spring: {
    name: '春季',
    title: '春季赏花 · 踏青好时节',
    icon: '🌸',
    decoration: '🌸',
    destinations: [
      {
        id: 1,
        name: '武汉樱花',
        icon: '🌸',
        description: '东湖樱花园，万株樱花盛开',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cherry%20blossoms%20wuhan%20east%20lake&image_size=landscape_16_9',
        tags: ['樱花', '摄影', '浪漫'],
        slug: 'wuhan-cherry'
      },
      {
        id: 2,
        name: '日本京都',
        icon: '⛩️',
        description: '古寺樱花，禅意盎然',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=kyoto%20temple%20cherry%20blossoms&image_size=landscape_16_9',
        tags: ['古寺', '文化', '樱花'],
        slug: 'kyoto-spring'
      },
      {
        id: 3,
        name: '婺源油菜花',
        icon: '🌼',
        description: '金黄花海，徽派建筑',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=wuyuan%20rapeseed%20flowers%20village&image_size=landscape_16_9',
        tags: ['油菜花', '古村', '田园'],
        slug: 'wuyuan-flowers'
      },
      {
        id: 4,
        name: '林芝桃花',
        icon: '🌺',
        description: '雪山桃花，高原春色',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=linzhi%20peach%20blossoms%20snow%20mountain&image_size=landscape_16_9',
        tags: ['桃花', '雪山', '高原'],
        slug: 'linzhi-peach'
      }
    ]
  },
  summer: {
    name: '夏季',
    title: '夏日避暑 · 清凉一夏',
    icon: '☀️',
    decoration: '☀️',
    destinations: [
      {
        id: 1,
        name: '庐山避暑',
        icon: '🏔️',
        description: '云雾缭绕，清凉世界',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=lushan%20mountain%20summer%20resort&image_size=landscape_16_9',
        tags: ['避暑', '云海', '瀑布'],
        slug: 'lushan-summer'
      },
      {
        id: 2,
        name: '长白山天池',
        icon: '🏔️',
        description: '高山湖泊，原始森林',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=changbai%20mountain%20heaven%20lake&image_size=landscape_16_9',
        tags: ['天池', '森林', '避暑'],
        slug: 'changbai-lake'
      },
      {
        id: 3,
        name: '青岛海滨',
        icon: '🏖️',
        description: '碧海蓝天，啤酒之城',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=qingdao%20beach%20summer%20coast&image_size=landscape_16_9',
        tags: ['海滨', '啤酒', '度假'],
        slug: 'qingdao-beach'
      },
      {
        id: 4,
        name: '呼伦贝尔',
        icon: '🌿',
        description: '草原风光，骑马驰骋',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hulunbuir%20grassland%20summer&image_size=landscape_16_9',
        tags: ['草原', '骑马', '星空'],
        slug: 'hulunbuir-grassland'
      }
    ]
  },
  autumn: {
    name: '秋季',
    title: '金秋时节 · 层林尽染',
    icon: '🍁',
    decoration: '🍂',
    destinations: [
      {
        id: 1,
        name: '九寨沟',
        icon: '🏞️',
        description: '彩林倒影，童话世界',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=jiuzhaigou%20autumn%20colorful%20forest&image_size=landscape_16_9',
        tags: ['彩林', '湖泊', '摄影'],
        slug: 'jiuzhaigou-autumn'
      },
      {
        id: 2,
        name: '北京香山',
        icon: '🍁',
        description: '红叶满山，秋意浓浓',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=xiangshan%20beijing%20red%20leaves&image_size=landscape_16_9',
        tags: ['红叶', '登山', '秋景'],
        slug: 'xiangshan-autumn'
      },
      {
        id: 3,
        name: '喀纳斯',
        icon: '🌲',
        description: '金色白桦，神秘湖泊',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=kanas%20lake%20autumn%20golden%20trees&image_size=landscape_16_9',
        tags: ['白桦', '湖泊', '秘境'],
        slug: 'kanas-autumn'
      },
      {
        id: 4,
        name: '婺源石城',
        icon: '🍂',
        description: '晨雾炊烟，晒秋人家',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=wuyuan%20shicheng%20autumn%20village&image_size=landscape_16_9',
        tags: ['晒秋', '古村', '晨雾'],
        slug: 'wuyuan-shicheng'
      }
    ]
  },
  winter: {
    name: '冬季',
    title: '冰雪世界 · 冬日奇缘',
    icon: '❄️',
    decoration: '❄️',
    destinations: [
      {
        id: 1,
        name: '哈尔滨冰雪',
        icon: '🏰',
        description: '冰雪大世界，童话王国',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=harbin%20ice%20festival%20castle&image_size=landscape_16_9',
        tags: ['冰雪', '灯光', '童话'],
        slug: 'harbin-ice'
      },
      {
        id: 2,
        name: '长白山滑雪',
        icon: '⛷️',
        description: '粉雪天堂，温泉滑雪',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=changbai%20mountain%20skiing%20winter&image_size=landscape_16_9',
        tags: ['滑雪', '温泉', '粉雪'],
        slug: 'changbai-ski'
      },
      {
        id: 3,
        name: '雪乡',
        icon: '🏠',
        description: '雪蘑菇屋，童话村庄',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=xuexiang%20snow%20village%20winter&image_size=landscape_16_9',
        tags: ['雪景', '民俗', '摄影'],
        slug: 'xuexiang-village'
      },
      {
        id: 4,
        name: '北海道',
        icon: '🌨️',
        description: '粉雪胜地，温泉美食',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hokkaido%20winter%20snow%20onsen&image_size=landscape_16_9',
        tags: ['滑雪', '温泉', '美食'],
        slug: 'hokkaido-winter'
      }
    ]
  }
}

const currentSeason = computed(() => seasons[getCurrentSeason()])

const goToDetail = (destination) => {
  router.push(`/attraction/${destination.slug}`)
}
</script>

<style scoped>
.seasonal-section {
  margin-bottom: 80px;
  padding: 0 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
}

.section-title {
  font-size: 2rem;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
}

.season-icon {
  font-size: 2.5rem;
}

.season-decoration {
  display: flex;
  gap: 8px;
}

.floating-item {
  font-size: 1.5rem;
  animation: float 3s ease-in-out infinite;
  opacity: 0.6;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-10px) rotate(5deg);
  }
}

.seasonal-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}

.seasonal-card {
  cursor: pointer;
  transition: transform 0.3s ease;
}

.seasonal-card:hover {
  transform: translateY(-8px);
}

.card-frame {
  position: relative;
  border: 1.5px solid #e67e22;
  background: transparent;
  overflow: hidden;
}

/* 四角装饰线 */
.corner {
  position: absolute;
  width: 16px;
  height: 16px;
  border-color: #e67e22;
  border-style: solid;
  border-width: 0;
  z-index: 2;
}

.top-left {
  top: 0;
  left: 0;
  border-top-width: 2px;
  border-left-width: 2px;
}

.top-right {
  top: 0;
  right: 0;
  border-top-width: 2px;
  border-right-width: 2px;
}

.bottom-left {
  bottom: 0;
  left: 0;
  border-bottom-width: 2px;
  border-left-width: 2px;
}

.bottom-right {
  bottom: 0;
  right: 0;
  border-bottom-width: 2px;
  border-right-width: 2px;
}

.card-image {
  position: relative;
  height: 180px;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.seasonal-card:hover .card-image img {
  transform: scale(1.05);
}

.image-overlay {
  position: absolute;
  top: 12px;
  left: 12px;
}

.season-tag {
  display: inline-block;
  padding: 4px 12px;
  background: rgba(230, 126, 34, 0.9);
  color: white;
  font-size: 12px;
  font-weight: 500;
  border-radius: 20px;
}

.card-content {
  padding: 20px;
  background: transparent;
}

.destination-icon {
  font-size: 2rem;
  margin-bottom: 8px;
}

.destination-name {
  font-size: 1.25rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.destination-desc {
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
  line-height: 1.5;
}

.destination-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  display: inline-block;
  padding: 4px 10px;
  border: 1px solid #e67e22;
  color: #e67e22;
  font-size: 12px;
  border-radius: 12px;
  background: transparent;
  transition: all 0.2s;
}

.tag:hover {
  background: rgba(230, 126, 34, 0.1);
}

/* 悬停时斜线纹理 */
.seasonal-card:hover .card-frame {
  background-image: repeating-linear-gradient(
    45deg,
    rgba(230, 126, 34, 0.03) 0px,
    rgba(230, 126, 34, 0.03) 2px,
    transparent 2px,
    transparent 6px
  );
}

/* 响应式 */
@media (max-width: 768px) {
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .section-title {
    font-size: 1.5rem;
  }
  
  .seasonal-grid {
    grid-template-columns: 1fr;
  }
}
</style>