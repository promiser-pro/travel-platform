<template>
  <div class="earth-preview" @click="goToFullScreen">
    <div ref="container" class="earth-container"></div>
    <div class="earth-overlay">
      <h3>3D动态地球</h3>
      <p>点击进入全屏交互体验</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import * as THREE from 'three'

const container = ref(null)
const router = useRouter()

let scene, camera, renderer, earth, stars

const goToFullScreen = () => {
  router.push('/earth-3d')
}

const initThree = () => {
  // 创建场景
  scene = new THREE.Scene()
  
  // 创建相机
  const width = container.value.clientWidth
  const height = container.value.clientHeight
  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
  camera.position.z = 3
  
  // 创建渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(width, height)
  renderer.setPixelRatio(window.devicePixelRatio)
  container.value.appendChild(renderer.domElement)
  
  // 添加环境光
  const ambientLight = new THREE.AmbientLight(0x404040, 0.5)
  scene.add(ambientLight)
  
  // 添加定向光
  const directionalLight = new THREE.DirectionalLight(0xffffff, 1)
  directionalLight.position.set(5, 3, 5)
  scene.add(directionalLight)
  
  // 加载地球纹理
  const loader = new THREE.TextureLoader()
  const earthMap = loader.load('https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg')
  
  // 创建地球
  const earthGeometry = new THREE.SphereGeometry(0.9, 64, 64)
  const earthMaterial = new THREE.MeshPhongMaterial({ map: earthMap })
  earth = new THREE.Mesh(earthGeometry, earthMaterial)
  scene.add(earth)
  
  // 添加星空
  createStars()
  
  // 添加窗口大小调整事件
  window.addEventListener('resize', onWindowResize)
  
  // 开始动画循环
  animate()
}

const createStars = () => {
  const starsGeometry = new THREE.BufferGeometry()
  const starsCount = 500
  const starsPositions = new Float32Array(starsCount * 3)
  
  for (let i = 0; i < starsCount; i++) {
    starsPositions[i * 3] = (Math.random() - 0.5) * 10
    starsPositions[i * 3 + 1] = (Math.random() - 0.5) * 10
    starsPositions[i * 3 + 2] = (Math.random() - 0.5) * 10
  }
  
  starsGeometry.setAttribute('position', new THREE.BufferAttribute(starsPositions, 3))
  
  const starsMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.02
  })
  
  stars = new THREE.Points(starsGeometry, starsMaterial)
  scene.add(stars)
}

const onWindowResize = () => {
  const width = container.value.clientWidth
  const height = container.value.clientHeight
  
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  
  renderer.setSize(width, height)
}

const animate = () => {
  requestAnimationFrame(animate)
  
  // 地球自转
  if (earth) {
    earth.rotation.y += 0.003
  }
  
  // 星空旋转
  if (stars) {
    stars.rotation.y += 0.0005
  }
  
  // 渲染场景
  renderer.render(scene, camera)
}

onMounted(() => {
  // 检测WebGL支持
  if (!window.WebGLRenderingContext) {
    return
  }
  
  initThree()
})

onBeforeUnmount(() => {
  // 清理资源
  window.removeEventListener('resize', onWindowResize)
  
  if (container.value && renderer) {
    container.value.removeChild(renderer.domElement)
  }
  
  // 停止动画
  cancelAnimationFrame(animate)
})
</script>

<style scoped>
.earth-preview {
  position: relative;
  width: 100%;
  height: 300px;
  cursor: pointer;
  overflow: hidden;
  background: radial-gradient(ellipse at bottom, #1b2735 0%, #090a0f 100%);
  transition: all 0.3s ease;
}

.earth-preview:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.earth-container {
  width: 100%;
  height: 100%;
}

.earth-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: rgba(0, 0, 0, 0.3);
  color: white;
  backdrop-filter: blur(5px);
  transition: all 0.3s ease;
}

.earth-preview:hover .earth-overlay {
  background: rgba(0, 0, 0, 0.1);
}

.earth-overlay h3 {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 10px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.earth-overlay p {
  font-size: 14px;
  opacity: 0.8;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .earth-preview {
    height: 250px;
  }
  
  .earth-overlay h3 {
    font-size: 20px;
  }
  
  .earth-overlay p {
    font-size: 12px;
  }
}
</style>