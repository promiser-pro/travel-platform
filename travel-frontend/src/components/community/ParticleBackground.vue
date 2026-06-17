<template>
  <canvas ref="particleCanvas" class="particle-canvas"></canvas>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'

const particleCanvas = ref(null)
let animationId = null
let particles = []
let canvas = null
let ctx = null
let mouse = { x: 0, y: 0, active: false }

// 粒子配置
const particleConfig = {
  count: window.innerWidth >= 1024 ? 100 : 40,
  colors: ['#e67e22', '#f39c12', '#d35400'],
  minSize: 2,
  maxSize: 5,
  minSpeed: 0.2,
  maxSpeed: 0.8,
  mouseRadius: 120,
  repulsionForce: 1.5
}

// 初始化粒子
const initParticles = () => {
  particles = []
  for (let i = 0; i < particleConfig.count; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * (particleConfig.maxSize - particleConfig.minSize) + particleConfig.minSize,
      speedX: (Math.random() - 0.5) * (particleConfig.maxSpeed - particleConfig.minSpeed) + particleConfig.minSpeed,
      speedY: (Math.random() - 0.5) * (particleConfig.maxSpeed - particleConfig.minSpeed) + particleConfig.minSpeed,
      color: particleConfig.colors[Math.floor(Math.random() * particleConfig.colors.length)],
      opacity: Math.random() * 0.3 + 0.3,
      shape: Math.random() > 0.8 ? 'triangle' : 'circle' // 20% 概率为三角形
    })
  }
}

// 绘制粒子
const drawParticles = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  
  particles.forEach(particle => {
    // 鼠标交互
    if (mouse.active) {
      const dx = particle.x - mouse.x
      const dy = particle.y - mouse.y
      const distance = Math.sqrt(dx * dx + dy * dy)
      
      if (distance < particleConfig.mouseRadius) {
        const force = (particleConfig.mouseRadius - distance) / particleConfig.mouseRadius
        const angle = Math.atan2(dy, dx)
        particle.x += Math.cos(angle) * force * particleConfig.repulsionForce
        particle.y += Math.sin(angle) * force * particleConfig.repulsionForce
      }
    }
    
    // 更新位置
    particle.x += particle.speedX
    particle.y += particle.speedY
    
    // 边界检测
    if (particle.x < -particleConfig.maxSize) particle.x = canvas.width + particleConfig.maxSize
    if (particle.x > canvas.width + particleConfig.maxSize) particle.x = -particleConfig.maxSize
    if (particle.y < -particleConfig.maxSize) particle.y = canvas.height + particleConfig.maxSize
    if (particle.y > canvas.height + particleConfig.maxSize) particle.y = -particleConfig.maxSize
    
    // 绘制粒子
    ctx.save()
    ctx.globalAlpha = particle.opacity
    ctx.strokeStyle = particle.color
    ctx.lineWidth = 1
    
    if (particle.shape === 'circle') {
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
      ctx.stroke()
    } else {
      // 绘制三角形
      ctx.beginPath()
      ctx.moveTo(particle.x, particle.y - particle.size)
      ctx.lineTo(particle.x + particle.size, particle.y + particle.size)
      ctx.lineTo(particle.x - particle.size, particle.y + particle.size)
      ctx.closePath()
      ctx.stroke()
    }
    
    ctx.restore()
  })
}

// 动画循环
const animate = () => {
  drawParticles()
  animationId = requestAnimationFrame(animate)
}

// 处理鼠标移动
const handleMouseMove = (e) => {
  mouse.x = e.clientX
  mouse.y = e.clientY
  mouse.active = true
}

// 处理鼠标离开
const handleMouseLeave = () => {
  mouse.active = false
}

// 处理窗口大小变化
const handleResize = () => {
  if (!canvas) return
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  // 重新初始化粒子
  particleConfig.count = window.innerWidth >= 1024 ? 100 : 40
  initParticles()
}

onMounted(() => {
  canvas = particleCanvas.value
  if (!canvas) return
  
  ctx = canvas.getContext('2d')
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  
  initParticles()
  animate()
  
  // 添加事件监听器
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('mouseleave', handleMouseLeave)
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  
  // 移除事件监听器
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseleave', handleMouseLeave)
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.particle-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
}
</style>