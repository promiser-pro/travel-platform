import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUiStore = defineStore('ui', () => {
  // 状态
  const loading = ref(false);
  const toast = ref(null);
  const modalVisible = ref(false);
  const sidebarCollapsed = ref(false);
  const currentModal = ref(null);

  // Actions
  const showLoading = () => {
    loading.value = true;
  };

  const hideLoading = () => {
    loading.value = false;
  };

  const showToast = (message, type = 'info', duration = 2000) => {
    toast.value = {
      message,
      type,
      duration
    };
    
    setTimeout(() => {
      hideToast();
    }, duration);
  };

  const hideToast = () => {
    toast.value = null;
  };

  const showModal = (modalComponent, props = {}) => {
    currentModal.value = {
      component: modalComponent,
      props
    };
    modalVisible.value = true;
  };

  const hideModal = () => {
    modalVisible.value = false;
    currentModal.value = null;
  };

  const toggleSidebar = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value;
  };

  const setSidebarCollapsed = (collapsed) => {
    sidebarCollapsed.value = collapsed;
  };

  return {
    // 状态
    loading,
    toast,
    modalVisible,
    sidebarCollapsed,
    currentModal,
    // Actions
    showLoading,
    hideLoading,
    showToast,
    hideToast,
    showModal,
    hideModal,
    toggleSidebar,
    setSidebarCollapsed
  };
});