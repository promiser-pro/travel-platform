<template>
  <section class="stories-section">
    <div class="section-header">
      <h2 class="section-title">
        <span class="story-icon">📖</span>
        旅行故事
      </h2>
      <p class="section-subtitle">探索世界各地的精彩游记</p>
    </div>

    <div class="stories-grid">
      <div 
        v-for="story in stories" 
        :key="story.id"
        class="story-card"
        @click="goToDetail(story)"
      >
        <div class="card-frame">
          <div class="corner top-left"></div>
          <div class="corner top-right"></div>
          <div class="corner bottom-left"></div>
          <div class="corner bottom-right"></div>

          <div class="story-image">
            <div class="image-border">
              <img :src="story.cover" :alt="story.title">
              <div class="image-overlay" v-if="story.type === 'video'">
                <div class="play-button">▶</div>
              </div>
            </div>
          </div>

          <div class="story-content">
            <div class="story-meta">
              <span class="story-type" :class="story.type">
                {{ story.type === 'video' ? '视频' : '图文' }}
              </span>
              <span class="story-date">{{ story.date }}</span>
            </div>
            <h3 class="story-title">{{ story.title }}</h3>
            <p class="story-desc">{{ story.description }}</p>
            <div class="story-author">
              <div class="author-avatar">
                <img :src="story.author.avatar" :alt="story.author.name" v-if="story.author.avatar">
                <div class="avatar-placeholder" v-else>{{ story.author.name.charAt(0) }}</div>
              </div>
              <span class="author-name">{{ story.author.name }}</span>
            </div>
            <div class="story-stats">
              <span class="stat"><i class="icon">👁️</i> {{ story.views }} 浏览</span>
              <span class="stat"><i class="icon">❤️</i> {{ story.likes }} 喜欢</span>
              <span class="stat"><i class="icon">💬</i> {{ story.comments }} 评论</span>
            </div>
            <button class="read-button">
              阅读故事
              <span class="arrow">→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const stories = [
  {
    id: 1,
    title: '云南大理 - 风花雪月的浪漫之旅',
    description: '从苍山到洱海，从古城到双廊，大理的每一处都充满了诗意。在这里，时间仿佛慢了下来，让我感受到了真正的宁静与美好。',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=dali%20yunnan%20erhai%20lake%20travel%20story&image_size=landscape_16_9',
    date: '2024-01-10',
    type: '图文',
    author: {
      name: '旅行摄影师阿杰',
      avatar: ''
    },
    views: 1258,
    likes: 89,
    comments: 23,
    slug: 'dali-travel-story'
  },
  {
    id: 2,
    title: '日本关西七日游 - 大阪、京都、奈良',
    description: '一场关于樱花、古寺和美食的旅程。从现代的大阪城到古老的京都神社，每一站都让我流连忘返。',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=japan%20kyoto%20temple%20travel%20video%20cover&image_size=landscape_16_9',
    date: '2024-01-05',
    type: '视频',
    author: {
      name: '环球旅行家小李',
      avatar: ''
    },
    views: 2345,
    likes: 156,
    comments: 42,
    slug: 'japan-kansai-travel'
  },
  {
    id: 3,
    title: '新疆喀纳斯 - 人间仙境的秋天童话',
    description: '金秋时节的喀纳斯，层林尽染，湖水湛蓝。在这里，我仿佛置身于童话世界，每一张照片都是绝美的风景画。',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=xinjiang%20kanas%20autumn%20travel%20story&image_size=landscape_16_9',
    date: '2023-10-25',
    type: '图文',
    author: {
      name: '自然探索者小张',
      avatar: ''
    },
    views: 1890,
    likes: 123,
    comments: 31,
    slug: 'xinjiang-kanas-autumn'
  }
]

const goToDetail = (story) => {
  router.push(`/post/${story.slug}`)
}
</script>

<style scoped>
.stories-section {
  margin-bottom: 80px;
  padding: 0 20px;
}

.section-header {
  text-align: center;
  margin-bottom: 40px;
}

.section-title {
  font-size: 2rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.story-icon {
  font-size: 2rem;
}

.section-subtitle {
  font-size: 1rem;
  color: #666;
  margin: 0;
}

.stories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 24px;
}

.story-card {
  cursor: pointer;
  transition: transform 0.3s ease;
}

.story-card:hover {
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

.story-image {
  position: relative;
  padding: 16px;
}

.image-border {
  position: relative;
  border: 2px solid #e67e22;
  border-radius: 4px;
  overflow: hidden;
}

.image-border::before {
  content: '';
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border: 1px dashed #e67e22;
  border-radius: 2px;
  pointer-events: none;
}

.story-image img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.story-card:hover .story-image img {
  transform: scale(1.05);
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

.play-button {
  width: 60px;
  height: 60px;
  border: 3px solid white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  padding-left: 8px;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.8;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.story-content {
  padding: 20px;
}

.story-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.story-type {
  display: inline-block;
  padding: 4px 12px;
  border: 1px solid #e67e22;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.story-type.video {
  color: #e67e22;
  background: rgba(230, 126, 34, 0.1);
}

.story-type.图文 {
  color: #e67e22;
  background: transparent;
}

.story-date {
  font-size: 12px;
  color: #666;
}

.story-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
  line-height: 1.4;
}

.story-desc {
  font-size: 14px;
  color: #666;
  margin: 0 0 16px 0;
  line-height: 1.5;
}

.story-author {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.author-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid #e67e22;
}

.author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: #e67e22;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
}

.author-name {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.story-stats {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #666;
}

.stat .icon {
  font-size: 14px;
}

.read-button {
  width: 100%;
  padding: 10px;
  border: 1.5px solid #e67e22;
  background: transparent;
  color: #e67e22;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s;
}

.read-button:hover {
  background: rgba(230, 126, 34, 0.1);
  border-color: #d35400;
  color: #d35400;
  transform: translateY(-2px);
}

.arrow {
  font-size: 12px;
  transition: transform 0.2s;
}

.read-button:hover .arrow {
  transform: translateX(4px);
}

/* 悬停时斜线纹理 */
.story-card:hover .card-frame {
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
  .section-title {
    font-size: 1.5rem;
  }
  
  .stories-grid {
    grid-template-columns: 1fr;
  }
  
  .story-image img {
    height: 180px;
  }
}
</style>