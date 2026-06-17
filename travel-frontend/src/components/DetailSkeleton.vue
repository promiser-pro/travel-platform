<template>
  <div class="detail-skeleton">
    <!-- 英雄区骨架 -->
    <div class="hero-skeleton">
      <div class="hero-image-skeleton skeleton-bg"></div>
      <div class="hero-content-skeleton">
        <div class="hero-title-skeleton skeleton-bg"></div>
        <div class="hero-meta-skeleton">
          <div class="meta-item-skeleton skeleton-bg"></div>
          <div class="meta-item-skeleton skeleton-bg"></div>
        </div>
      </div>
    </div>
    
    <!-- 内容区骨架 -->
    <div class="content-skeleton">
      <div class="main-content-skeleton">
        <!-- 描述卡片 -->
        <div class="card-skeleton">
          <div class="card-title-skeleton skeleton-bg"></div>
          <div class="card-text-skeleton skeleton-bg"></div>
          <div class="card-text-skeleton skeleton-bg short"></div>
          <div class="card-text-skeleton skeleton-bg"></div>
        </div>
        
        <!-- 信息卡片 -->
        <div class="card-skeleton">
          <div class="card-title-skeleton skeleton-bg"></div>
          <div class="info-grid-skeleton">
            <div class="info-item-skeleton skeleton-bg"></div>
            <div class="info-item-skeleton skeleton-bg"></div>
            <div class="info-item-skeleton skeleton-bg"></div>
            <div class="info-item-skeleton skeleton-bg"></div>
          </div>
        </div>
        
        <!-- 推荐卡片 -->
        <div class="card-skeleton">
          <div class="card-title-skeleton skeleton-bg"></div>
          <div class="recommend-list-skeleton">
            <div class="recommend-item-skeleton">
              <div class="recommend-image-skeleton skeleton-bg"></div>
              <div class="recommend-info-skeleton">
                <div class="recommend-title-skeleton skeleton-bg"></div>
                <div class="recommend-desc-skeleton skeleton-bg"></div>
              </div>
            </div>
            <div class="recommend-item-skeleton">
              <div class="recommend-image-skeleton skeleton-bg"></div>
              <div class="recommend-info-skeleton">
                <div class="recommend-title-skeleton skeleton-bg"></div>
                <div class="recommend-desc-skeleton skeleton-bg"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 侧边栏骨架 -->
      <div class="sidebar-skeleton">
        <div class="booking-card-skeleton">
          <div class="booking-title-skeleton skeleton-bg"></div>
          <div class="booking-price-skeleton skeleton-bg"></div>
          <div class="booking-button-skeleton skeleton-bg"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// 详情页骨架屏组件
</script>

<style scoped>
.detail-skeleton {
  width: 100%;
  animation: skeleton-pulse 1.5s ease-in-out infinite;
}

@keyframes skeleton-pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.skeleton-bg {
  background: linear-gradient(90deg, 
    rgba(255, 165, 0, 0.1) 0%, 
    rgba(255, 165, 0, 0.2) 50%, 
    rgba(255, 165, 0, 0.1) 100%
  );
  background-size: 200% 100%;
  animation: skeleton-shimmer 2s ease-in-out infinite;
  border-radius: 8px;
}

@keyframes skeleton-shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

/* 英雄区骨架 */
.hero-skeleton {
  position: relative;
  height: 400px;
  margin-bottom: 40px;
}

.hero-image-skeleton {
  width: 100%;
  height: 100%;
  border-radius: 20px;
}

.hero-content-skeleton {
  position: absolute;
  bottom: 40px;
  left: 40px;
  right: 40px;
}

.hero-title-skeleton {
  height: 40px;
  width: 60%;
  margin-bottom: 16px;
  border-radius: 8px;
}

.hero-meta-skeleton {
  display: flex;
  gap: 20px;
}

.meta-item-skeleton {
  height: 20px;
  width: 120px;
  border-radius: 4px;
}

/* 内容区骨架 */
.content-skeleton {
  display: flex;
  gap: 30px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.main-content-skeleton {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.sidebar-skeleton {
  width: 320px;
  flex-shrink: 0;
}

/* 卡片骨架 */
.card-skeleton {
  background: rgba(20, 15, 10, 0.7);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 165, 0, 0.2);
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.card-title-skeleton {
  height: 28px;
  width: 40%;
  margin-bottom: 20px;
  border-radius: 6px;
}

.card-text-skeleton {
  height: 16px;
  width: 100%;
  margin-bottom: 12px;
  border-radius: 4px;
}

.card-text-skeleton.short {
  width: 60%;
}

/* 信息网格骨架 */
.info-grid-skeleton {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-item-skeleton {
  height: 60px;
  border-radius: 12px;
}

/* 推荐列表骨架 */
.recommend-list-skeleton {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recommend-item-skeleton {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}

.recommend-image-skeleton {
  width: 100px;
  height: 80px;
  border-radius: 8px;
  flex-shrink: 0;
}

.recommend-info-skeleton {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.recommend-title-skeleton {
  height: 20px;
  width: 70%;
  border-radius: 4px;
}

.recommend-desc-skeleton {
  height: 14px;
  width: 50%;
  border-radius: 4px;
}

/* 预订卡片骨架 */
.booking-card-skeleton {
  background: rgba(20, 15, 10, 0.7);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 165, 0, 0.2);
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  position: sticky;
  top: 100px;
}

.booking-title-skeleton {
  height: 24px;
  width: 50%;
  margin-bottom: 20px;
  border-radius: 6px;
}

.booking-price-skeleton {
  height: 36px;
  width: 80%;
  margin-bottom: 24px;
  border-radius: 6px;
}

.booking-button-skeleton {
  height: 48px;
  width: 100%;
  border-radius: 12px;
}

/* 响应式 */
@media (max-width: 1023px) {
  .content-skeleton {
    flex-direction: column;
  }
  
  .sidebar-skeleton {
    width: 100%;
  }
  
  .booking-card-skeleton {
    position: relative;
    top: 0;
  }
}

@media (max-width: 767px) {
  .hero-skeleton {
    height: 300px;
  }
  
  .hero-content-skeleton {
    bottom: 20px;
    left: 20px;
    right: 20px;
  }
  
  .hero-title-skeleton {
    height: 32px;
  }
  
  .content-skeleton {
    padding: 0 16px;
  }
  
  .info-grid-skeleton {
    grid-template-columns: 1fr;
  }
  
  .recommend-item-skeleton {
    flex-direction: column;
  }
  
  .recommend-image-skeleton {
    width: 100%;
    height: 120px;
  }
}
</style>