<template>
  <footer class="footer">
    <div class="footer-container">
      <div class="footer-section">
        <div class="footer-brand">
          <span class="brand-icon">✈️</span>
          <span class="brand-text">旅游行家</span>
        </div>
        <p class="footer-description">
          您的专业旅游顾问，为您提供最优质的旅游体验和服务。
        </p>
        <div class="footer-social">
          <a href="#" class="social-icon">📱</a>
          <a href="#" class="social-icon">📧</a>
          <a href="#" class="social-icon">🌐</a>
        </div>
      </div>
      
      <div class="footer-section">
        <h3 class="footer-title">快速链接</h3>
        <ul class="footer-links">
          <li><router-link to="/">首页</router-link></li>
          <li><router-link to="/attractions">景点</router-link></li>
          <li><router-link to="/hotels">酒店</router-link></li>
          <li><router-link to="/restaurants">餐饮</router-link></li>
          <li><router-link to="/tours">线路</router-link></li>
        </ul>
      </div>
      
      <div class="footer-section">
        <h3 class="footer-title">用户中心</h3>
        <ul class="footer-links">
          <li><router-link to="/profile">个人中心</router-link></li>
          <li><router-link to="/profile/orders">我的订单</router-link></li>
          <li><router-link to="/profile/favorites">收藏夹</router-link></li>
          <li><router-link to="/profile/achievements">成就墙</router-link></li>
          <li><router-link to="/profile/itineraries">行程规划</router-link></li>
        </ul>
      </div>
      
      <div class="footer-section">
        <h3 class="footer-title">社区</h3>
        <ul class="footer-links">
          <li><router-link to="/posts">游记</router-link></li>
          <li><router-link to="/questions">问答</router-link></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p class="footer-copyright">© 2024 旅游行家. 保留所有权利.</p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: rgba(30, 20, 15, 0.9);
  backdrop-filter: blur(16px);
  border-top: 1px solid rgba(255, 200, 150, 0.25);
  padding: 2rem 0;
  color: #fff;
  margin-top: auto;
}

.footer-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
}

.footer-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.footer-brand {
  display: flex;
  align-items: center;
  font-size: 1.5rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.brand-icon {
  font-size: 2rem;
  margin-right: 0.5rem;
}

.brand-text {
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.footer-description {
  font-size: 0.9rem;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.7);
}

.footer-social {
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
}

.social-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: #fff;
  font-size: 1.2rem;
  transition: all 0.3s ease;
}

.social-icon:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

.footer-title {
  font-size: 1.1rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
  color: #fff;
}

.footer-links {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.footer-links li a {
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  font-size: 0.9rem;
  transition: all 0.3s ease;
}

.footer-links li a:hover {
  color: #ff7e5f;
  transform: translateX(5px);
}

.footer-bottom {
  border-top: 1px solid rgba(255, 200, 150, 0.25);
  margin-top: 2rem;
  padding-top: 1rem;
  text-align: center;
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.5);
}

@media (max-width: 768px) {
  .footer-container {
    padding: 0 1rem;
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
  
  .footer-section {
    text-align: center;
  }
  
  .footer-brand {
    justify-content: center;
  }
  
  .footer-social {
    justify-content: center;
  }
  
  .footer-links {
    align-items: center;
  }
}
</style>