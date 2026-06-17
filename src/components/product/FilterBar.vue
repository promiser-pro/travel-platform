<template>
  <div class="filter-bar">
    <div class="filter-section">
      <label class="filter-label">城市</label>
      <select v-model="localFilters.city" @change="emitFilters" class="filter-select">
        <option value="">全部城市</option>
        <option v-for="city in cities" :key="city" :value="city">
          {{ city }}
        </option>
      </select>
    </div>
    
    <div class="filter-section">
      <label class="filter-label">价格范围</label>
      <div class="price-range">
        <input 
          type="number" 
          v-model.number="localFilters.priceMin" 
          @change="emitFilters"
          placeholder="最低"
          class="price-input"
        >
        <span class="price-separator">-</span>
        <input 
          type="number" 
          v-model.number="localFilters.priceMax" 
          @change="emitFilters"
          placeholder="最高"
          class="price-input"
        >
      </div>
    </div>
    
    <div class="filter-section">
      <label class="filter-label">评分</label>
      <select v-model="localFilters.rating" @change="emitFilters" class="filter-select">
        <option value="">全部评分</option>
        <option value="4">4分及以上</option>
        <option value="4.5">4.5分及以上</option>
        <option value="5">5分</option>
      </select>
    </div>
    
    <div class="filter-section">
      <label class="filter-label">排序</label>
      <select v-model="localFilters.sort" @change="emitFilters" class="filter-select">
        <option value="default">默认</option>
        <option value="price_asc">价格从低到高</option>
        <option value="price_desc">价格从高到低</option>
        <option value="rating_desc">评分从高到低</option>
      </select>
    </div>
    
    <div class="filter-actions">
      <button @click="resetFilters" class="reset-btn">重置</button>
      <button @click="emitFilters" class="apply-btn">应用</button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';

const props = defineProps({
  filters: {
    type: Object,
    default: () => ({
      city: '',
      priceMin: null,
      priceMax: null,
      rating: '',
      sort: 'default'
    })
  },
  cities: {
    type: Array,
    default: () => ['北京', '上海', '广州', '深圳', '杭州', '成都', '重庆', '西安', '南京', '武汉']
  }
});

const emit = defineEmits(['update:filters']);

const localFilters = ref({ ...props.filters });

watch(() => props.filters, (newFilters) => {
  localFilters.value = { ...newFilters };
}, { deep: true });

const emitFilters = () => {
  emit('update:filters', { ...localFilters.value });
};

const resetFilters = () => {
  localFilters.value = {
    city: '',
    priceMin: null,
    priceMax: null,
    rating: '',
    sort: 'default'
  };
  emitFilters();
};
</script>

<style scoped>
.filter-bar {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  align-items: end;
}

.filter-section {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-label {
  font-size: 0.9rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
}

.filter-select {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 0.75rem;
  color: #fff;
  font-size: 0.9rem;
  transition: all 0.3s ease;
}

.filter-select:focus {
  outline: none;
  border-color: #ff7e5f;
  box-shadow: 0 0 0 2px rgba(255, 126, 95, 0.2);
}

.filter-select option {
  background: #1e140f;
  color: #fff;
}

.price-range {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.price-input {
  flex: 1;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 0.75rem;
  color: #fff;
  font-size: 0.9rem;
  transition: all 0.3s ease;
}

.price-input:focus {
  outline: none;
  border-color: #ff7e5f;
  box-shadow: 0 0 0 2px rgba(255, 126, 95, 0.2);
}

.price-separator {
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.2rem;
}

.filter-actions {
  display: flex;
  gap: 1rem;
  grid-column: 1 / -1;
  justify-content: flex-end;
}

.reset-btn, .apply-btn {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.reset-btn {
  background: transparent;
  border: 1px solid rgba(255, 200, 150, 0.25);
  color: #fff;
}

.reset-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.apply-btn {
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  border: none;
  color: #fff;
}

.apply-btn:hover {
  background: linear-gradient(45deg, #feb47b, #ff7e5f);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

@media (max-width: 768px) {
  .filter-bar {
    padding: 1rem;
    grid-template-columns: 1fr;
  }
  
  .filter-actions {
    grid-column: 1;
  }
}
</style>