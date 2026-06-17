<template>
  <Teleport to="body">
    <div v-if="visible" class="taihe-hall-3d-modal" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>3D太和殿</h2>
          <button class="close-btn" @click="closeModal">×</button>
        </div>
        <div class="modal-body">
          <div v-if="loading" class="loading-container">
            <div class="loading-progress">
              <div class="loading-bar" :style="{ width: loadingProgress + '%' }"></div>
            </div>
            <p>{{ loadingText }}</p>
          </div>
          <div v-else-if="error" class="error-container">
            <p>{{ error }}</p>
            <button class="retry-btn" @click="initScene">重试</button>
          </div>
          <div v-else class="canvas-container">
            <canvas ref="canvasRef"></canvas>
            <div class="controls">
              <button class="control-btn" @click="resetCamera">重置视角</button>
              <div class="instructions">
                <p>拖拽：旋转模型</p>
                <p>滚轮：缩放模型</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:visible']);

const canvasRef = ref(null);
const loading = ref(false);
const loadingProgress = ref(0);
const loadingText = ref('加载中...');
const error = ref(null);

let scene = null;
let camera = null;
let renderer = null;
let controls = null;
let model = null;
let animationId = null;

const closeModal = () => {
  emit('update:visible', false);
};

const resetCamera = () => {
  if (camera && controls) {
    camera.position.set(0, 5, 10);
    controls.reset();
  }
};

const initScene = () => {
  if (!canvasRef.value) return;
  
  loading.value = true;
  error.value = null;
  loadingProgress.value = 0;
  loadingText.value = '初始化场景...';
  
  // 创建场景
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf0f0f0);
  
  // 创建相机
  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 5, 10);
  
  // 创建渲染器
  renderer = new THREE.WebGLRenderer({ 
    canvas: canvasRef.value, 
    antialias: true 
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  
  // 添加光源
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambientLight);
  
  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(1, 10, 5);
  scene.add(directionalLight);
  
  // 添加控制器
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 2;
  controls.maxDistance = 30;
  controls.maxPolarAngle = Math.PI / 2;
  
  // 创建简单的3D模型（立方体）用于测试
  loadingText.value = '创建模型...';
  
  // 创建一个立方体作为测试模型
  const geometry = new THREE.BoxGeometry(2, 2, 2);
  const material = new THREE.MeshStandardMaterial({
    color: 0x0077ff,
    metalness: 0.7,
    roughness: 0.2
  });
  model = new THREE.Mesh(geometry, material);
  scene.add(model);
  
  // 为了模拟加载过程，添加一个延迟
  setTimeout(() => {
    loading.value = false;
    loadingText.value = '加载完成';
    // 开始渲染
    animate();
  }, 1000);
};

const animate = () => {
  animationId = requestAnimationFrame(animate);
  
  if (controls) {
    controls.update();
  }
  
  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
};

const handleResize = () => {
  if (camera && renderer) {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
};

const disposeScene = () => {
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
  
  if (renderer) {
    renderer.dispose();
  }
  
  if (controls) {
    controls.dispose();
  }
  
  if (model) {
    model.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        if (Array.isArray(object.material)) {
          object.material.forEach(material => material.dispose());
        } else {
          object.material.dispose();
        }
      }
    });
  }
  
  scene = null;
  camera = null;
  renderer = null;
  controls = null;
  model = null;
  animationId = null;
};

// 监听visible属性变化
watch(() => props.visible, (newValue) => {
  if (newValue) {
    setTimeout(() => {
      initScene();
    }, 100);
  } else {
    disposeScene();
  }
});

onMounted(() => {
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  disposeScene();
});
</script>

<style scoped>
.taihe-hall-3d-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.modal-header h2 {
  color: white;
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  color: white;
  font-size: 32px;
  cursor: pointer;
  transition: all 0.2s;
}

.close-btn:hover {
  transform: scale(1.1);
  color: #ff6600;
}

.modal-body {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.canvas-container {
  width: 100%;
  height: 100%;
  position: relative;
}

.canvas-container canvas {
  width: 100%;
  height: 100%;
}

.controls {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  z-index: 10;
}

.control-btn {
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  color: white;
  cursor: pointer;
  transition: all 0.3s;
}

.control-btn:hover {
  background: rgba(255, 102, 0, 0.3);
  border-color: #ff6600;
}

.instructions {
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
  padding: 10px 15px;
  border-radius: 8px;
  color: white;
  font-size: 14px;
  text-align: center;
}

.instructions p {
  margin: 5px 0;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  color: white;
}

.loading-progress {
  width: 300px;
  height: 10px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 5px;
  overflow: hidden;
}

.loading-bar {
  height: 100%;
  background: linear-gradient(90deg, #ff6600, #ff9900);
  transition: width 0.3s ease;
}

.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  color: white;
}

.retry-btn {
  padding: 10px 20px;
  background: rgba(255, 102, 0, 0.8);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  transition: all 0.3s;
}

.retry-btn:hover {
  background: rgba(255, 102, 0, 1);
  transform: scale(1.05);
}
</style>