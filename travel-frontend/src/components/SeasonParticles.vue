<template>
  <div class="season-particles" ref="containerRef">
    <canvas ref="canvasRef" class="particle-canvas"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import seasonService from '@/services/seasonService'

const props = defineProps({
  season: {
    type: String,
    default: 'spring'
  },
  intensity: {
    type: Number,
    default: 1
  }
})

const containerRef = ref(null)
const canvasRef = ref(null)
let animationId = null
let particles = []
let ctx = null

const particleConfigs = {
  spring: {
    type: 'petals',
    colors: ['#FFB7C5', '#FF69B4', '#FFC0CB', '#FFD1DC'],
    shapes: ['petal'],
    size: { min: 5, max: 12 },
    speed: { min: 0.5, max: 1.5 },
    rotation: true,
    sway: true
  },
  summer: {
    type: 'sunshine',
    colors: ['#FFD700', '#FFA500', '#FFEC8B', '#FFE4B5'],
    shapes: ['circle', 'star'],
    size: { min: 3, max: 8 },
    speed: { min: 0.3, max: 0.8 },
    rotation: false,
    sway: false,
    glow: true
  },
  autumn: {
    type: 'leaves',
    colors: ['#DAA520', '#CD853F', '#D2691E', '#B8860B', '#8B4513'],
    shapes: ['leaf'],
    size: { min: 8, max: 15 },
    speed: { min: 0.8, max: 2 },
    rotation: true,
    sway: true
  },
  winter: {
    type: 'snow',
    colors: ['#FFFFFF', '#F0F8FF', '#E6E6FA', '#B0E0E6'],
    shapes: ['circle', 'flake'],
    size: { min: 2, max: 6 },
    speed: { min: 0.3, max: 1 },
    rotation: false,
    sway: true
  }
}

class Particle {
  constructor(config, canvas) {
    this.canvas = canvas
    this.config = config
    this.reset()
  }

  reset() {
    const config = this.config
    this.x = Math.random() * this.canvas.width
    this.y = -20
    this.size = config.size.min + Math.random() * (config.size.max - config.size.min)
    this.speedY = config.speed.min + Math.random() * (config.speed.max - config.speed.min)
    this.speedX = (Math.random() - 0.5) * 0.5
    this.color = config.colors[Math.floor(Math.random() * config.colors.length)]
    this.shape = config.shapes[Math.floor(Math.random() * config.shapes.length)]
    this.rotation = Math.random() * Math.PI * 2
    this.rotationSpeed = (Math.random() - 0.5) * 0.05
    this.opacity = 0.6 + Math.random() * 0.4
    this.swayOffset = Math.random() * Math.PI * 2
    this.swaySpeed = 0.02 + Math.random() * 0.02
  }

  update() {
    this.y += this.speedY * props.intensity
    this.x += this.speedX
    
    if (this.config.sway) {
      this.x += Math.sin(this.swayOffset) * 0.5
      this.swayOffset += this.swaySpeed
    }
    
    if (this.config.rotation) {
      this.rotation += this.rotationSpeed
    }
    
    if (this.y > this.canvas.height + 20) {
      this.reset()
    }
    
    if (this.x < -20 || this.x > this.canvas.width + 20) {
      this.reset()
    }
  }

  draw(ctx) {
    ctx.save()
    ctx.translate(this.x, this.y)
    ctx.rotate(this.rotation)
    ctx.globalAlpha = this.opacity
    
    switch (this.shape) {
      case 'petal':
        this.drawPetal(ctx)
        break
      case 'leaf':
        this.drawLeaf(ctx)
        break
      case 'flake':
        this.drawFlake(ctx)
        break
      case 'star':
        this.drawStar(ctx)
        break
      default:
        this.drawCircle(ctx)
    }
    
    ctx.restore()
  }

  drawCircle(ctx) {
    ctx.beginPath()
    ctx.arc(0, 0, this.size, 0, Math.PI * 2)
    ctx.fillStyle = this.color
    if (this.config.glow) {
      ctx.shadowBlur = 10
      ctx.shadowColor = this.color
    }
    ctx.fill()
  }

