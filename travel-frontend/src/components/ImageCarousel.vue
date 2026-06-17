<template>
  <div class="carousel">
    <button class="carousel-btn prev" @click="prev">
      <div class="seal">
        <span class="seal-text">‹</span>
      </div>
    </button>
    <div class="carousel-image">
      <img :src="currentImage" :alt="product.name" />
    </div>
    <button class="carousel-btn next" @click="next">
      <div class="seal">
        <span class="seal-text">›</span>
      </div>
    </button>
    <div class="dots">
      <span v-for="(_, idx) in product.images" :key="idx"
            :class="{ active: idx === currentIndex }"
            @click="currentIndex = idx"></span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
const props = defineProps(['product']);
const currentIndex = ref(0);
const currentImage = computed(() => props.product.images?.[currentIndex.value] || '/default.jpg');
const prev = () => { if (props.product.images) currentIndex.value = (currentIndex.value - 1 + props.product.images.length) % props.product.images.length; };
const next = () => { if (props.product.images) currentIndex.value = (currentIndex.value + 1) % props.product.images.length; };
</script>

<style scoped>
.carousel { display: flex; align-items: center; justify-content: center; gap: 20px; position: relative; }
.carousel-image { flex: 1; height: 400px; display: flex; align-items: center; justify-content: center; border: 1.5px solid #E60000; background: rgba(0,0,0,0.2); border-radius: 12px; }
.carousel-image img { max-width: 100%; max-height: 100%; object-fit: contain; }
.carousel-btn { width: 80px; height: 80px; background: transparent; border: none; cursor: pointer; transition: 0.2s; display: flex; align-items: center; justify-content: center; }
.carousel-btn:hover .seal {
  transform: scale(1.1);
  box-shadow: 0 0 20px rgba(230, 0, 0, 0.5);
}
.carousel-btn:active .seal {
  transform: scale(0.95);
}
.seal {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 2px solid #E60000;
  background: rgba(230, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: all 0.3s ease;
}
.seal::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 60px;
  border: 1px solid #E60000;
  border-radius: 50%;
  opacity: 0.6;
}
.seal-text {
  font-size: 32px;
  font-weight: bold;
  color: #E60000;
  position: relative;
  z-index: 1;
}
.dots { position: absolute; bottom: -30px; left: 50%; transform: translateX(-50%); display: flex; gap: 12px; }
.dots span { width: 10px; height: 10px; border-radius: 50%; border: 1px solid #E60000; background: transparent; cursor: pointer; }
.dots span.active { background: #E60000; }
</style>