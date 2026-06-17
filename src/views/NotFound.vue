<template>
  <div class="not-found-view">
    <BaseCard class="not-found-card">
      <div class="not-found-content">
        <div class="error-code">404</div>
        <h2 class="error-title">页面不存在</h2>
        <p class="error-message">抱歉，您访问的页面不存在或已被删除</p>
        <button @click="goHome" class="home-btn">返回首页</button>
        <div class="error-image">
          <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=minimalist%20404%20error%20page%20with%20travel%20theme%2C%20warm%20colors%2C%20simple%20illustration%20of%20lost%20traveler%20or%20broken%20compass&image_size=square_hd" alt="404 Error" class="image">
        </div>
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import BaseCard from '@/components/common/BaseCard.vue';

const router = useRouter();

const goHome = () => {
  router.push('/');
};
</script>

<style scoped>
.not-found-view {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 2rem;
}

.not-found-card {
  width: 100%;
  max-width: 600px;
  padding: 3rem;
  text-align: center;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.not-found-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

.error-code {
  font-size: 6rem;
  font-weight: bold;
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
  line-height: 1;
}

.error-title {
  font-size: 1.8rem;
  font-weight: bold;
  color: #fff;
  margin: 0;
}

.error-message {
  font-size: 1.1rem;
  color: rgba(255, 255, 255, 0.7);
  margin: 0;
  max-width: 400px;
  line-height: 1.4;
}

.home-btn {
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  border: none;
  border-radius: 8px;
  padding: 1rem 2rem;
  color: #fff;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 1rem;
}

.home-btn:hover {
  background: linear-gradient(45deg, #feb47b, #ff7e5f);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

.error-image {
  margin-top: 2rem;
  max-width: 300px;
}

.image {
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

@media (max-width: 768px) {
  .not-found-view {
    padding: 1rem;
  }
  
  .not-found-card {
    padding: 2rem;
  }
  
  .error-code {
    font-size: 4rem;
  }
  
  .error-title {
    font-size: 1.5rem;
  }
  
  .error-message {
    font-size: 1rem;
  }
  
  .error-image {
    max-width: 200px;
  }
}
</style>