  drawPetal(ctx) {
    ctx.beginPath()
    ctx.moveTo(0, -this.size)
    ctx.bezierCurveTo(
      this.size * 0.5, -this.size * 0.5,
      this.size * 0.5, this.size * 0.5,
      0, this.size
    )
    ctx.bezierCurveTo(
      -this.size * 0.5, this.size * 0.5,
      -this.size * 0.5, -this.size * 0.5,
      0, -this.size
    )
    ctx.fillStyle = this.color
    ctx.fill()
  }

  drawLeaf(ctx) {
    ctx.beginPath()
    ctx.moveTo(0, -this.size)
    ctx.quadraticCurveTo(this.size * 0.8, -this.size * 0.3, this.size * 0.5, this.size * 0.5)
    ctx.quadraticCurveTo(0, this.size, -this.size * 0.5, this.size * 0.5)
    ctx.quadraticCurveTo(-this.size * 0.8, -this.size * 0.3, 0, -this.size)
    ctx.fillStyle = this.color
    ctx.fill()
    
    ctx.beginPath()
    ctx.moveTo(0, -this.size * 0.8)
    ctx.lineTo(0, this.size * 0.6)
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'
    ctx.lineWidth = 0.5
    ctx.stroke()
  }

  drawFlake(ctx) {
    const arms = 6
    ctx.strokeStyle = this.color
    ctx.lineWidth = 1
    
    for (let i = 0; i < arms; i++) {
      const angle = (i / arms) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(0, 0)
      const endX = Math.cos(angle) * this.size
      const endY = Math.sin(angle) * this.size
      ctx.lineTo(endX, endY)
      ctx.stroke()
      
      const branchSize = this.size * 0.3
      const branchPos = 0.6
      ctx.beginPath()
      ctx.moveTo(endX * branchPos, endY * branchPos)
      ctx.lineTo(
        endX * branchPos + Math.cos(angle + 0.5) * branchSize,
        endY * branchPos + Math.sin(angle + 0.5) * branchSize
      )
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(endX * branchPos, endY * branchPos)
      ctx.lineTo(
        endX * branchPos + Math.cos(angle - 0.5) * branchSize,
        endY * branchPos + Math.sin(angle - 0.5) * branchSize
      )
      ctx.stroke()
    }
  }

  drawStar(ctx) {
    const spikes = 5
    const outerRadius = this.size
    const innerRadius = this.size * 0.5
    
    ctx.beginPath()
    for (let i = 0; i < spikes * 2; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius
      const angle = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2
      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius
      
      if (i === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    }
    ctx.closePath()
    ctx.fillStyle = this.color
    ctx.shadowBlur = 15
    ctx.shadowColor = this.color
    ctx.fill()
  }
}

const initParticles = () => {
  if (!canvasRef.value || !containerRef.value) return
  
  const canvas = canvasRef.value
  const container = containerRef.value
  
  canvas.width = container.offsetWidth
  canvas.height = container.offsetHeight
  
  ctx = canvas.getContext('2d')
  
  const config = particleConfigs[props.season] || particleConfigs.spring
  const count = Math.floor(30 * props.intensity)
  
  particles = []
  for (let i = 0; i < count; i++) {
    const particle = new Particle(config, canvas)
    particle.y = Math.random() * canvas.height
    particles.push(particle)
  }
}

const animate = () => {
  if (!ctx || !canvasRef.value) return
  
  ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height)
  
  particles.forEach(particle => {
    particle.update()
    particle.draw(ctx)
  })
  
  animationId = requestAnimationFrame(animate)
}

const handleResize = () => {
  if (!canvasRef.value || !containerRef.value) return
  
  canvasRef.value.width = containerRef.value.offsetWidth
  canvasRef.value.height = containerRef.value.offsetHeight
}

watch(() => props.season, () => {
  initParticles()
})

watch(() => props.intensity, () => {
  initParticles()
})

onMounted(() => {
  initParticles()
  animate()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.season-particles {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
  z-index: 5;
}

.particle-canvas {
  width: 100%;
  height: 100%;
}
</style>
