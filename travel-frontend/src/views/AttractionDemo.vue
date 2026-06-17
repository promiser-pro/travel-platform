<template>
  <div class="attraction-demo">
    <div class="demo-header">
      <h2>热门景点推荐</h2>
    </div>
    <AttractionCardGrid :products="mockAttractions" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import AttractionCardGrid from '../components/product/AttractionCardGrid.vue';

// 模拟景点数据
const mockAttractions = ref([
  {
    id: 1,
    name: '黄果树瀑布',
    cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangguoshu%20Waterfall%20scenic%20view%2C%20natural%20landscape%2C%20tourism%20photography&image_size=landscape_16_9',
    price: 160,
    price_unit: '元起',
    rating: 4.8,
    review_count: 1247,
    location: '贵州安顺',
    is_hot: true
  },
  {
    id: 2,
    name: '故宫博物院',
    cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Forbidden%20City%20太和殿%20with%20traditional%20Chinese%20architecture%2C%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3',
    price: 80,
    price_unit: '元起',
    rating: 4.9,
    review_count: 5623,
    location: '北京',
    is_hot: true
  },
  {
    id: 3,
    name: '八达岭长城',
    cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20of%20China%2C%20Badaling%20section%2C%20mountain%20landscape&image_size=landscape_16_9',
    price: 40,
    price_unit: '元起',
    rating: 4.7,
    review_count: 3891,
    location: '北京延庆',
    is_hot: true
  },
  {
    id: 4,
    name: '西湖',
    cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%2C%20scenic%20view%2C%20Chinese%20garden%20landscape&image_size=landscape_16_9',
    price: 0,
    price_unit: '免费',
    rating: 4.8,
    review_count: 4567,
    location: '浙江杭州',
    is_hot: true
  },
  {
    id: 5,
    name: '三亚亚龙湾',
    cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Yalong%20Bay%20Sanya%2C%20tropical%20beach%2C%20clear%20blue%20water&image_size=landscape_16_9',
    price: 120,
    price_unit: '元起',
    rating: 4.6,
    review_count: 2345,
    location: '海南三亚',
    is_hot: true
  },
  {
    id: 6,
    name: '九寨沟',
    cover_image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Jiuzhaigou%20Valley%2C%20colorful%20lakes%2C%20mountain%20landscape&image_size=landscape_16_9',
    price: 220,
    price_unit: '元起',
    rating: 4.9,
    review_count: 1892,
    location: '四川阿坝',
    is_hot: true
  }
]);
</script>

<style scoped>
.attraction-demo {
  padding: 40px 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.demo-header {
  margin-bottom: 30px;
  text-align: center;
}

.demo-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #333333;
  margin: 0;
}
</style>
