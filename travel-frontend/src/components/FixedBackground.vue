<template>
  <div class="fixed-bg">
    <!-- 极光渐变背景 -->
    <div class="aurora"></div>
    
    <!-- 粒子系统 -->
    <canvas id="particles"></canvas>
    
    <!-- 视差山脉/云层 -->
    <div class="parallax-mountains"></div>
    
    <!-- 漂浮热气球 -->
    <div class="hot-air-balloons">
      <div v-for="i in 5" :key="i" class="hot-air-balloon" :style="{ animationDelay: `${i * 8}s` }"></div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'

// 粒子系统
let canvas = null
let ctx = null
let particles = []
let animationId = null
let mouseX = 0
let mouseY = 0

// 初始化粒子
const initParticles = () => {
  particles = []
  const particleCount = window.innerWidth > 768 ? 100 : 40
  
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 4 + 2,
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: (Math.random() - 0.5) * 0.5,
      opacity: Math.random() * 0.5 + 0.3,
      color: ['#f97316', '#fbbf24', '#b45309'][Math.floor(Math.random() * 3)]
    })
  }
}

// 绘制粒子
const drawParticles = () => {
  if (!ctx || !canvas) return
  
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  
  particles.forEach(particle => {
    // 鼠标斥力
    const dx = particle.x - mouseX
    const dy = particle.y - mouseY
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance < 100) {
      const force = (100 - distance) / 100
      particle.x += (dx / distance) * force * 2
      particle.y += (dy / distance) * force * 2
    }
    
    // 更新位置
    particle.x += particle.speedX
    particle.y += particle.speedY
    
    // 边界检测
    if (particle.x < -5) particle.x = canvas.width + 5
    if (particle.x > canvas.width + 5) particle.x = -5
    if (particle.y < -5) particle.y = canvas.height + 5
    if (particle.y > canvas.height + 5) particle.y = -5
    
    // 绘制粒子
    ctx.beginPath()
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
    ctx.fillStyle = `${particle.color}${Math.floor(particle.opacity * 255).toString(16).padStart(2, '0')}`
    ctx.fill()
  })
  
  animationId = requestAnimationFrame(drawParticles)
}

// 视差效果
const handleScroll = () => {
  const scrollY = window.scrollY
  const mountains = document.querySelector('.parallax-mountains')
  if (mountains) {
    mountains.style.transform = `translateY(${scrollY * 0.2}px)`
  }
}

// 鼠标移动效果
const handleMouseMove = (e) => {
  mouseX = e.clientX
  mouseY = e.clientY
  
  const aurora = document.querySelector('.aurora')
  if (aurora) {
    aurora.style.transform = `translate(calc(${e.clientX}px / 50), calc(${e.clientY}px / 50))`
  }
  
  const mountains = document.querySelector('.parallax-mountains')
  if (mountains) {
    mountains.style.transform = `translateX(${-e.clientX * 0.02}px) translateY(${window.scrollY * 0.2}px)`
  }
}

// 窗口大小变化处理
const handleResize = () => {
  if (canvas) {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
  initParticles()
}

// 初始化
onMounted(() => {
  // 初始化画布
  canvas = document.getElementById('particles')
  if (canvas) {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    ctx = canvas.getContext('2d')
    
    // 初始化粒子
    initParticles()
    drawParticles()
  }
  
  // 事件监听
  window.addEventListener('scroll', handleScroll)
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('resize', handleResize)
})

// 清理
onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.fixed-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;
}

/* 极光渐变背景 */
.aurora {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at 50% 50%, rgba(249, 115, 22, 0.3) 0%, rgba(251, 191, 36, 0.2) 30%, rgba(180, 83, 9, 0.1) 60%, transparent 100%),
              radial-gradient(circle at 30% 20%, rgba(249, 115, 22, 0.2) 0%, rgba(251, 191, 36, 0.1) 40%, transparent 70%),
              radial-gradient(circle at 70% 80%, rgba(251, 191, 36, 0.2) 0%, rgba(180, 83, 9, 0.1) 40%, transparent 70%);
  animation: auroraShift 30s ease-in-out infinite alternate;
  will-change: transform, background-position;
}

@keyframes auroraShift {
  0% {
    background-position: 0% 0%;
    filter: hue-rotate(0deg);
  }
  100% {
    background-position: 100% 100%;
    filter: hue-rotate(8deg);
  }
}

/* 粒子系统画布 */
#particles {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

/* 视差山脉/云层 */
.parallax-mountains {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 200%;
  height: 300px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 300'%3E%3Cpath d='M0,150 Q300,50 600,150 T1200,150 L1200,300 L0,300 Z' fill='rgba(255,200,150,0.1)'/%3E%3C/svg%3E") repeat-x;
  background-size: 1200px 300px;
  will-change: transform;
  transition: transform 0.1s ease-out;
}

/* 漂浮热气球 */
.hot-air-balloons {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.hot-air-balloon {
  position: absolute;
  top: 10%;
  left: -50px;
  width: 30px;
  height: 40px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 40'%3E%3Cpath d='M15,5 Q25,15 15,25 Q5,15 15,5' fill='%23f97316'/%3E%3Crect x='12' y='25' width='6' height='15' fill='%238b5a2b'/%3E%3C/svg%3E") no-repeat;
  background-size: contain;
  animation: floatBalloon 40s linear infinite;
  opacity: 0.7;
}

@keyframes floatBalloon {
  0% {
    transform: translateX(-50px) translateY(0px);
  }
  100% {
    transform: translateX(calc(100vw + 50px)) translateY(-100px);
  }
}

/* 响应式调整 */
@media (max-width: 768px) {
  .hot-air-balloon {
    display: none;
  }
  
  .parallax-mountains {
    height: 200px;
    background-size: 800px 200px;
  }
}
</style>