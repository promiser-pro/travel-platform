<template>
  <div 
    class="base-card"
    :class="{ 'hoverable': hoverable, 'opaque': opaque }"
    :style="cardStyle"
  >
    <slot></slot>
  </div>
</template>

<script>
export default {
  name: 'BaseCard',
  props: {
    padding: {
      type: String,
      default: '20px'
    },
    hoverable: {
      type: Boolean,
      default: false
    },
    rounded: {
      type: String,
      default: '24px'
    },
    opaque: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    cardStyle() {
      return {
        padding: this.padding,
        borderRadius: this.rounded
      }
    }
  }
}
</script>

<style scoped>
:root {
  --line-primary: #e67e22;
  --line-light: #f39c12;
}

.base-card {
  position: relative;
  background: transparent;
  border: 1.5px solid var(--line-primary);
  border-radius: 16px;
  transition: all 0.3s ease;
  overflow: hidden;
}

.base-card.opaque {
  background: rgba(35, 25, 18, 0.95);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.base-card::before {
  content: '';
  position: absolute;
  top: 6px;
  left: 6px;
  right: 6px;
  bottom: 6px;
  border: 1px dashed var(--line-light);
  border-radius: 12px;
  pointer-events: none;
}

.base-card::after {
  content: '';
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  bottom: 10px;
  border: 1px dotted var(--line-primary);
  border-radius: 10px;
  pointer-events: none;
}

.base-card.hoverable:hover {
  border-color: var(--line-light);
  transform: translateY(-2px);
}
</style>
