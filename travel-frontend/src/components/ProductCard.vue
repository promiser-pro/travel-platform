<template>
  <LineStyleProductCard
    :product="product"
    :type="productType"
    :hoverable="true"
    :show-price="true"
    :show-rating="false"
  />
</template>

<script>
import LineStyleProductCard from './product/LineStyleProductCard.vue';

export default {
  name: 'ProductCard',
  components: {
    LineStyleProductCard
  },
  props: {
    product: {
      type: Object,
      required: true
    }
  },
  computed: {
    productType() {
      return this.product.product_type || this.product.type || 'attraction';
    }
  }
};
</script>
