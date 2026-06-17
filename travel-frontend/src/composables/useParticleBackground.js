import { ref, onMounted, onUnmounted } from 'vue'

export function useParticleBackground() {
  const canvasRef = ref(null)
  const particles = ref([])
  const animationId = ref(null)
  const isRunning = ref(false)

  // 初始化粒子
  const initParticles = (canvas) => {
    const particleCount = window.innerWidth > 768 ? 80 : 30
    particles.value = []

    for (let i = 0; i < particleCount; i++) {
      particles.value.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 3 + 1,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        color: `rgba(255, ${Math.floor(Math.random() * 100 + 150)}, ${Math.floor(Math.random() * 50 + 100)}, ${Math.random() * 0.5 + 0.3})`
      })
    }
  }

  // 绘制粒子
  const drawParticles = (canvas, ctx) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    particles.value.forEach(particle => {
      // 更新位置
      particle.x += particle.speedX
      particle.y += particle.speedY

      // 边界检查
      if (particle.x < 0 || particle.x > canvas.width) {
        particle.speedX *= -1
      }
      if (particle.y < 0 || particle.y > canvas.height) {
        particle.speedY *= -1
      }

      // 绘制粒子
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
      ctx.fillStyle = particle.color
      ctx.fill()
    })
  }

  // 鼠标交互
  const handleMouseMove = (e, canvas) => {
    const rect = canvas.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    particles.value.forEach(particle => {
      const dx = particle.x - mouseX
      const dy = particle.y - mouseY
      const distance = Math.sqrt(dx * dx + dy * dy)

      if (distance < 100) {
        const force = (100 - distance) / 100
        const angle = Math.atan2(dy, dx)
        particle.x += Math.cos(angle) * force * 2
        particle.y += Math.sin(angle) * force * 2
      }
    })
  }

  // 动画循环
  const animate = (canvas, ctx) => {
    drawParticles(canvas, ctx)
    animationId.value = requestAnimationFrame(() => animate(canvas, ctx))
  }

  // 启动粒子系统
  const startParticles = () => {
    const canvas = canvasRef.value
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    initParticles(canvas)
    animate(canvas, ctx)
    isRunning.value = true

    // 鼠标交互
    const handleMouse = (e) => handleMouseMove(e, canvas)
    window.addEventListener('mousemove', handleMouse)

    // 窗口 resize
    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    // 清理函数
    return () => {
      window.removeEventListener('mousemove', handleMouse)
      window.removeEventListener('resize', handleResize)
    }
  }

  // 停止粒子系统
  const stopParticles = () => {
    if (animationId.value) {
      cancelAnimationFrame(animationId.value)
      animationId.value = null
    }
    isRunning.value = false
  }

  onMounted(() => {
    startParticles()
  })

  onUnmounted(() => {
    stopParticles()
  })

  return {
    canvasRef,
    isRunning,
    startParticles,
    stopParticles
  }
}