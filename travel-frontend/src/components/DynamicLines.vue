<template>
  <div class="dynamic-lines-container">
    <canvas ref="canvas" class="dynamic-canvas"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const canvas = ref(null)
let ctx = null
let animationId = null
let particles = []
let contours = []
let mouse = { x: 0, y: 0 }

// 配置
const config = {
  particleCount: 80,
  contourCount: 10,
  particleSpeed: 0.3,
  contourSpeed: 0.1,
  mouseRadius: 150,
  particleSize: { min: 2, max: 4 },
  particleOpacity: { min: 0.2, max: 0.6 },
  contourWidth: 1,
  colors: {
    particles: ['#e67e22', '#f39c12', '#d35400'],
    contours: 'rgba(230, 126, 34, 0.1)'
  }
}

// 初始化
onMounted(() => {
  const canvasElement = canvas.value
  if (!canvasElement) return
  
  ctx = canvasElement.getContext('2d')
  resizeCanvas()
  initParticles()
  initContours()
  startAnimation()
  
  window.addEventListener('resize', resizeCanvas)
  window.addEventListener('mousemove', updateMouse)
})

// 清理
onUnmounted(() => {
  window.removeEventListener('resize', resizeCanvas)
  window.removeEventListener('mousemove', updateMouse)
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
})

// 调整画布大小
const resizeCanvas = () => {
  const canvasElement = canvas.value
  if (!canvasElement) return
  
  canvasElement.width = window.innerWidth
  canvasElement.height = window.innerHeight
}

// 更新鼠标位置
const updateMouse = (e) => {
  mouse.x = e.clientX
  mouse.y = e.clientY
}

// 初始化粒子
const initParticles = () => {
  particles = []
  for (let i = 0; i < config.particleCount; i++) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * config.particleSpeed,
      vy: (Math.random() - 0.5) * config.particleSpeed,
      size: config.particleSize.min + Math.random() * (config.particleSize.max - config.particleSize.min),
      opacity: config.particleOpacity.min + Math.random() * (config.particleOpacity.max - config.particleOpacity.min),
      color: config.colors.particles[Math.floor(Math.random() * config.colors.particles.length)]
    })
  }
}

// 初始化等高线
const initContours = () => {
  contours = []
  for (let i = 0; i < config.contourCount; i++) {
    contours.push({
      radius: 100 + i * 80,
      speed: config.contourSpeed,
      angle: Math.random() * Math.PI * 2,
      points: []
    })
  }
}

// 绘制粒子
const drawParticles = () => {
  particles.forEach(particle => {
    // 鼠标排斥力
    const dx = mouse.x - particle.x
    const dy = mouse.y - particle.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance < config.mouseRadius) {
      const force = (config.mouseRadius - distance) / config.mouseRadius
      const angle = Math.atan2(dy, dx)
      particle.vx -= Math.cos(angle) * force * 0.05
      particle.vy -= Math.sin(angle) * force * 0.05
    }
    
    // 更新位置
    particle.x += particle.vx
    particle.y += particle.vy
    
    // 边界检测
    if (particle.x < -50) particle.x = window.innerWidth + 50
    if (particle.x > window.innerWidth + 50) particle.x = -50
    if (particle.y < -50) particle.y = window.innerHeight + 50
    if (particle.y > window.innerHeight + 50) particle.y = -50
    
    // 绘制粒子
    ctx.save()
    ctx.globalAlpha = particle.opacity
    ctx.fillStyle = particle.color
    ctx.beginPath()
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  })
}

// 绘制等高线
const drawContours = () => {
  contours.forEach(contour => {
    contour.angle += contour.speed
    
    ctx.save()
    ctx.strokeStyle = config.colors.contours
    ctx.lineWidth = config.contourWidth
    ctx.beginPath()
    
    // 生成等高线路径
    for (let i = 0; i < 360; i += 10) {
      const angle = (i * Math.PI) / 180 + contour.angle
      const radius = contour.radius + Math.sin((i * Math.PI) / 180 + contour.angle * 2) * 20
      const x = window.innerWidth / 2 + Math.cos(angle) * radius
      const y = window.innerHeight / 2 + Math.sin(angle) * radius
      
      if (i === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    }
    
    ctx.closePath()
    ctx.stroke()
    ctx.restore()
  })
}

// 动画循环
const animate = () => {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  
  drawContours()
  drawParticles()
  
  animationId = requestAnimationFrame(animate)
}

// 开始动画
const startAnimation = () => {
  animate()
}
</script>

<style scoped>
.dynamic-lines-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
}

.dynamic-canvas {
  width: 100%;
  height: 100%;
  background: transparent;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .dynamic-lines-container {
    display: block;
  }
}
</style>