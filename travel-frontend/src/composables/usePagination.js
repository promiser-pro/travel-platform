import { ref, computed } from 'vue'

export function usePagination(initialPage = 1, initialPageSize = 15) {
  const currentPage = ref(initialPage)
  const pageSize = ref(initialPageSize)
  const total = ref(0)
  const loading = ref(false)

  // 计算总页数
  const totalPages = computed(() => {
    return Math.ceil(total.value / pageSize.value)
  })

  // 改变页码
  const changePage = (page) => {
    if (page < 1 || page > totalPages.value) return
    currentPage.value = page
  }

  // 改变每页大小
  const changePageSize = (size) => {
    pageSize.value = size
    currentPage.value = 1 // 重置到第一页
  }

  // 重置分页
  const resetPagination = () => {
    currentPage.value = 1
    total.value = 0
  }

  // 设置总数
  const setTotal = (newTotal) => {
    total.value = newTotal
  }

  // 下一页
  const nextPage = () => {
    if (currentPage.value < totalPages.value) {
      currentPage.value++
    }
  }

  // 上一页
  const prevPage = () => {
    if (currentPage.value > 1) {
      currentPage.value--
    }
  }

  return {
    currentPage,
    pageSize,
    total,
    totalPages,
    loading,
    changePage,
    changePageSize,
    resetPagination,
    setTotal,
    nextPage,
    prevPage
  }
}