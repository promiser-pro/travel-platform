<template>
  <transition name="toast">
    <div 
      v-if="visible"
      class="toast"
      :class="type"
      :style="toastStyle"
    >
      <div class="toast-content">
        <span class="toast-icon">{{ getIcon() }}</span>
        <span class="toast-text">{{ message }}</span>
      </div>
    </div>
  </transition>
</template>

<script>
export default {
  name: 'Toast',
  data() {
    return {
      visible: false,
      message: '',
      type: 'info',
      duration: 2000,
      timer: null
    }
  },
  computed: {
    toastStyle() {
      return {
        zIndex: 9999
      }
    }
  },
  methods: {
    show(options) {
      if (typeof options === 'string') {
        options = { message: options }
      }
      
      this.message = options.message || ''
      this.type = options.type || 'info'
      this.duration = options.duration || (this.type === 'success' ? 2000 : 3000)
      this.visible = true
      
      if (this.timer) {
        clearTimeout(this.timer)
      }
      
      this.timer = setTimeout(() => {
        this.hide()
      }, this.duration)
    },
    hide() {
      this.visible = false
      if (this.timer) {
        clearTimeout(this.timer)
        this.timer = null
      }
    },
    getIcon() {
      const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
      }
      return icons[this.type] || 'ℹ️'
    }
  }
}
</script>

<style scoped>
.toast {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(30, 20, 15, 0.85);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 12px;
  padding: 12px 24px;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
  color: white;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 200px;
  max-width: 80%;
  text-align: center;
  z-index: 9999;
}

.toast.success {
  border-color: rgba(40, 167, 69, 0.3);
  background: rgba(40, 167, 69, 0.15);
}

.toast.error {
  border-color: rgba(220, 53, 69, 0.3);
  background: rgba(220, 53, 69, 0.15);
}

.toast.warning {
  border-color: rgba(255, 193, 7, 0.3);
  background: rgba(255, 193, 7, 0.15);
}

.toast.info {
  border-color: rgba(23, 162, 184, 0.3);
  background: rgba(23, 162, 184, 0.15);
}

.toast-content {
  display: flex;
  align-items: center;
  gap: 8px;
}

.toast-icon {
  font-size: 18px;
  flex-shrink: 0;
}

.toast-text {
  font-size: 14px;
  line-height: 1.4;
  flex: 1;
}

/* 动画 */
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}
</style>