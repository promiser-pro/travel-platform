<template>
  <div class="line-style-background">
    <!-- 网格背景 -->
    <div class="grid-background"></div>
    
    <!-- 四角装饰线 -->
    <div class="corner-decoration top-left"></div>
    <div class="corner-decoration top-right"></div>
    <div class="corner-decoration bottom-left"></div>
    <div class="corner-decoration bottom-right"></div>
    
    <!-- 抽象山脉剪影 -->
    <svg class="mountain-silhouette" viewBox="0 0 1440 200" preserveAspectRatio="none">
      <path 
        d="M0,150 L100,100 L200,130 L300,80 L400,120 L500,60 L600,100 L700,40 L800,90 L900,50 L1000,110 L1100,70 L1200,120 L1300,60 L1400,100 L1440,80 L1440,200 L0,200 Z" 
        fill="none" 
        stroke="var(--line-mid)" 
        stroke-width="1.5"
        opacity="0.3"
      />
      <path 
        d="M0,180 L150,140 L300,160 L450,120 L600,150 L750,100 L900,140 L1050,90 L1200,130 L1350,110 L1440,140 L1440,200 L0,200 Z" 
        fill="none" 
        stroke="var(--line-light)" 
        stroke-width="1"
        opacity="0.4"
      />
    </svg>
    
    <!-- 动态等高线 Canvas -->
    <canvas ref="contourCanvas" class="contour-canvas"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const contourCanvas = ref(null)
let animationId = null

// 绘制动态等高线
const drawContours = () => {
  const canvas = contourCanvas.value
  if (!canvas) return
  
  const ctx = canvas.getContext('2d')
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  
  let time = 0
  const lines = 5
  
  const animate = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    for (let i = 0; i < lines; i++) {
      ctx.beginPath()
      ctx.strokeStyle = 'var(--line-light)'
      ctx.lineWidth = 0.5
      ctx.globalAlpha = 0.3
      
      const baseY = (canvas.height / (lines + 1)) * (i + 1)
      
      for (let x = 0; x <= canvas.width; x += 5) {
        const y = baseY + 
          Math.sin((x * 0.003) + (time * 0.001) + (i * 0.5)) * 30 +
          Math.sin((x * 0.007) + (time * 0.002)) * 15
        
        if (x === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }
      
      ctx.stroke()
    }
    
    time += 1
    animationId = requestAnimationFrame(animate)
  }
  
  animate()
}

// 窗口大小改变时重新设置canvas
const handleResize = () => {
  const canvas = contourCanvas.value
  if (canvas) {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
}

onMounted(() => {
  drawContours()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.line-style-background {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: -1;
  overflow: hidden;
}

/* 网格背景 */
.grid-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    repeating-linear-gradient(0deg, transparent, transparent 39px, var(--line-light) 39px, var(--line-light) 40px),
    repeating-linear-gradient(90deg, transparent, transparent 39px, var(--line-light) 39px, var(--line-light) 40px);
  opacity: 0.25;
}

/* 四角装饰线 */
.corner-decoration {
  position: absolute;
  width: 80px;
  height: 80px;
}

.corner-decoration::before,
.corner-decoration::after {
  content: '';
  position: absolute;
  background-color: var(--line-mid);
}

.corner-decoration.top-left {
  top: 20px;
  left: 20px;
}

.corner-decoration.top-left::before {
  top: 0;
  left: 0;
  width: 100%;
  height: 1px;
}

.corner-decoration.top-left::after {
  top: 0;
  left: 0;
  width: 1px;
  height: 100%;
}

.corner-decoration.top-right {
  top: 20px;
  right: 20px;
}

.corner-decoration.top-right::before {
  top: 0;
  right: 0;
  width: 100%;
  height: 1px;
}

.corner-decoration.top-right::after {
  top: 0;
  right: 0;
  width: 1px;
  height: 100%;
}

.corner-decoration.bottom-left {
  bottom: 20px;
  left: 20px;
}

.corner-decoration.bottom-left::before {
  bottom: 0;
  left: 0;
  width: 100%;
  height: 1px;
}

.corner-decoration.bottom-left::after {
  bottom: 0;
  left: 0;
  width: 1px;
  height: 100%;
}

.corner-decoration.bottom-right {
  bottom: 20px;
  right: 20px;
}

.corner-decoration.bottom-right::before {
  bottom: 0;
  right: 0;
  width: 100%;
  height: 1px;
}

.corner-decoration.bottom-right::after {
  bottom: 0;
  right: 0;
  width: 1px;
  height: 100%;
}

/* 山脉剪影 */
.mountain-silhouette {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 200px;
}

/* 等高线Canvas */
.contour-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

/* 响应式 */
@media (max-width: 768px) {
  .corner-decoration {
    width: 40px;
    height: 40px;
  }
  
  .mountain-silhouette {
    height: 100px;
  }
}
</style>
