<template>
  <div class="pagination">
    <!-- 状态信息 -->
    <div class="pagination-info">
      第 {{ currentPage }} 页，共 {{ totalPages }} 页，共 {{ total }} 条数据
    </div>
    
    <!-- 上一页按钮 -->
    <button 
      class="page-btn"
      :disabled="currentPage === 1"
      @click="goToPage(currentPage - 1)"
    >
      上一页
    </button>
    
    <!-- 页码数字按钮 -->
    <div class="page-numbers">
      <button 
        v-for="(page, index) in pageNumbers"
        :key="index"
        class="page-number"
        :class="{ active: page === currentPage, ellipsis: page === '...' }"
        :disabled="page === '...'"
        @click="goToPage(page)"
      >
        {{ page }}
      </button>
    </div>
    
    <!-- 下一页按钮 -->
    <button 
      class="page-btn"
      :disabled="currentPage === totalPages"
      @click="goToPage(currentPage + 1)"
    >
      下一页
    </button>
    
    <!-- 快速跳转 -->
    <div class="jump-section">
      <span>跳转到</span>
      <input 
        type="number"
        class="jump-input"
        v-model.number="jumpPage"
        @keyup.enter="jumpToPage"
        min="1"
        :max="totalPages"
      >
      <span>页</span>
      <button class="jump-btn" @click="jumpToPage">
        跳转
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

// 组件属性
const props = defineProps({
  total: {
    type: Number,
    default: 0
  },
  currentPage: {
    type: Number,
    default: 1
  },
  pageSize: {
    type: Number,
    default: 15
  }
})

// 事件
const emit = defineEmits(['page-change'])

// 响应式数据
const jumpPage = ref(props.currentPage)

// 计算属性
const totalPages = computed(() => {
  return Math.ceil(props.total / props.pageSize)
})

const pageNumbers = computed(() => {
  const pages = []
  const total = totalPages.value
  const current = props.currentPage
  
  if (total <= 7) {
    // 总页数 ≤ 7：显示全部页码
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else if (current <= 4) {
    // 当前页 ≤ 4：显示 1~5 + ... + 末页
    for (let i = 1; i <= 5; i++) {
      pages.push(i)
    }
    pages.push('...')
    pages.push(total)
  } else if (current >= total - 3) {
    // 当前页 ≥ 总页数-3：显示 1 + ... + 倒数4页
    pages.push(1)
    pages.push('...')
    for (let i = total - 4; i <= total; i++) {
      pages.push(i)
    }
  } else {
    // 其他情况：1 + ... + 当前页前后各1页 + ... + 末页
    pages.push(1)
    pages.push('...')
    pages.push(current - 1)
    pages.push(current)
    pages.push(current + 1)
    pages.push('...')
    pages.push(total)
  }
  
  return pages
})

// 方法
const goToPage = (page) => {
  if (page === '...' || page < 1 || page > totalPages.value) return
  emit('page-change', page)
}

const jumpToPage = () => {
  let page = jumpPage.value
  if (isNaN(page)) page = 1
  if (page < 1) page = 1
  if (page > totalPages.value) page = totalPages.value
  jumpPage.value = page
  emit('page-change', page)
}

// 监听当前页码变化
watch(() => props.currentPage, (newPage) => {
  jumpPage.value = newPage
})
</script>

<style scoped>
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.pagination-info {
  font-size: 14px;
  color: #fed7aa;
  margin-right: 16px;
}

.page-btn, .page-number, .jump-btn {
  background: rgba(255, 200, 150, 0.15);
  border: none;
  border-radius: 40px;
  padding: 8px 16px;
  color: #fed7aa;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.page-btn:hover:not(:disabled), .page-number:hover:not(:disabled), .jump-btn:hover {
  background: rgba(255, 200, 150, 0.3);
  transform: translateY(-2px);
}

.page-btn:disabled, .page-number:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.page-number.active {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);
}

.page-number.ellipsis {
  background: transparent;
  cursor: default;
  padding: 8px 8px;
}

.jump-section {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: 16px;
}

.jump-section span {
  font-size: 14px;
  color: #fed7aa;
}

.jump-input {
  background: rgba(255, 200, 150, 0.15);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 40px;
  padding: 8px 12px;
  width: 80px;
  text-align: center;
  color: white;
  font-size: 14px;
}

.jump-input:focus {
  outline: none;
  border-color: rgba(255, 200, 150, 0.5);
  box-shadow: 0 0 0 2px rgba(255, 200, 150, 0.2);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .pagination-info {
    font-size: 12px;
    margin-right: 8px;
  }
  
  .page-btn, .page-number, .jump-btn {
    padding: 6px 12px;
    font-size: 12px;
  }
  
  .jump-section {
    margin-left: 8px;
  }
  
  .jump-section span {
    font-size: 12px;
  }
  
  .jump-input {
    padding: 6px 10px;
    width: 60px;
    font-size: 12px;
  }
  
  /* 在小屏幕上隐藏快速跳转 */
  @media (max-width: 480px) {
    .jump-section {
      display: none;
    }
  }
}
</style>