<template>
  <div class="terrain-map-container">
    <div v-if="loading" class="map-loading">
      <div class="loading-spinner"></div>
      <p>地图加载中...</p>
    </div>
    
    <div v-if="error" class="map-error">
      <p>{{ error }}</p>
      <button class="retry-btn" @click="initMap">重试</button>
    </div>
    
    <div 
      ref="mapContainer" 
      class="map-canvas"
      :style="{ display: error ? 'none' : 'block' }"
    ></div>
    
    <div class="map-controls">
      <button class="control-btn" @click="toggleTerrain" :title="terrainVisible ? '隐藏地形' : '显示地形'">
        🏔️
      </button>
      <button class="control-btn" @click="toggleBuildings" :title="buildingsVisible ? '隐藏建筑' : '显示建筑'">
        🏢
      </button>
      <button class="control-btn" @click="resetView" title="重置视角">
        🎯
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import AMapLoader from '@amap/amap-jsapi-loader';
import AMAP_CONFIG from '@/config/amap';

const props = defineProps({
  center: {
    type: Array,
    default: () => [118.175, 30.133]
  },
  zoom: {
    type: Number,
    default: 10
  },
  pitch: {
    type: Number,
    default: 60
  },
  showTerrain: {
    type: Boolean,
    default: true
  },
  showBuildings: {
    type: Boolean,
    default: true
  }
});

const emit = defineEmits(['mapReady', 'mapError']);

const mapContainer = ref(null);
const map = ref(null);
const AMap = ref(null);
const loading = ref(true);
const error = ref(null);
const terrainLayer = ref(null);
const buildingsLayer = ref(null);
const terrainVisible = ref(props.showTerrain);
const buildingsVisible = ref(props.showBuildings);

const initMap = async () => {
  loading.value = true;
  error.value = null;
  
  if (!AMAP_CONFIG.validateKey()) {
    error.value = '高德地图API密钥未配置';
    loading.value = false;
    emit('mapError', error.value);
    return;
  }
  
  try {
    AMap.value = await AMapLoader.load({
      key: AMAP_CONFIG.key,
      version: '2.0',
      plugins: ['AMap.Scale', 'AMap.ToolBar', 'AMap.ControlBar']
    });
    
    map.value = new AMap.value.Map(mapContainer.value, {
      zoom: props.zoom,
      center: props.center,
      viewMode: '3D',
      pitch: props.pitch,
      rotation: 0,
      mapStyle: 'amap://styles/normal',
      showBuildingBlock: true
    });
    
    map.value.addControl(new AMap.value.Scale());
    map.value.addControl(new AMap.value.ToolBar({
      position: 'RB'
    }));
    
    if (props.showTerrain) {
      addTerrainLayer();
    }
    
    if (props.showBuildings) {
      addBuildingsLayer();
    }
    
    loading.value = false;
    emit('mapReady', map.value);
    console.log('✅ 高德地形地图初始化成功');
    
  } catch (err) {
    loading.value = false;
    error.value = handleMapError(err);
    emit('mapError', error.value);
    console.error('❌ 高德地图初始化失败:', err);
  }
};

const addTerrainLayer = () => {
  if (!AMap.value || !map.value) return;
  
  terrainLayer.value = new AMap.value.TileLayer.Terrain({
    zIndex: 10,
    opacity: 0.8
  });
  map.value.add(terrainLayer.value);
  terrainVisible.value = true;
};

const addBuildingsLayer = () => {
  if (!AMap.value || !map.value) return;
  
  map.value.plugin(['AMap.Buildings'], () => {
    buildingsLayer.value = new AMap.value.Buildings({
      zooms: [14, 20],
      zIndex: 20,
      heightFactor: 1.5
    });
    buildingsLayer.value.setMap(map.value);
    buildingsVisible.value = true;
  });
};

const toggleTerrain = () => {
  if (!terrainLayer.value) {
    addTerrainLayer();
    return;
  }
  
  terrainVisible.value = !terrainVisible.value;
  if (terrainVisible.value) {
    terrainLayer.value.show();
  } else {
    terrainLayer.value.hide();
  }
};

const toggleBuildings = () => {
  if (!buildingsLayer.value) {
    addBuildingsLayer();
    return;
  }
  
  buildingsVisible.value = !buildingsVisible.value;
  if (buildingsVisible.value) {
    buildingsLayer.value.show();
  } else {
    buildingsLayer.value.hide();
  }
};

const resetView = () => {
  if (!map.value) return;
  
  map.value.setZoomAndCenter(props.zoom, props.center, false, 500);
  map.value.setPitch(props.pitch, true, 500);
  map.value.setRotation(0, true, 500);
};

const handleMapError = (err) => {
  const errorMap = {
    'INVALID_USER_KEY': 'API密钥无效，请检查配置',
    'USERKEY_BINDER_BINDER': '域名未授权，请检查白名单配置',
    'USERKEY_PLATNAME_MISMATCH': '平台不匹配，请确认Key类型为Web端',
    'INVALID_USER_SCODE': '安全密钥错误',
    'NETWORK_ERROR': '网络连接失败，请检查网络'
  };
  
  return errorMap[err.code] || `地图加载失败: ${err.message || '未知错误'}`;
};

watch(() => props.center, (newCenter) => {
  if (map.value && newCenter) {
    map.value.setCenter(newCenter);
  }
});

watch(() => props.zoom, (newZoom) => {
  if (map.value) {
    map.value.setZoom(newZoom);
  }
});

onMounted(() => {
  initMap();
});

onUnmounted(() => {
  if (map.value) {
    map.value.destroy();
    map.value = null;
  }
});
</script>

<style scoped>
.terrain-map-container {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 400px;
  border-radius: 12px;
  overflow: hidden;
  background: #1a1a2e;
}

.map-canvas {
  width: 100%;
  height: 100%;
}

.map-loading,
.map-error {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  color: white;
  z-index: 10;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(245, 158, 11, 0.3);
  border-top-color: #f59e0b;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.map-error p {
  margin-bottom: 16px;
  color: #f87171;
}

.retry-btn {
  padding: 8px 24px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  transition: transform 0.2s;
}

.retry-btn:hover {
  transform: scale(1.05);
}

.map-controls {
  position: absolute;
  right: 12px;
  top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 20;
}

.control-btn {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: rgba(30, 20, 15, 0.85);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(245, 158, 11, 0.3);
  color: #f59e0b;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.control-btn:hover {
  background: rgba(245, 158, 11, 0.2);
  border-color: #f59e0b;
  transform: scale(1.1);
}
</style>
