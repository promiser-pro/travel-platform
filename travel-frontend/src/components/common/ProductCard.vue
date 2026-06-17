<template>
  <LineStyleProductCard
    :product="product"
    :type="productType"
    :hoverable="true"
    :show-price="true"
    :show-rating="false"
  />
</template>

<script setup>
import { computed } from 'vue';
import LineStyleProductCard from '../product/LineStyleProductCard.vue';

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
});

const productType = computed(() => {
  return props.product.product_type || props.product.type || 'attraction';
});
</script>
