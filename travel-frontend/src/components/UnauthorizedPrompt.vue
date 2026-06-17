<template>
  <div class="unauthorized-container">
    <div class="prompt-card">
      <div class="icon">🔒</div>
      <h2>{{ title }}</h2>
      <p>{{ message }}</p>
      <div class="actions">
        <button class="btn-login" @click="goToLogin">{{ buttonText }}</button>
        <a class="link-home" @click="goHome">返回首页</a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

// 组件属性
const props = defineProps({
  title: {
    type: String,
    default: '尚未登录'
  },
  message: {
    type: String,
    default: '你需要登录后才能访问个人中心'
  },
  buttonText: {
    type: String,
    default: '去登录'
  }
})

// 方法
const goToLogin = () => {
  // 跳转到登录页，并携带重定向参数
  router.push({
    path: '/login',
    query: { redirect: window.location.pathname + window.location.search }
  })
}

const goHome = () => {
  router.push('/')
}
</script>

<style scoped>
.unauthorized-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: transparent;
  position: relative;
  z-index: 1;
}

.prompt-card {
  background: rgba(30, 20, 15, 0.85);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 32px;
  padding: 40px;
  text-align: center;
  width: 90%;
  max-width: 480px;
  box-shadow: 0 25px 45px -12px rgba(0, 0, 0, 0.5);
  animation: fadeInUp 0.4s ease-out forwards;
  opacity: 0;
  transform: translateY(20px);
}

.icon {
  font-size: 48px;
  margin-bottom: 16px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.prompt-card h2 {
  color: #ffffff;
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 12px;
}

.prompt-card p {
  color: #fed7aa;
  font-size: 16px;
  margin-bottom: 32px;
  line-height: 1.5;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
}

.btn-login {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border: none;
  border-radius: 40px;
  padding: 12px 32px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
  max-width: 200px;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.btn-login:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(245, 158, 11, 0.4);
}

.link-home {
  color: #fbbf24;
  text-decoration: none;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.3s ease;
}

.link-home:hover {
  color: #fde047;
  text-decoration: underline;
  transform: translateY(-2px);
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .prompt-card {
    padding: 32px;
    border-radius: 24px;
  }
  
  .icon {
    font-size: 40px;
  }
  
  .prompt-card h2 {
    font-size: 20px;
  }
  
  .prompt-card p {
    font-size: 14px;
    margin-bottom: 24px;
  }
  
  .btn-login {
    padding: 10px 24px;
    font-size: 14px;
  }
  
  .link-home {
    font-size: 14px;
  }
}
</style>