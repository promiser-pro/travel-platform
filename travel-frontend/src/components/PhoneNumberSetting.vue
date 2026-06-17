<template>
  <div class="phone-number-setting">
    <div class="form-message success" v-if="submitSuccess">
      {{ successMessage }}
    </div>
    <div class="form-message error" v-if="submitError">
      {{ errorMessage }}
    </div>
    
    <form @submit.prevent="savePhoneNumber" class="phone-form">
      <div class="form-group">
        <label for="phone">手机号码</label>
        <input 
          type="tel" 
          id="phone" 
          v-model="phoneForm.phone" 
          placeholder="请输入11位手机号码" 
          @input="validatePhone"
          :class="{ 'error': formErrors.phone }"
        >
        <div class="form-error" v-if="formErrors.phone">{{ formErrors.phone }}</div>
        <div class="form-hint">请输入以1开头的11位手机号码，例如：13800138001</div>
      </div>
      
      <div class="form-actions">
        <button type="button" class="cancel-btn" @click="cancel">取消</button>
        <button type="submit" class="save-btn" :disabled="isSubmitting || !isPhoneValid">
          <span v-if="isSubmitting">保存中...</span>
          <span v-else>{{ isUpdating ? '更新手机号' : '设置手机号' }}</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  currentPhone: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['save', 'cancel'])

const phoneForm = ref({
  phone: props.currentPhone
})

const formErrors = ref({})
const isSubmitting = ref(false)
const submitSuccess = ref(false)
const submitError = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

// 监听currentPhone变化
watch(() => props.currentPhone, (newPhone) => {
  phoneForm.value.phone = newPhone
})

const isUpdating = computed(() => {
  return props.currentPhone !== ''
})

const isPhoneValid = computed(() => {
  return !formErrors.value.phone && phoneForm.value.phone
})

const validatePhone = () => {
  const phone = phoneForm.value.phone
  const errors = {}
  
  if (!phone) {
    errors.phone = '请输入手机号码'
  } else if (!/^1[3-9]\d{9}$/.test(phone)) {
    errors.phone = '请输入有效的11位手机号码'
  }
  
  formErrors.value = errors
  return Object.keys(errors).length === 0
}

const savePhoneNumber = async () => {
  if (!validatePhone()) {
    return
  }
  
  try {
    isSubmitting.value = true
    submitSuccess.value = false
    submitError.value = false
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 加密存储手机号码（模拟）
    const encryptedPhone = encryptPhone(phoneForm.value.phone)
    
    emit('save', phoneForm.value.phone, encryptedPhone)
    
    successMessage.value = isUpdating.value ? '手机号码更新成功！' : '手机号码设置成功！'
    submitSuccess.value = true
    
    // 3秒后清除成功状态
    setTimeout(() => {
      submitSuccess.value = false
    }, 3000)
  } catch (error) {
    console.error('保存手机号码失败:', error)
    errorMessage.value = '保存失败，请重试'
    submitError.value = true
    
    // 3秒后清除错误状态
    setTimeout(() => {
      submitError.value = false
    }, 3000)
  } finally {
    isSubmitting.value = false
  }
}

const cancel = () => {
  emit('cancel')
}

// 简单的手机号码加密函数（实际项目中应使用更安全的加密方法）
const encryptPhone = (phone) => {
  // 模拟加密，实际项目中应使用AES等加密算法
  return btoa(phone)
}
</script>

<style scoped>
.phone-number-setting {
  max-width: 500px;
  margin: 0 auto;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.form-message {
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 14px;
  font-weight: 500;
}

.form-message.success {
  background-color: #e8f5e8;
  color: #2e7d32;
  border: 1px solid #c8e6c9;
}

.form-message.error {
  background-color: #ffebee;
  color: #c62828;
  border: 1px solid #ffcdd2;
}

.phone-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.form-group input {
  padding: 12px 16px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.3s ease;
  background-color: white;
}

.form-group input:focus {
  outline: none;
  border-color: #4CAF50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.form-group input.error {
  border-color: #f44336;
}

.form-error {
  color: #f44336;
  font-size: 12px;
}

.form-hint {
  color: #666;
  font-size: 12px;
  margin-top: 4px;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 10px;
}

.cancel-btn {
  padding: 10px 20px;
  background-color: #f5f5f5;
  color: #333;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-btn:hover {
  background-color: #e0e0e0;
  transform: translateY(-1px);
}

.save-btn {
  padding: 10px 24px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.save-btn:hover:not(:disabled) {
  background-color: #45a049;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(76, 175, 80, 0.3);
}

.save-btn:disabled {
  background-color: #a5d6a7;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .phone-number-setting {
    padding: 16px;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .cancel-btn,
  .save-btn {
    width: 100%;
    padding: 12px;
  }
}
</style>