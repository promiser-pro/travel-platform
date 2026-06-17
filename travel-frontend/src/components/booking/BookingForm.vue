<template>
  <div class="booking-form">
    <h3 class="form-title">预订信息</h3>
    
    <div class="form-section">
      <h4 class="section-title">选择日期</h4>
      <DatePicker 
        :item-type="itemType"
        :item-id="itemId"
        v-model="selectedDate"
        @select="handleDateSelect"
      />
      <div v-if="selectedDateInfo" class="selected-info">
        <span>已选：{{ selectedDateInfo.dateStr }}</span>
        <span v-if="selectedDateInfo.price">价格：¥{{ selectedDateInfo.price }}</span>
      </div>
    </div>
    
    <div class="form-section">
      <h4 class="section-title">人数</h4>
      <div class="people-count">
        <div class="count-item">
          <span class="count-label">成人</span>
          <div class="count-control">
            <button @click="adultCount = Math.max(1, adultCount - 1)">-</button>
            <span>{{ adultCount }}</span>
            <button @click="adultCount++">+</button>
          </div>
        </div>
        <div class="count-item">
          <span class="count-label">儿童</span>
          <div class="count-control">
            <button @click="childCount = Math.max(0, childCount - 1)">-</button>
            <span>{{ childCount }}</span>
            <button @click="childCount++">+</button>
          </div>
        </div>
      </div>
    </div>
    
    <div class="form-section">
      <h4 class="section-title">联系人信息</h4>
      <div class="form-group">
        <label>姓名 <span class="required">*</span></label>
        <input 
          type="text" 
          v-model="contactName" 
          placeholder="请输入联系人姓名"
        />
      </div>
      <div class="form-group">
        <label>手机号 <span class="required">*</span></label>
        <input 
          type="tel" 
          v-model="contactPhone" 
          placeholder="请输入手机号"
        />
      </div>
      <div class="form-group">
        <label>邮箱</label>
        <input 
          type="email" 
          v-model="contactEmail" 
          placeholder="请输入邮箱（选填）"
        />
      </div>
      <div class="form-group">
        <label>备注</label>
        <textarea 
          v-model="remark" 
          placeholder="如有特殊需求请备注"
          rows="3"
        ></textarea>
      </div>
    </div>
    
    <div class="price-summary">
      <div class="summary-row">
        <span>单价</span>
        <span>¥{{ unitPrice }}</span>
      </div>
      <div class="summary-row">
        <span>人数</span>
        <span>{{ adultCount + childCount }}人（成人{{ adultCount }}，儿童{{ childCount }}）</span>
      </div>
      <div class="summary-row total">
        <span>合计</span>
        <span class="total-price">¥{{ totalPrice }}</span>
      </div>
    </div>
    
    <div class="form-actions">
      <button class="btn-secondary" @click="handleCancel">取消</button>
      <button 
        class="btn-primary" 
        :disabled="!canSubmit || submitting"
        @click="handleSubmit"
      >
        {{ submitting ? '提交中...' : '立即预订' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import DatePicker from './DatePicker.vue'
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
  itemName: {
    type: String,
    default: ''
  },
  basePrice: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['success', 'cancel'])

const selectedDate = ref(null)
const selectedDateInfo = ref(null)
const adultCount = ref(1)
const childCount = ref(0)
const contactName = ref('')
const contactPhone = ref('')
const contactEmail = ref('')
const remark = ref('')
const submitting = ref(false)

const unitPrice = computed(() => {
  if (selectedDateInfo.value && selectedDateInfo.value.price) {
    return selectedDateInfo.value.price
  }
  return props.basePrice
})

const totalPrice = computed(() => {
  return unitPrice.value * (adultCount.value + childCount.value)
})

const canSubmit = computed(() => {
  return selectedDate.value && contactName.value && contactPhone.value
})

const handleDateSelect = (info) => {
  selectedDateInfo.value = info
}

const handleSubmit = async () => {
  if (!canSubmit.value || submitting.value) return
  
  submitting.value = true
  try {
    const response = await api.post('/booking/create', {
      itemType: props.itemType,
      itemId: props.itemId,
      visitDate: selectedDateInfo.value.dateStr,
      adultCount: adultCount.value,
      childCount: childCount.value,
      contactName: contactName.value,
      contactPhone: contactPhone.value,
      contactEmail: contactEmail.value,
      remark: remark.value
    })
    
    if (response.data.success) {
      emit('success', response.data.data)
    } else {
      alert(response.data.message || '预订失败')
    }
  } catch (e) {
    alert('预订失败：' + e.message)
  } finally {
    submitting.value = false
  }
}

const handleCancel = () => {
  emit('cancel')
}
</script>

<style scoped>
.booking-form {
  background: white;
  border-radius: 12px;
  padding: 24px;
}

.form-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 20px;
}

.form-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 14px;
  font-weight: 500;
  color: #666;
  margin-bottom: 12px;
}

.selected-info {
  margin-top: 12px;
  padding: 12px;
  background: #f8f8f8;
  border-radius: 8px;
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #333;
}

.people-count {
  display: flex;
  gap: 24px;
}

.count-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.count-label {
  font-size: 14px;
  color: #333;
}

.count-control {
  display: flex;
  align-items: center;
  gap: 8px;
}

.count-control button {
  width: 28px;
  height: 28px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

.count-control button:hover {
  border-color: #4ecdc4;
  color: #4ecdc4;
}

.count-control span {
  min-width: 30px;
  text-align: center;
  font-size: 14px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
}

.required {
  color: #ff6b6b;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #4ecdc4;
}

.price-summary {
  padding: 16px;
  background: #f8f8f8;
  border-radius: 8px;
  margin-bottom: 20px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.summary-row:last-child {
  margin-bottom: 0;
}

.summary-row.total {
  padding-top: 12px;
  border-top: 1px solid #eee;
  margin-top: 8px;
}

.total-price {
  font-size: 20px;
  font-weight: 600;
  color: #ff6b6b;
}

.form-actions {
  display: flex;
  gap: 12px;
}

.btn-primary,
.btn-secondary {
  flex: 1;
  padding: 14px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background: #4ecdc4;
  color: white;
  border: none;
}

.btn-primary:hover:not(:disabled) {
  background: #3dbdb5;
}

.btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.btn-secondary {
  background: white;
  color: #666;
  border: 1px solid #ddd;
}

.btn-secondary:hover {
  border-color: #999;
}
</style>
