<template>
  <div class="blind-box-container">
    <div class="blind-box-card" :class="{ 'opened': isOpened }">
      <div v-if="!isOpened" class="blind-box-front">
        <h3 class="box-title">盲盒目的地</h3>
        <p class="box-subtitle">每日一次，开启未知旅程</p>
        <div class="box-animation">
          <div class="gift-box">
            <div class="gift-lid"></div>
            <div class="gift-box-bottom"></div>
          </div>
        </div>
        <button 
          @click="openBlindBox" 
          class="open-btn" 
          :disabled="isOpening || !canDraw"
        >
          <span v-if="isOpening">开启中...</span>
          <span v-else-if="!canDraw">今日已抽取</span>
          <span v-else>抽取盲盒</span>
        </button>
        <p v-if="!canDraw" class="cooldown-text">
          明天再来抽取新的目的地
        </p>
      </div>
      <div v-else class="blind-box-back">
        <div class="confetti-container" ref="confettiContainer"></div>
        <h3 class="result-title">恭喜你！</h3>
        <div class="destination-card">
          <div class="destination-image">
            <img :src="selectedDestination?.image || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=travel%20destination%20scenic%20view&image_size=landscape_16_9'" :alt="selectedDestination?.name" />
          </div>
          <div class="destination-info">
            <h4>{{ selectedDestination?.name }}</h4>
            <p>{{ selectedDestination?.description }}</p>
            <button @click="viewDetails" class="view-btn">查看详情</button>
          </div>
        </div>
        <button @click="resetBlindBox" class="reset-btn">再抽一次</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const isOpened = ref(false);
const isOpening = ref(false);
const selectedDestination = ref(null);
const confettiContainer = ref(null);

// 模拟目的地数据
const destinations = [
  {
    id: 1,
    name: '北京',
    description: '探索中国首都的历史文化，参观故宫、长城等世界遗产',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20Forbidden%20City%20scenic%20view&image_size=landscape_16_9'
  },
  {
    id: 2,
    name: '上海',
    description: '体验国际化大都市的繁华，游览外滩、豫园等景点',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Bund%20skyline%20night%20view&image_size=landscape_16_9'
  },
  {
    id: 3,
    name: '杭州',
    description: '欣赏西湖美景，感受江南水乡的独特魅力',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hangzhou%20West%20Lake%20scenic%20view&image_size=landscape_16_9'
  },
  {
    id: 4,
    name: '成都',
    description: '品尝正宗川菜，参观大熊猫基地，体验悠闲的生活节奏',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chengdu%20panda%20base%20scenic%20view&image_size=landscape_16_9'
  },
  {
    id: 5,
    name: '西安',
    description: '穿越时空，探索兵马俑、古城墙等历史遗迹',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Xian%20Terracotta%20Army%20scenic%20view&image_size=landscape_16_9'
  },
  {
    id: 6,
    name: '丽江',
    description: '感受纳西族文化，漫步古城，欣赏玉龙雪山',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Lijiang%20ancient%20town%20scenic%20view&image_size=landscape_16_9'
  },
  {
    id: 7,
    name: '三亚',
    description: '享受阳光沙滩，体验热带海岛的浪漫风情',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20beach%20tropical%20view&image_size=landscape_16_9'
  },
  {
    id: 8,
    name: '黄山',
    description: '欣赏奇松怪石，云海日出，感受大自然的鬼斧神工',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan%20Mountain%20scenic%20view&image_size=landscape_16_9'
  }
];

// 检查是否可以抽取（每日一次）
const canDraw = computed(() => {
  const lastDrawDate = localStorage.getItem('lastBlindBoxDraw');
  const today = new Date().toDateString();
  return lastDrawDate !== today;
});

// 打开盲盒
const openBlindBox = async () => {
  if (!canDraw.value || isOpening.value) return;
  
  isOpening.value = true;
  
  // 模拟开启动画
  setTimeout(() => {
    // 随机选择目的地
    const randomIndex = Math.floor(Math.random() * destinations.length);
    selectedDestination.value = destinations[randomIndex];
    
    // 标记今日已抽取
    localStorage.setItem('lastBlindBoxDraw', new Date().toDateString());
    
    // 显示结果
    isOpened.value = true;
    isOpening.value = false;
    
    // 播放庆祝动画
    createConfetti();
  }, 2000);
};

