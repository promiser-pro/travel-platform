<template>
  <div class="ink-canvas" ref="containerRef">
    <canvas ref="canvasRef" class="ink-layer"></canvas>
    <div class="poem-overlay" v-if="active && showPoem && currentPoem">
      <p class="poem-text">{{ currentPoem.text }}</p>
      <p class="poem-author">—— {{ currentPoem.author }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import inkService from '@/services/inkService'

const props = defineProps({
  active: {
    type: Boolean,
    default: false
  },
  intensity: {
    type: Number,
    default: 0.5
  },
  showPoem: {
    type: Boolean,
    default: true
  }
})

const containerRef = ref(null)
const canvasRef = ref(null)
const currentPoem = ref(null)
let ctx = null
let animationId = null
let inkChars = []

const INK_CHARS = [
  '山', '水', '风', '云', '月', '日', '星', '天', '地', '人',
  '春', '夏', '秋', '冬', '花', '草', '树', '林', '江', '河',
  '湖', '海', '峰', '岭', '谷', '溪', '瀑', '泉', '石', '岩',
  '松', '竹', '梅', '兰', '菊', '荷', '柳', '桃', '李', '杏',
  '龙', '凤', '鹤', '鹿', '雁', '燕', '莺', '蝶', '鱼', '舟',
  '诗', '词', '赋', '曲', '琴', '棋', '书', '画', '墨', '笔'
]

class InkCharacter {
  constructor(canvas) {
    this.canvas = canvas
    this.reset()
  }

  reset() {
    this.x = 50 + Math.random() * (this.canvas.width - 100)
    this.y = 50 + Math.random() * (this.canvas.height - 150)
    this.char = INK_CHARS[Math.floor(Math.random() * INK_CHARS.length)]
    this.size = 30 + Math.random() * 50
    this.maxOpacity = 0.15 + Math.random() * 0.35
    this.opacity = 0
    this.phase = 'writing'
    this.writeProgress = 0
    this.writeSpeed = 0.008 + Math.random() * 0.012
    this.displayTime = 0
    this.maxDisplayTime = 300 + Math.random() * 400
    this.fadeSpeed = 0.003 + Math.random() * 0.005
    this.inkSpread = 0
    this.maxInkSpread = 2 + Math.random() * 3
    this.brushPressure = 0.8 + Math.random() * 0.4
  }

  update() {
    switch (this.phase) {
      case 'writing':
        this.writeProgress += this.writeSpeed
        this.opacity = Math.min(this.maxOpacity, this.writeProgress * this.maxOpacity * 1.5)
        this.inkSpread = Math.min(this.maxInkSpread, this.writeProgress * this.maxInkSpread)
        
        if (this.writeProgress >= 1) {
          this.phase = 'displaying'
          this.opacity = this.maxOpacity
        }
        break
        
      case 'displaying':
        this.displayTime++
        if (this.displayTime >= this.maxDisplayTime) {
          this.phase = 'fading'
        }
        break
        
      case 'fading':
        this.opacity -= this.fadeSpeed
        if (this.opacity <= 0) {
          this.reset()
        }
        break
    }
  }

  draw(ctx) {
    if (this.opacity <= 0) return
    
    ctx.save()
    ctx.globalAlpha = this.opacity * props.intensity
    
    const fontSize = this.size + this.inkSpread
    
    ctx.font = `${fontSize}px "KaiTi", "STKaiti", "SimSun", serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    
    if (this.phase === 'writing' && this.writeProgress < 1) {
      ctx.shadowBlur = 8 * this.writeProgress
      ctx.shadowColor = 'rgba(26, 26, 26, 0.3)'
      
      const strokeOpacity = Math.min(1, this.writeProgress * 2)
      ctx.strokeStyle = `rgba(26, 26, 26, ${strokeOpacity * 0.8})`
      ctx.lineWidth = 1.5 * this.brushPressure
      ctx.strokeText(this.char, this.x, this.y)
      
      if (this.writeProgress > 0.3) {
        const fillOpacity = (this.writeProgress - 0.3) / 0.7
        ctx.fillStyle = `rgba(26, 26, 26, ${fillOpacity * 0.9})`
        ctx.fillText(this.char, this.x, this.y)
      }
    } else {
      ctx.shadowBlur = 3
      ctx.shadowColor = 'rgba(26, 26, 26, 0.2)'
      ctx.fillStyle = '#1a1a1a'
      ctx.fillText(this.char, this.x, this.y)
      
      if (this.inkSpread > 0.5) {
        ctx.globalAlpha = this.opacity * props.intensity * 0.3
        ctx.font = `${fontSize + 2}px "KaiTi", "STKaiti", "SimSun", serif`
        ctx.fillStyle = '#1a1a1a'
        ctx.fillText(this.char, this.x, this.y)
      }
    }
    
    ctx.restore()
  }
}

class InkSplash {
  constructor(canvas) {
    this.canvas = canvas
    this.reset()
  }

  reset() {
    this.x = Math.random() * this.canvas.width
    this.y = Math.random() * this.canvas.height
    this.radius = 1 + Math.random() * 3
    this.maxRadius = 5 + Math.random() * 15
    this.opacity = 0.1 + Math.random() * 0.2
    this.growing = true
    this.speed = 0.2 + Math.random() * 0.5
  }

  update() {
    if (this.growing) {
      this.radius += this.speed * 0.3
      if (this.radius >= this.maxRadius) {
        this.growing = false
      }
    } else {
      this.opacity -= 0.002
      if (this.opacity <= 0) {
        this.reset()
      }
    }
  }

  draw(ctx) {
    if (this.opacity <= 0) return
    
    ctx.save()
    ctx.globalAlpha = this.opacity * props.intensity
    
    const gradient = ctx.createRadialGradient(
      this.x, this.y, 0,
      this.x, this.y, this.radius
    )
    gradient.addColorStop(0, 'rgba(26, 26, 26, 0.6)')
    gradient.addColorStop(0.5, 'rgba(26, 26, 26, 0.2)')
    gradient.addColorStop(1, 'rgba(26, 26, 26, 0)')
    
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

let inkSplashes = []

const initCanvas = () => {
  if (!canvasRef.value || !containerRef.value) return
  
  const canvas = canvasRef.value
  const container = containerRef.value
  
  canvas.width = container.offsetWidth
  canvas.height = container.offsetHeight
  
  ctx = canvas.getContext('2d')
  
  inkChars = []
  inkSplashes = []
  
  for (let i = 0; i < 12; i++) {
    const char = new InkCharacter(canvas)
    char.writeProgress = 1
    char.phase = 'displaying'
    char.opacity = char.maxOpacity
    inkChars.push(char)
  }
  
  for (let i = 0; i < 8; i++) {
    const char = new InkCharacter(canvas)
    inkChars.push(char)
  }
  
  for (let i = 0; i < 20; i++) {
    inkSplashes.push(new InkSplash(canvas))
  }
}

const animate = () => {
  if (!ctx || !canvasRef.value) return
  
  ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height)
  
  if (props.active) {
    inkSplashes.forEach(splash => {
      splash.update()
      splash.draw(ctx)
    })
    
    inkChars.forEach(char => {
      char.update()
      char.draw(ctx)
    })
  }
  
  animationId = requestAnimationFrame(animate)
}

const updatePoem = () => {
  currentPoem.value = inkService.getRandomPoem()
}

const handleResize = () => {
  initCanvas()
}

watch(() => props.active, (active) => {
  if (active) {
    updatePoem()
    initCanvas()
  }
})

onMounted(() => {
  initCanvas()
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
.ink-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 5;
  overflow: hidden;
}

.ink-layer {
  width: 100%;
  height: 100%;
}

.poem-overlay {
  position: absolute;
  bottom: 100px;
  left: 30px;
  text-align: left;
  padding: 20px;
  background: rgba(248, 244, 235, 0.95);
  border-radius: 10px;
  border: 2px solid rgba(139, 69, 19, 0.4);
  max-width: 280px;
  box-shadow: 0 4px 20px rgba(139, 69, 19, 0.25);
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.poem-text {
  font-family: 'KaiTi', 'STKaiti', serif;
  font-size: 18px;
  color: #1a1a1a;
  margin: 0;
  line-height: 1.8;
  letter-spacing: 3px;
}

.poem-author {
  font-family: 'KaiTi', 'STKaiti', serif;
  font-size: 14px;
  color: #5a4a3a;
  margin: 12px 0 0 0;
}
</style>
