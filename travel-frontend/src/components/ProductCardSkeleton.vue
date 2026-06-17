<template>
  <div class="product-card-skeleton">
    <!-- 图片占位 -->
    <div class="skeleton-image skeleton-bg"></div>
    
    <!-- 内容占位 -->
    <div class="skeleton-content">
      <!-- 标题 -->
      <div class="skeleton-title skeleton-bg"></div>
      
      <!-- 描述 -->
      <div class="skeleton-desc skeleton-bg"></div>
      <div class="skeleton-desc skeleton-bg short"></div>
      
      <!-- 标签 -->
      <div class="skeleton-tags">
        <div class="skeleton-tag skeleton-bg"></div>
        <div class="skeleton-tag skeleton-bg"></div>
        <div class="skeleton-tag skeleton-bg"></div>
      </div>
      
      <!-- 底部信息 -->
      <div class="skeleton-footer">
        <div class="skeleton-price skeleton-bg"></div>
        <div class="skeleton-rating skeleton-bg"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
// 产品卡片骨架屏组件
</script>

<style scoped>
.product-card-skeleton {
  background: rgba(20, 15, 10, 0.7);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 165, 0, 0.2);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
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

.skeleton-image {
  width: 100%;
  height: 200px;
  border-radius: 0;
}

.skeleton-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.skeleton-title {
  height: 24px;
  width: 70%;
  border-radius: 6px;
}

.skeleton-desc {
  height: 16px;
  width: 100%;
  border-radius: 4px;
}

.skeleton-desc.short {
  width: 60%;
}

.skeleton-tags {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.skeleton-tag {
  height: 24px;
  width: 60px;
  border-radius: 12px;
}

.skeleton-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 165, 0, 0.1);
}

.skeleton-price {
  height: 20px;
  width: 80px;
  border-radius: 4px;
}

.skeleton-rating {
  height: 16px;
  width: 60px;
  border-radius: 4px;
}

/* 响应式 */
@media (max-width: 767px) {
  .skeleton-image {
    height: 160px;
  }
  
  .skeleton-content {
    padding: 16px;
  }
  
  .skeleton-title {
    height: 20px;
  }
  
  .skeleton-desc {
    height: 14px;
  }
}
</style>