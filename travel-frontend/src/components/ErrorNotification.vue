<template>
  <div class="error-notification" v-if="visible">
    <div class="error-content">
      <div class="error-header">
        <ElIcon class="error-icon"><WarningFilled /></ElIcon>
        <h4>{{ title }}</h4>
        <ElIcon class="close-icon" @click="close"><Close /></ElIcon>
      </div>
      <p class="error-message">{{ message }}</p>
      <p class="error-cause" v-if="possibleCause">可能原因: {{ possibleCause }}</p>
      <p class="error-action" v-if="suggestedAction">建议操作: {{ suggestedAction }}</p>
    </div>
  </div>
</template>

<script>
import { ref, watch } from 'vue'
import { WarningFilled, Close } from '@element-plus/icons-vue'

export default {
  name: 'ErrorNotification',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: '错误'
    },
    message: {
      type: String,
      default: '发生未知错误'
    },
    possibleCause: {
      type: String,
      default: ''
    },
    suggestedAction: {
      type: String,
      default: ''
    },
    duration: {
      type: Number,
      default: 5000
    }
  },
  emits: ['close'],
  setup(props, { emit }) {
    const close = () => {
      emit('close')
    }

    watch(() => props.visible, (newVal) => {
      if (newVal) {
        setTimeout(() => {
          emit('close')
        }, props.duration)
      }
    })

    return {
      close,
      WarningFilled,
      Close
    }
  }
}
</script>

<style scoped>
.error-notification {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  width: 400px;
  max-width: 90%;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 4px;
  overflow: hidden;
  animation: slideIn 0.3s ease-out;
}

.error-content {
  background-color: #fef0f0;
  border-left: 4px solid #f56c6c;
  padding: 16px;
}

.error-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.error-icon {
  color: #f56c6c;
  margin-right: 12px;
  font-size: 20px;
}

.error-header h4 {
  flex: 1;
  margin: 0;
  color: #f56c6c;
  font-size: 16px;
  font-weight: 600;
}

.close-icon {
  color: #909399;
  cursor: pointer;
  font-size: 16px;
  transition: color 0.3s;
}

.close-icon:hover {
  color: #606266;
}

.error-message {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 14px;
  line-height: 1.5;
}

.error-cause {
  margin: 0 0 4px 0;
  color: #909399;
  font-size: 12px;
  line-height: 1.4;
}

.error-action {
  margin: 0;
  color: #67c23a;
  font-size: 12px;
  line-height: 1.4;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(100%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
</style>