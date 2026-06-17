<template>
  <div class="route-input-panel">
    <div class="panel-header">
      <h3>🗺️ 智能路线规划</h3>
      <button class="close-btn" @click="$emit('close')">×</button>
    </div>
    
    <div class="panel-body">
      <div class="form-group">
        <label>出发城市</label>
        <select v-model="formData.startCity" class="form-select">
          <option value="">请选择出发城市</option>
          <option v-for="city in cities" :key="city.name" :value="city.name">
            {{ city.name }}
          </option>
        </select>
      </div>
      
      <div class="form-row">
        <div class="form-group">
          <label>旅行天数</label>
          <div class="number-input">
            <button @click="formData.days = Math.max(1, formData.days - 1)">-</button>
            <span>{{ formData.days }}天</span>
            <button @click="formData.days = Math.min(30, formData.days + 1)">+</button>
          </div>
        </div>
        
        <div class="form-group">
          <label>预算金额</label>
          <div class="number-input">
            <button @click="formData.budget = Math.max(100, formData.budget - 500)">-</button>
            <span>¥{{ formData.budget }}</span>
            <button @click="formData.budget = Math.min(50000, formData.budget + 500)">+</button>
          </div>
        </div>
      </div>
      
      <div class="form-group">
        <label>兴趣偏好</label>
        <div class="tag-group">
          <button 
            v-for="tag in interestTags" 
            :key="tag.value"
            :class="['tag-btn', { active: formData.interests.includes(tag.value) }]"
            @click="toggleInterest(tag.value)"
          >
            {{ tag.icon }} {{ tag.label }}
          </button>
        </div>
      </div>
      
      <div class="form-group">
        <label>交通偏好</label>
        <div class="radio-group">
          <label 
            v-for="pref in transportPreferences" 
            :key="pref.value"
            :class="['radio-btn', { active: formData.transportPreference === pref.value }]"
          >
            <input 
              type="radio" 
              :value="pref.value" 
              v-model="formData.transportPreference"
            />
            {{ pref.label }}
          </label>
        </div>
      </div>
      
      <div class="form-group">
        <label>旅行风格</label>
        <div class="radio-group">
          <label 
            v-for="style in travelStyles" 
            :key="style.value"
            :class="['radio-btn', { active: formData.travelStyle === style.value }]"
          >
            <input 
              type="radio" 
              :value="style.value" 
              v-model="formData.travelStyle"
            />
            {{ style.label }}
          </label>
        </div>
      </div>
    </div>
    
    <div class="panel-footer">
      <button class="btn-secondary" @click="resetForm">重置</button>
      <button class="btn-primary" @click="generateRoute" :disabled="!canGenerate">
        🚀 开始规划路线
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import routeService from '@/services/routeService'

const emit = defineEmits(['close', 'generate'])

const cities = routeService.CITIES
const interestTags = routeService.INTEREST_TAGS
const transportPreferences = routeService.TRANSPORT_PREFERENCES
const travelStyles = routeService.TRAVEL_STYLES

const formData = ref({
  startCity: '',
  days: 3,
  budget: 2000,
  interests: [],
  transportPreference: 'any',
  travelStyle: 'explore'
})

const canGenerate = computed(() => {
  return formData.value.startCity && formData.value.days > 0 && formData.value.budget > 0
})

const toggleInterest = (value) => {
  const index = formData.value.interests.indexOf(value)
  if (index > -1) {
    formData.value.interests.splice(index, 1)
  } else {
    formData.value.interests.push(value)
  }
}

const resetForm = () => {
  formData.value = {
    startCity: '',
    days: 3,
    budget: 2000,
    interests: [],
    transportPreference: 'any',
    travelStyle: 'explore'
  }
}

const generateRoute = () => {
  const startCity = cities.find(c => c.name === formData.value.startCity)
  if (!startCity) return
  
  const input = {
    startPoint: {
      name: startCity.name,
      province: startCity.province,
      coordinates: startCity.coordinates
    },
    days: formData.value.days,
    budget: formData.value.budget,
    interests: formData.value.interests,
    transportPreference: formData.value.transportPreference,
    travelStyle: formData.value.travelStyle
  }
  
  const route = routeService.generateRoute(input)
  if (route) {
    emit('generate', route)
  }
}
</script>

<style scoped>
.route-input-panel {
  width: 320px;
  background: rgba(20, 30, 50, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  border: 1px solid rgba(58, 158, 255, 0.3);
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: linear-gradient(135deg, rgba(58, 158, 255, 0.2), rgba(42, 126, 223, 0.1));
  border-bottom: 1px solid rgba(58, 158, 255, 0.2);
}

.panel-header h3 {
  margin: 0;
  color: #fff;
  font-size: 16px;
}

.close-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  font-size: 20px;
  cursor: pointer;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #fff;
}

.panel-body {
  padding: 20px;
  max-height: 400px;
  overflow-y: auto;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  color: #3a9eff;
  font-size: 13px;
  margin-bottom: 8px;
}

.form-row {
  display: flex;
  gap: 15px;
}

.form-row .form-group {
  flex: 1;
}

.form-select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid rgba(58, 158, 255, 0.3);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  font-size: 14px;
  outline: none;
  cursor: pointer;
}

.form-select:focus {
  border-color: #3a9eff;
}

.number-input {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border: 1px solid rgba(58, 158, 255, 0.3);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
}

.number-input button {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 50%;
  background: rgba(58, 158, 255, 0.2);
  color: #fff;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.number-input button:hover {
  background: rgba(58, 158, 255, 0.4);
}

.number-input span {
  color: #fff;
  font-size: 14px;
  font-weight: 500;
}

.tag-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-btn {
  padding: 6px 12px;
  border: 1px solid rgba(58, 158, 255, 0.3);
  border-radius: 15px;
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.tag-btn:hover {
  border-color: #3a9eff;
  color: #fff;
}

.tag-btn.active {
  background: rgba(58, 158, 255, 0.3);
  border-color: #3a9eff;
  color: #fff;
}

.radio-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.radio-btn {
  padding: 8px 14px;
  border: 1px solid rgba(58, 158, 255, 0.3);
  border-radius: 8px;
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.radio-btn input {
  display: none;
}

.radio-btn:hover {
  border-color: #3a9eff;
  color: #fff;
}

.radio-btn.active {
  background: rgba(58, 158, 255, 0.3);
  border-color: #3a9eff;
  color: #fff;
}

.panel-footer {
  display: flex;
  gap: 10px;
  padding: 15px 20px;
  border-top: 1px solid rgba(58, 158, 255, 0.2);
}

.btn-secondary, .btn-primary {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: rgba(255, 255, 255, 0.7);
}

.btn-secondary:hover {
  border-color: #fff;
  color: #fff;
}

.btn-primary {
  background: linear-gradient(135deg, #3a9eff, #2a7edf);
  border: none;
  color: #fff;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(58, 158, 255, 0.4);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
