<template>
  <div class="card-container">
    <AttractionCard
      v-for="product in products"
      :key="product.id || product.slug"
      :product="product"
      :show-price="true"
      :show-rating="true"
    />
  </div>
</template>

<script setup>
import { defineProps } from 'vue';
import AttractionCard from './AttractionCard.vue';

const props = defineProps({
  products: {
    type: Array,
    required: true
  }
});
</script>

<style scoped>
/* 卡片矩阵布局 */
.card-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
  padding: 20px 0;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .card-container {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 16px;
    padding: 16px 0;
  }
}

@media (max-width: 480px) {
  .card-container {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}
</style>
