<template>
  <div class="el-navbar">
    <nav class="navbar">
      <div class="navbar-left">
        <button v-if="back" class="back-btn" @click="goBack">
          <i class="el-icon-arrow-left"></i>
        </button>
        <h1 class="navbar-title">{{ title }}</h1>
      </div>
    </nav>
  </div>
</template>

<script>
import { useRouter } from 'vue-router'

export default {
  name: 'ElNavbar',
  props: {
    title: {
      type: String,
      default: ''
    },
    back: {
      type: Boolean,
      default: false
    }
  },
  setup() {
    const router = useRouter()

    const goBack = () => {
      router.back()
    }

    return {
      goBack
    }
  }
}
</script>

<style scoped>
.el-navbar {
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--spacing-lg);
  height: 60px;
  background-color: var(--background-white);
  box-shadow: var(--shadow-md);
  transition: all var(--transition-normal);
}

.navbar:hover {
  box-shadow: var(--shadow-lg);
}

.navbar-left {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.back-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  background-color: var(--background-light);
  border-radius: 50%;
  cursor: pointer;
  transition: all var(--transition-normal);
  box-shadow: var(--shadow-sm);
}

.back-btn:hover {
  background-color: var(--border-light);
  transform: scale(1.1);
  box-shadow: var(--shadow-md);
}

.back-btn i {
  font-size: 18px;
  color: var(--text-primary);
}

.navbar-title {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
  transition: all var(--transition-normal);
}

@media (max-width: 768px) {
  .navbar {
    padding: 0 var(--spacing-md);
  }

  .navbar-title {
    font-size: var(--font-size-base);
  }
}
</style>
