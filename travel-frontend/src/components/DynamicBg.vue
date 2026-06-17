<template>
  <div class="dynamic-bg">
    <!-- 极光渐变背景 -->
    <div class="aurora-bg"></div>
    
    <!-- 粒子系统 -->
    <canvas ref="particleCanvas" class="particle-canvas"></canvas>
    
    <!-- 视差线条 -->
    <div class="parallax-lines">
      <div class="mountain-range">
        <svg width="100%" height="100" viewBox="0 0 1200 100" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M 0 100 L 100 70 L 200 90 L 300 50 L 400 70 L 500 30 L 600 60 L 700 40 L 800 70 L 900 50 L 1000 80 L 1100 60 L 1200 100" />
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const particleCanvas = ref(null)
let canvas, ctx
let particles = []
let animationId

// 初始化粒子系统
const initParticles = () => {
  canvas = particleCanvas.value
  if (!canvas) return
  
  ctx = canvas.getContext('2d')
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  
  // 粒子颜色数组
  const particleColors = ['#e67e22', '#f39c12', '#d35400']
  
  // 根据屏幕尺寸确定粒子数量
  const particleCount = window.innerWidth < 768 ? 40 : 100
  
  particles = []
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      radius: Math.random() * 4 + 2,
      alpha: Math.random() * 0.4 + 0.2,
      color: particleColors[Math.floor(Math.random() * particleColors.length)]
    })
  }
  
  // 添加鼠标移动事件
  window.addEventListener('mousemove', handleMouseMove)
  
  animateParticles()
}

// 鼠标移动事件处理
const mouse = { x: 0, y: 0 }
const handleMouseMove = (e) => {
  mouse.x = e.clientX
  mouse.y = e.clientY
}

// 动画循环
const animateParticles = () => {
  if (!ctx) return
  
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  
  particles.forEach(particle => {
    // 鼠标交互 - 粒子受斥力
    const dx = particle.x - mouse.x
    const dy = particle.y - mouse.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance < 150) {
      const force = (150 - distance) / 150
      const angle = Math.atan2(dy, dx)
      particle.vx += Math.cos(angle) * force * 0.05
      particle.vy += Math.sin(angle) * force * 0.05
    }
    
    // 更新位置
    particle.x += particle.vx
    particle.y += particle.vy
    
    // 边界处理
    if (particle.x < 0) {
      particle.x = canvas.width
    } else if (particle.x > canvas.width) {
      particle.x = 0
    }
    
    if (particle.y < 0) {
      particle.y = canvas.height
    } else if (particle.y > canvas.height) {
      particle.y = 0
    }
    
    // 速度限制
    particle.vx = Math.max(-0.5, Math.min(0.5, particle.vx))
    particle.vy = Math.max(-0.5, Math.min(0.5, particle.vy))
    
    // 绘制粒子
    ctx.beginPath()
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
    ctx.fillStyle = `${particle.color}${Math.floor(particle.alpha * 255).toString(16).padStart(2, '0')}`
    ctx.fill()
  })
  
  animationId = requestAnimationFrame(animateParticles)
}

// 响应式处理
const handleResize = () => {
  if (canvas) {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
}

// 生命周期
onMounted(() => {
  initParticles()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('mousemove', handleMouseMove)
})
</script>

<style scoped>
.dynamic-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -2;
  pointer-events: none;
}

/* 极光渐变背景 */
.aurora-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at 20% 50%, rgba(230, 126, 34, 0.1) 0%, transparent 50%),
              radial-gradient(circle at 80% 20%, rgba(243, 156, 18, 0.1) 0%, transparent 50%),
              radial-gradient(circle at 40% 80%, rgba(211, 84, 0, 0.1) 0%, transparent 50%);
  animation: aurora 30s ease-in-out infinite;
}

@keyframes aurora {
  0%, 100% {
    background-position: 0% 50%;
  }
  25% {
    background-position: 100% 50%;
  }
  50% {
    background-position: 100% 100%;
  }
  75% {
    background-position: 0% 100%;
  }
}

/* 粒子系统 */
.particle-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

/* 视差线条 */
.parallax-lines {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100px;
  z-index: 2;
  color: #e67e22;
  opacity: 0.1;
}

.mountain-range {
  width: 100%;
  height: 100%;
  animation: move-mountain 20s linear infinite;
  will-change: transform;
}

@keyframes move-mountain {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-200px);
  }
}

/* 响应式调整 */
@media (max-width: 768px) {
  .aurora-bg {
    background: radial-gradient(circle at 20% 50%, rgba(230, 126, 34, 0.08) 0%, transparent 50%),
                radial-gradient(circle at 80% 20%, rgba(243, 156, 18, 0.08) 0%, transparent 50%);
  }
  
  .parallax-lines {
    opacity: 0.08;
  }
}
</style>