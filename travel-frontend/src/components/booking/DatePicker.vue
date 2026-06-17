<template>
  <div class="date-picker-wrapper">
    <div class="date-picker-header">
      <button class="nav-btn" @click="prevMonth">&lt;</button>
      <span class="current-month">{{ currentYear }}年{{ currentMonth + 1 }}月</span>
      <button class="nav-btn" @click="nextMonth">&gt;</button>
    </div>
    
    <div class="weekdays">
      <span v-for="day in weekdays" :key="day" class="weekday">{{ day }}</span>
    </div>
    
    <div class="days-grid">
      <div 
        v-for="(day, index) in days" 
        :key="index"
        class="day-cell"
        :class="{
          'empty': !day.date,
          'disabled': day.disabled,
          'selected': day.selected,
          'today': day.isToday,
          'available': day.available,
          'low-stock': day.lowStock
        }"
        @click="selectDate(day)"
      >
        <span v-if="day.date" class="day-number">{{ day.date }}</span>
        <span v-if="day.available && day.stock !== null" class="stock-info">
          {{ day.stock }}
        </span>
      </div>
    </div>
    
    <div class="date-picker-legend">
      <span class="legend-item">
        <span class="legend-dot available"></span> 可预订
      </span>
      <span class="legend-item">
        <span class="legend-dot low-stock"></span> 库存紧张
      </span>
      <span class="legend-item">
        <span class="legend-dot disabled"></span> 不可订
      </span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import api from '../../api/index.js'

const props = defineProps({
  itemType: {
    type: String,
    required: true
  },
  itemId: {
    type: [Number, String],
    required: true
  },
  modelValue: {
    type: Date,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'select'])

const weekdays = ['日', '一', '二', '三', '四', '五', '六']
const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth())
const inventoryData = ref({})
const loading = ref(false)

const days = computed(() => {
  const result = []
  const firstDay = new Date(currentYear.value, currentMonth.value, 1)
  const lastDay = new Date(currentYear.value, currentMonth.value + 1, 0)
  const startDay = firstDay.getDay()
  
  for (let i = 0; i < startDay; i++) {
    result.push({ date: null, disabled: true })
  }
  
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(currentYear.value, currentMonth.value, d)
    const dateStr = formatDateStr(date)
    const inventory = inventoryData.value[dateStr]
    
    const isPast = date < today
    const hasStock = inventory && inventory.availableStock > 0
    const lowStock = inventory && inventory.availableStock > 0 && inventory.availableStock <= 10
    
    result.push({
      date: d,
      fullDate: date,
      dateStr: dateStr,
      disabled: isPast || (inventory && inventory.availableStock === 0),
      selected: props.modelValue && formatDateStr(props.modelValue) === dateStr,
      isToday: date.getTime() === today.getTime(),
      available: !isPast && hasStock,
      lowStock: !isPast && lowStock,
      stock: inventory ? inventory.availableStock : null,
      price: inventory ? inventory.price : null
    })
  }
  
  return result
})

const formatDateStr = (date) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const prevMonth = () => {
  if (currentMonth.value === 0) {
    currentMonth.value = 11
    currentYear.value--
  } else {
    currentMonth.value--
  }
  fetchInventory()
}

const nextMonth = () => {
  if (currentMonth.value === 11) {
    currentMonth.value = 0
    currentYear.value++
  } else {
    currentMonth.value++
  }
  fetchInventory()
}

const selectDate = (day) => {
  if (day.disabled || !day.date) return
  emit('update:modelValue', day.fullDate)
  emit('select', {
    date: day.fullDate,
    dateStr: day.dateStr,
    stock: day.stock,
    price: day.price
  })
}

const fetchInventory = async () => {
  loading.value = true
  try {
    const startDate = new Date(currentYear.value, currentMonth.value, 1)
    const endDate = new Date(currentYear.value, currentMonth.value + 1, 0)
    
    const response = await api.get(`/booking/available-dates`, {
      params: {
        itemType: props.itemType,
        itemId: props.itemId,
        startDate: formatDateStr(startDate),
        endDate: formatDateStr(endDate)
      }
    })
    
    if (response.data.success) {
      const data = {}
      response.data.data.forEach(item => {
        data[item.date] = {
          availableStock: item.availableStock,
          price: item.price
        }
      })
      inventoryData.value = data
    }
  } catch (e) {
    console.error('获取库存失败:', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchInventory()
})

watch([() => props.itemType, () => props.itemId], () => {
  fetchInventory()
})
</script>

<style scoped>
.date-picker-wrapper {
  background: white;
  border: 1px solid #eee;
  border-radius: 12px;
  padding: 16px;
  max-width: 350px;
}

.date-picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.nav-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: #f5f5f5;
  border-radius: 50%;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s;
}

.nav-btn:hover {
  background: #eee;
}

.current-month {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  margin-bottom: 8px;
}

.weekday {
  text-align: center;
  font-size: 12px;
  color: #999;
  padding: 8px 0;
}

.days-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.day-cell {
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.day-cell.empty {
  cursor: default;
}

.day-cell.disabled {
  color: #ccc;
  cursor: not-allowed;
}

.day-cell.today {
  border: 1px solid #4ecdc4;
}

.day-cell.selected {
  background: #4ecdc4;
  color: white;
}

.day-cell.available:hover:not(.selected) {
  background: #e8f8f7;
}

.day-cell.low-stock {
  background: #fff3e0;
}

.day-number {
  font-size: 14px;
  font-weight: 500;
}

.stock-info {
  font-size: 10px;
  color: #999;
  margin-top: 2px;
}

.day-cell.selected .stock-info {
  color: rgba(255, 255, 255, 0.8);
}

.date-picker-legend {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid #eee;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #666;
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.legend-dot.available {
  background: #4ecdc4;
}

.legend-dot.low-stock {
  background: #ff9800;
}

.legend-dot.disabled {
  background: #ccc;
}
</style>
