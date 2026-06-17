<template>
  <Teleport to="body">
    <div v-if="visible" class="modal-3d" @click.self="close">
      <div class="modal-content">
        <h3 class="modal-title">3D预览</h3>
        <div class="canvas-container">
          <canvas ref="canvas"></canvas>
          <div v-if="loading" class="loading-overlay">
            <div class="loading-spinner"></div>
            <p>加载中...</p>
          </div>
          <div v-if="error" class="error-overlay">
            <p>3D模型加载失败</p>
            <button @click="retry" class="retry-btn">重试</button>
          </div>
        </div>
        <div class="modal-actions">
          <button @click="close" class="close-btn">关闭</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  imageUrl: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update:visible']);

const canvas = ref(null);
const loading = ref(false);
const error = ref(false);

let scene, camera, renderer, controls, cube;
let animationId;

const close = () => {
  emit('update:visible', false);
  cleanup();
};

const retry = () => {
  error.value = false;
  initThree();
};

const initThree = async () => {
  if (!canvas.value || !props.visible) return;
  
  loading.value = true;
  error.value = false;
  
  try {
    // 动态加载Three.js和OrbitControls
    const THREE = await import('three');
    const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');
    
    // 初始化场景
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a120b);
    
    // 初始化相机
    const canvasWidth = canvas.value.clientWidth;
    const canvasHeight = canvas.value.clientHeight;
    camera = new THREE.PerspectiveCamera(45, canvasWidth / canvasHeight, 0.1, 1000);
    camera.position.set(2, 2, 3);
    camera.lookAt(0, 0, 0);
    
    // 初始化渲染器
    renderer = new THREE.WebGLRenderer({
      canvas: canvas.value,
      antialias: true
    });
    renderer.setSize(canvasWidth, canvasHeight);
    
    // 添加控制器
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    // 添加灯光
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(1, 2, 1);
    scene.add(directionalLight);
    
    // 创建立方体
    const geometry = new THREE.BoxGeometry(1.2, 1.2, 1.2);
    
    let material;
    if (props.imageUrl) {
      try {
        const textureLoader = new THREE.TextureLoader();
        const texture = await new Promise((resolve, reject) => {
          textureLoader.load(
            props.imageUrl,
            resolve,
            undefined,
            reject
          );
        });
        material = new THREE.MeshStandardMaterial({ map: texture });
      } catch (err) {
        console.error('纹理加载失败:', err);
        material = new THREE.MeshStandardMaterial({ color: 0xff9a9e });
      }
    } else {
      material = new THREE.MeshStandardMaterial({ color: 0xff9a9e });
    }
    
    cube = new THREE.Mesh(geometry, material);
    scene.add(cube);
    
    // 开始动画
    animate();
  } catch (err) {
    console.error('3D初始化失败:', err);
    error.value = true;
  } finally {
    loading.value = false;
  }
};

const animate = () => {
  if (!renderer || !scene || !camera) return;
  
  animationId = requestAnimationFrame(animate);
  
  if (controls) {
    controls.update();
  }
  
  if (cube) {
    cube.rotation.x += 0.005;
    cube.rotation.y += 0.01;
  }
  
  renderer.render(scene, camera);
};

const cleanup = () => {
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
  
  if (renderer) {
    renderer.dispose();
  }
  
  if (cube) {
    if (cube.material.map) {
      cube.material.map.dispose();
    }
    cube.geometry.dispose();
    cube.material.dispose();
  }
  
  scene = null;
  camera = null;
  renderer = null;
  controls = null;
  cube = null;
};

watch(() => props.visible, (val) => {
  if (val) {
    // 延迟初始化，确保DOM已更新
    setTimeout(initThree, 100);
  } else {
    cleanup();
  }
});

onUnmounted(() => {
  cleanup();
});
</script>

<style scoped>
.modal-3d {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal-content {
  background: rgba(30, 20, 15, 0.95);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 30px;
  width: 90%;
  max-width: 600px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.modal-title {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 20px;
  text-align: center;
}

.canvas-container {
  position: relative;
  width: 100%;
  height: 400px;
  margin-bottom: 20px;
  border-radius: 12px;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.5);
}

.loading-overlay,
.error-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 200, 150, 0.3);
  border-top: 4px solid #ff9a9e;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-overlay p {
  margin-bottom: 20px;
  font-size: 16px;
}

.retry-btn {
  background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
  color: #333;
  border: none;
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.retry-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(255, 150, 100, 0.3);
}

.modal-actions {
  display: flex;
  justify-content: center;
}

.close-btn {
  background: rgba(255, 200, 150, 0.2);
  color: #fff;
  border: 1px solid rgba(255, 200, 150, 0.5);
  border-radius: 8px;
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 200, 150, 0.3);
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .modal-content {
    width: 95%;
    padding: 20px;
  }
  
  .canvas-container {
    height: 300px;
  }
}
</style>