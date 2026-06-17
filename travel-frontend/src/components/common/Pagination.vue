<template>
  <div class="pagination">
    <button 
      class="pagination-btn"
      :disabled="currentPage === 1"
      @click="changePage(currentPage - 1)"
    >
      上一页
    </button>
    
    <div class="pagination-numbers">
      <!-- 首页 -->
      <button 
        v-if="currentPage > 3"
        class="pagination-number"
        @click="changePage(1)"
      >
        1
      </button>
      
      <!-- 省略号 -->
      <span v-if="currentPage > 3" class="pagination-ellipsis">...</span>
      
      <!-- 中间页码 -->
      <button 
        v-for="page in visiblePages"
        :key="page"
        class="pagination-number"
        :class="{ active: page === currentPage }"
        @click="changePage(page)"
      >
        {{ page }}
      </button>
      
      <!-- 省略号 -->
      <span v-if="currentPage < totalPages - 2" class="pagination-ellipsis">...</span>
      
      <!-- 末页 -->
      <button 
        v-if="currentPage < totalPages - 2"
        class="pagination-number"
        @click="changePage(totalPages)"
      >
        {{ totalPages }}
      </button>
    </div>
    
    <button 
      class="pagination-btn"
      :disabled="currentPage >= totalPages"
      @click="changePage(currentPage + 1)"
    >
      下一页
    </button>
    
    <div class="pagination-info">
      第 {{ currentPage }} 页，共 {{ totalPages }} 页，共 {{ total }} 条
    </div>
    
    <div class="pagination-jump">
      <input 
        type="number" 
        v-model.number="jumpPage" 
        min="1" 
        :max="totalPages"
        class="jump-input"
        @keyup.enter="jumpToPage"
      >
      <button class="jump-btn" @click="jumpToPage">跳转</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Pagination',
  props: {
    total: {
      type: Number,
      required: true
    },
    currentPage: {
      type: Number,
      default: 1
    },
    pageSize: {
      type: Number,
      default: 15
    }
  },
  data() {
    return {
      jumpPage: this.currentPage
    }
  },
  computed: {
    totalPages() {
      return Math.ceil(this.total / this.pageSize)
    },
    visiblePages() {
      const pages = []
      const start = Math.max(1, this.currentPage - 1)
      const end = Math.min(this.totalPages, start + 2)
      
      for (let i = start; i <= end; i++) {
        pages.push(i)
      }
      
      return pages
    }
  },
  watch: {
    currentPage(newPage) {
      this.jumpPage = newPage
    }
  },
  methods: {
    changePage(page) {
      if (page < 1 || page > this.totalPages) return
      this.$emit('page-change', page)
    },
    jumpToPage() {
      let page = this.jumpPage
      if (page < 1) page = 1
      if (page > this.totalPages) page = this.totalPages
      this.changePage(page)
    }
  }
}
</script>

<style scoped>
.pagination {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: rgba(30, 20, 15, 0.7);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 60px;
  flex-wrap: wrap;
  justify-content: center;
}

.pagination-btn {
  padding: 8px 16px;
  background: rgba(45, 30, 20, 0.8);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 12px;
  color: #d4a373;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.pagination-btn:hover:not(:disabled) {
  background: rgba(60, 40, 25, 0.9);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.pagination-numbers {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pagination-number {
  width: 36px;
  height: 36px;
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 50%;
  background: rgba(45, 30, 20, 0.8);
  color: #d4a373;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.pagination-number:hover {
  background: rgba(60, 40, 25, 0.9);
  transform: translateY(-2px);
}

.pagination-number.active {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border-color: transparent;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.pagination-ellipsis {
  color: #d4a373;
  font-size: 14px;
  margin: 0 4px;
}

.pagination-info {
  font-size: 14px;
  color: #d4a373;
  font-weight: 500;
}

.pagination-jump {
  display: flex;
  align-items: center;
  gap: 8px;
}

.jump-input {
  width: 60px;
  padding: 6px 10px;
  background: rgba(45, 30, 20, 0.8);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  color: white;
  font-size: 14px;
  text-align: center;
}

.jump-input:focus {
  outline: none;
  border-color: #f59e0b;
  box-shadow: 0 0 0 0.2rem rgba(245, 158, 11, 0.25);
}

.jump-btn {
  padding: 6px 12px;
  background: rgba(45, 30, 20, 0.8);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  color: #d4a373;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.jump-btn:hover {
  background: rgba(60, 40, 25, 0.9);
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .pagination {
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    border-radius: 24px;
  }
  
  .pagination-numbers {
    order: 1;
  }
  
  .pagination-btn {
    order: 2;
  }
  
  .pagination-info {
    order: 3;
  }
  
  .pagination-jump {
    order: 4;
  }
}
</style>