// 重置盲盒
const resetBlindBox = () => {
  isOpened.value = false;
  selectedDestination.value = null;
};

// 查看详情
const viewDetails = () => {
  if (selectedDestination.value) {
    // 跳转到对应目的地的详情页
    router.push(`/attractions/${selectedDestination.value.id}`);
  }
};

// 创建庆祝特效
const createConfetti = () => {
  if (!confettiContainer.value) return;
  
  const colors = ['#ff9a9e', '#fecfef', '#f7d794', '#f3b76b', '#ffd93d'];
  
  for (let i = 0; i < 100; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.left = Math.random() * 100 + '%';
    confetti.style.animationDelay = Math.random() * 3 + 's';
    confettiContainer.value.appendChild(confetti);
  }
  
  // 清理特效
  setTimeout(() => {
    if (confettiContainer.value) {
      confettiContainer.value.innerHTML = '';
    }
  }, 4000);
};

onMounted(() => {
  // 初始化
});
</script>

<style scoped>
.blind-box-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 0;
}

.blind-box-card {
  position: relative;
  width: 300px;
  height: 400px;
  perspective: 1000px;
}

.blind-box-front,
.blind-box-back {
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  border-radius: 24px;
  transition: transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  box-sizing: border-box;
}

.blind-box-front {
  background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%);
  color: #333;
  transform: rotateY(0deg);
}

.blind-box-back {
  background: rgba(30, 20, 15, 0.9);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  color: #fff;
  transform: rotateY(180deg);
}

.blind-box-card.opened .blind-box-front {
  transform: rotateY(-180deg);
}

.blind-box-card.opened .blind-box-back {
  transform: rotateY(0deg);
}

.box-title {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 10px;
  text-align: center;
}

.box-subtitle {
  font-size: 14px;
  margin-bottom: 30px;
  text-align: center;
  opacity: 0.8;
}

.box-animation {
  margin: 30px 0;
}

.gift-box {
  position: relative;
  width: 120px;
  height: 120px;
  animation: float 3s ease-in-out infinite;
}

.gift-box-bottom {
  position: absolute;
  bottom: 0;
  width: 120px;
  height: 80px;
  background: #333;
  border-radius: 8px;
}

.gift-lid {
  position: absolute;
  top: -20px;
  width: 140px;
  height: 30px;
  background: #555;
  border-radius: 4px;
  left: -10px;
  animation: lift 2s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

@keyframes lift {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-5px);
  }
}

.open-btn {
  background: #333;
  color: #fff;
  border: none;
  border-radius: 50px;
  padding: 12px 32px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 20px;
}

.open-btn:hover:not(:disabled) {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.open-btn:disabled {
  background: #999;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.cooldown-text {
  margin-top: 15px;
  font-size: 12px;
  opacity: 0.6;
  text-align: center;
}

.confetti-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
  border-radius: 24px;
}

.confetti {
  position: absolute;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  animation: confetti-fall 3s ease-in-out forwards;
}

@keyframes confetti-fall {
  0% {
    transform: translateY(-100%) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(100%) rotate(360deg);
    opacity: 0;
  }
}

.result-title {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 20px;
  text-align: center;
}

.destination-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 20px;
  width: 100%;
  margin-bottom: 20px;
}

.destination-image {
  width: 100%;
  height: 120px;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 15px;
}

.destination-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.destination-info h4 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 10px;
  color: #ff9a9e;
}

.destination-info p {
  font-size: 14px;
  line-height: 1.5;
  margin-bottom: 15px;
  color: rgba(255, 255, 255, 0.8);
}

.view-btn {
  background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
  color: #333;
  border: none;
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.view-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(255, 150, 100, 0.3);
}

.reset-btn {
  background: rgba(255, 200, 150, 0.2);
  color: #fff;
  border: 1px solid rgba(255, 200, 150, 0.5);
  border-radius: 8px;
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 10px;
}

.reset-btn:hover {
  background: rgba(255, 200, 150, 0.3);
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .blind-box-card {
    width: 250px;
    height: 350px;
  }
  
  .box-title {
    font-size: 20px;
  }
  
  .gift-box {
    width: 100px;
    height: 100px;
  }
  
  .gift-box-bottom {
    width: 100px;
    height: 70px;
  }
  
  .gift-lid {
    width: 120px;
    height: 25px;
    left: -10px;
  }
}
</style>