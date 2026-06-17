<template>
  <div class="order-detail-view">
    <FixedBackground />
    <div class="order-detail-content">
      <header class="order-header-section">
        <h1>订单详情</h1>
        <button @click="goBack" class="back-btn">返回列表</button>
      </header>
      
      <div class="order-detail-container">
        <!-- 左侧内容 -->
        <div class="left-column">
          <BaseCard class="order-info-card" opaque>
            <div v-if="isLoading" class="loading-state">
              <div class="loading-spinner"></div>
              <p>加载中...</p>
            </div>
            
            <div v-else-if="!order" class="error-state">
              <div class="error-icon">❌</div>
              <h3>订单不存在</h3>
              <p>该订单可能已被删除或不存在</p>
              <button @click="goBack" class="back-btn">返回列表</button>
            </div>
            
            <div v-else class="order-content">
              <div class="order-header">
                <div class="order-info">
                  <div class="order-id">订单号: {{ order.orderNo || order.orderId }}</div>
                  <div class="order-status">
                    <span :class="['status-badge', order.status]">
                      {{ order.statusText || getOrderStatusText(order.status) }}
                    </span>
                  </div>
                </div>
                <div class="order-date">{{ order.createdAt || order.createTime }}</div>
              </div>
              
              <div class="product-info">
                <h3 class="section-title">产品信息</h3>
                <div class="product-card">
                  <div class="product-image">
                    <img v-if="order.product?.image" :src="order.product.image" :alt="order.product.name" class="image">
                    <img v-else-if="order.productImage" :src="order.productImage" :alt="order.productName" class="image">
                    <div v-else class="image-placeholder">{{ getProductIcon(order.product?.type || order.productType) }}</div>
                  </div>
                  <div class="product-details">
                    <h4 class="product-name">{{ order.product?.name || order.productName || '未知产品' }}</h4>
                    <p class="product-description">{{ order.product?.description || order.productDesc || '' }}</p>
                    <div class="product-travel-info">
                      <span>出行日期: {{ order.travelDate || order.travelDate }}</span>
                      <span>人数: {{ order.peopleCount || order.num || 1 }}人</span>
                      <span v-if="order.rooms > 0">{{ order.rooms }}间房</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div class="price-details">
                <h3 class="section-title">价格明细</h3>
                <div class="price-item">
                  <span class="price-label">订单金额</span>
                  <span class="price-value">¥{{ (order.totalPrice || 0).toFixed(2) }}</span>
                </div>
                <div class="price-item total">
                  <span class="price-label">合计</span>
                  <span class="price-value">¥{{ (order.totalPrice || 0).toFixed(2) }}</span>
                </div>
              </div>
              
              <div class="guest-info">
                <h3 class="section-title">联系信息</h3>
                <div class="guest-item">
                  <span class="guest-label">联系人</span>
                  <span class="guest-value">{{ order.contactName || '未填写' }}</span>
                </div>
                <div class="guest-item">
                  <span class="guest-label">联系电话</span>
                  <span class="guest-value">{{ order.contactPhone || '未填写' }}</span>
                </div>
              </div>
              
              <div class="cancel-policy">
                <h3 class="section-title">取消政策</h3>
                <div class="policy-content">
                  <p>提前3天免费取消</p>
                  <p>提前1-2天取消，收取30%费用</p>
                  <p>当天取消，收取50%费用</p>
                </div>
              </div>
              
              <div v-if="order.review" class="order-review">
                <h3 class="section-title">我的评价</h3>
                <div class="review-card">
                  <div class="review-header">
                    <div class="review-rating">
                      <StarRating :rating="order.review.rating" :readonly="true" />
                    </div>
                    <div class="review-date">{{ order.review.createdAt }}</div>
                  </div>
                  <div class="review-content">{{ order.review.content }}</div>
                  <div v-if="order.review.images && order.review.images.length > 0" class="review-images">
                    <img 
                      v-for="(image, index) in order.review.images" 
                      :key="index" 
                      :src="image" 
                      :alt="`评价图片 ${index + 1}`" 
                      class="review-image"
                    >
                  </div>
                </div>
              </div>
            </div>
          </BaseCard>
        </div>
        
        <!-- 右侧内容 -->
        <div class="right-column">
          <BaseCard class="payment-card" opaque>
            <h3 class="card-title">订单支付</h3>
            
            <div v-if="order && order.status === 'pending'" class="countdown-section">
              <div class="countdown-title">支付剩余</div>
              <div class="countdown" :class="{ 'urgent': remainingTime < 60 }">
                {{ minutes }}分{{ seconds }}秒
              </div>
              <p class="countdown-hint">请在倒计时结束前完成支付，超时订单将自动取消</p>
            </div>
            
            <div class="price-section">
              <div class="price-label">总价</div>
              <div class="price-value">¥{{ (order?.totalPrice || 0).toFixed(2) }}</div>
            </div>
            
            <div class="action-buttons">
              <button 
                v-if="order && order.status === 'pending'" 
                @click="payOrder"
                class="action-btn pay"
              >
                立即支付
              </button>
              <button 
                v-if="order && order.status === 'pending'" 
                @click="showCancelModal = true"
                class="action-btn cancel"
              >
                取消订单
              </button>
              <button 
                v-if="order && order.status === 'completed' && !order.reviewed"
                @click="showReviewModal = true"
                class="action-btn review"
              >
                写评价
              </button>
              <button @click="shareOrder" class="action-btn share">
                分享订单
              </button>
            </div>
          </BaseCard>
        </div>
      </div>
    </div>
    
    <!-- 取消订单模态框 -->
    <Modal 
      v-model:visible="showCancelModal" 
      title="取消订单"
      width="400px"
    >
      <div class="cancel-modal-content">
        <p>确定要取消这个订单吗？</p>
        <p class="cancel-hint">取消后将无法恢复，请谨慎操作</p>
        <div class="modal-actions">
          <button @click="showCancelModal = false" class="modal-btn cancel">取消</button>
          <button @click="confirmCancelOrder" class="modal-btn confirm">确定取消</button>
        </div>
      </div>
    </Modal>
    
    <!-- 评价模态框 -->
    <Modal 
      v-model:visible="showReviewModal" 
      title="撰写评价"
      width="600px"
    >
      <form @submit.prevent="submitReview" class="review-form">
        <div class="form-group">
          <label class="form-label">评分</label>
          <StarRating v-model:rating="reviewForm.rating" />
        </div>
        
        <div class="form-group">
          <label for="review-content" class="form-label">评价内容</label>
          <textarea 
            id="review-content" 
            v-model="reviewForm.content" 
            class="form-textarea"
            placeholder="请分享您的体验..."
            rows="5"
            maxlength="200"
            required
          ></textarea>
          <div class="char-count">{{ reviewForm.content.length }}/200</div>
        </div>
        
        <div class="form-group">
          <label class="form-label">上传图片（可选，最多9张）</label>
          <input 
            type="file" 
            accept="image/*"
            multiple
            @change="handleImageUpload"
            class="form-file"
          >
          <div class="image-preview" v-if="reviewForm.images.length > 0">
            <div 
              v-for="(image, index) in reviewForm.images" 
              :key="index"
              class="preview-item"
            >
              <img :src="image" :alt="`图片 ${index + 1}`" class="preview-image">
              <button 
                type="button" 
                @click="removeImage(index)"
                class="remove-image-btn"
              >
                ×
              </button>
            </div>
          </div>
        </div>
        
        <div class="form-actions">
          <button type="button" @click="showReviewModal = false" class="cancel-btn">取消</button>
          <button type="submit" class="submit-btn">提交评价</button>
        </div>
      </form>
    </Modal>
    
    <!-- 游客信息编辑模态框 -->
    <Modal 
      v-model:visible="showGuestModal" 
      title="编辑游客信息"
      width="500px"
    >
      <form @submit.prevent="saveGuestInfo" class="guest-form">
        <div class="form-group">
          <label for="guest-name" class="form-label">姓名</label>
          <input 
            type="text" 
            id="guest-name" 
            v-model="guestForm.name" 
            class="form-input"
            required
          >
        </div>
        <div class="form-group">
          <label for="guest-idcard" class="form-label">证件号</label>
          <input 
            type="text" 
            id="guest-idcard" 
            v-model="guestForm.idCard" 
            class="form-input"
            required
          >
        </div>
        <div class="form-group">
          <label for="guest-phone" class="form-label">联系电话</label>
          <input 
            type="tel" 
            id="guest-phone" 
            v-model="guestForm.phone" 
            class="form-input"
            required
          >
        </div>
        <div class="form-actions">
          <button type="button" @click="showGuestModal = false" class="cancel-btn">取消</button>
          <button type="submit" class="submit-btn">保存</button>
        </div>
      </form>
    </Modal>
    
    <!-- 分享截图模态框 -->
    <Modal 
      v-model:visible="showShareModal" 
      title="分享订单"
      width="500px"
    >
      <div class="share-modal-content">
        <div class="order-card-to-share" ref="orderCardRef">
          <div class="share-header">
            <h3>旅行家订单</h3>
            <div class="order-no">订单号: {{ order?.orderNo }}</div>
          </div>
          <div class="share-product">
            <img v-if="order?.productImage" :src="order.productImage" :alt="order.productName" class="share-image">
            <div class="share-product-info">
              <h4>{{ order?.productName }}</h4>
              <p>{{ order?.productDesc }}</p>
              <div class="share-travel-info">{{ order?.travelDate }}</div>
            </div>
          </div>
          <div class="share-price">
            <span>总价: ¥{{ order?.totalPrice / 100 || 0 }}</span>
          </div>
          <div class="share-footer">
            <p>点击下方按钮保存或分享</p>
          </div>
        </div>
        <div class="share-actions">
          <button @click="downloadShareImage" class="share-btn">下载图片</button>
          <button @click="copyShareLink" class="share-btn">复制链接</button>
        </div>
      </div>
    </Modal>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BaseCard from '@/components/common/BaseCard.vue';
import StarRating from '@/components/product/StarRating.vue';
import Modal from '@/components/common/Modal.vue';
import FixedBackground from '@/components/FixedBackground.vue';
import { useOrderStore } from '@/stores/order';
import { useRefreshStore } from '@/stores/refresh';

const route = useRoute();
const router = useRouter();

const order = ref(null);
const isLoading = ref(false);
const showReviewModal = ref(false);
const showCancelModal = ref(false);
const showGuestModal = ref(false);
const showShareModal = ref(false);
const orderCardRef = ref(null);

// 倒计时相关
const remainingTime = ref(900); // 15分钟
const minutes = computed(() => Math.floor(remainingTime.value / 60));
const seconds = computed(() => remainingTime.value % 60);
let countdownTimer = null;

// 表单数据
const reviewForm = ref({
  rating: 5,
  content: '',
  images: []
});

const guestForm = ref({
  name: '',
  idCard: '',
  phone: ''
});

const orderStore = useOrderStore();
const refreshStore = useRefreshStore();

// 获取订单详情
const fetchOrderDetail = async (orderId) => {
  isLoading.value = true;
  try {
    // 从orderStore获取订单详情
    const orderData = await orderStore.fetchOrderDetail(orderId);
    
    if (orderData) {
      order.value = orderData;
      // 计算剩余时间
      const expireTime = new Date(order.value.expireAt).getTime();
      const now = Date.now();
      remainingTime.value = Math.max(0, Math.floor((expireTime - now) / 1000));
      startCountdown();
    } else {
      // 使用模拟数据作为备用
      const mockOrderData = {
        1: {
          id: 1,
          orderNo: 'ORD2026040812345678',
          createTime: '2026-04-08 10:30:00',
          status: 'pending',
          productType: 'attraction',
          productId: 1,
          productName: '故宫博物院',
          productDesc: '北京故宫博物院门票',
          productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Forbidden%20City%20太和殿%20with%20traditional%20Chinese%20architecture%2C%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3',
          travelDate: '2026-04-15',
          adults: 2,
          children: 0,
          rooms: 0,
          totalPrice: 12000,
          expireAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
          guestInfo: null,
          reviewed: false
        },
        2: {
          id: 2,
          orderNo: 'ORD2026040987654321',
          createTime: '2026-04-09 14:20:00',
          status: 'completed',
          productType: 'hotel',
          productId: 2,
          productName: '上海迪士尼乐园',
          productDesc: '一日游门票+快速通行证',
          productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai%20Disneyland%20castle%2C%20line%20art%2C%20outline%20style&image_size=landscape_4_3',
          travelDate: '2026-05-15',
          adults: 3,
          children: 1,
          rooms: 1,
          totalPrice: 198000,
          expireAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          guestInfo: {
            name: '张三',
            idCard: '110101199001011234',
            phone: '13812345678'
          },
          reviewed: false
        },
        3: {
          id: 3,
          orderNo: 'ORD2026041013579246',
          createTime: '2026-04-10 09:15:00',
          status: 'ongoing',
          productType: 'tour',
          productId: 3,
          productName: '杭州西湖一日游',
          productDesc: '西湖+灵隐寺+宋城',
          productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Hangzhou%20West%20Lake%20scenic%20view%2C%20line%20art%2C%20outline%20style&image_size=landscape_4_3',
          travelDate: '2026-04-15',
          adults: 2,
          children: 0,
          rooms: 0,
          totalPrice: 88000,
          expireAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          guestInfo: {
            name: '李四',
            idCard: '330101199201011234',
            phone: '13912345678'
          },
          reviewed: false
        }
      };
      
      order.value = mockOrderData[orderId] || null;
      
      if (order.value) {
        // 计算剩余时间
        const expireTime = new Date(order.value.expireAt).getTime();
        const now = Date.now();
        remainingTime.value = Math.max(0, Math.floor((expireTime - now) / 1000));
        startCountdown();
      }
    }
  } catch (error) {
    console.error('获取订单详情失败:', error);
    // 使用模拟数据作为备用
    const mockOrderData = {
      1: {
        id: 1,
        orderNo: 'ORD2026040812345678',
        createTime: '2026-04-08 10:30:00',
        status: 'pending',
        productType: 'attraction',
        productId: 1,
        productName: '故宫博物院',
        productDesc: '北京故宫博物院门票',
        productImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Forbidden%20City%20太和殿%20with%20traditional%20Chinese%20architecture%2C%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_4_3',
        travelDate: '2026-04-15',
        adults: 2,
        children: 0,
        rooms: 0,
        totalPrice: 12000,
        expireAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        guestInfo: null,
        reviewed: false
      }
    };
    
    order.value = mockOrderData[orderId] || null;
    
    if (order.value) {
      // 计算剩余时间
      const expireTime = new Date(order.value.expireAt).getTime();
      const now = Date.now();
      remainingTime.value = Math.max(0, Math.floor((expireTime - now) / 1000));
      startCountdown();
    }
  } finally {
    isLoading.value = false;
  }
};

const startCountdown = () => {
  if (countdownTimer) {
    clearInterval(countdownTimer);
  }
  
  countdownTimer = setInterval(() => {
    if (remainingTime.value > 0) {
      remainingTime.value--;
    } else {
      clearInterval(countdownTimer);
      // 订单超时，更新状态
      if (order.value && order.value.status === 'pending') {
        order.value.status = 'cancelled';
        alert('订单已超时取消');
      }
    }
  }, 1000);
};

const getOrderStatusText = (status) => {
  const statusMap = {
    pending: '待支付',
    ongoing: '出行中',
    completed: '已完成',
    cancelled: '已取消'
  };
  return statusMap[status] || status;
};

const getProductIcon = (type) => {
  const icons = {
    attraction: '🏞️',
    hotel: '🏨',
    restaurant: '🍽️',
    tour: '🚌'
  };
  return icons[type] || '📦';
};

const goBack = () => {
  router.push('/profile/orders');
};

const payOrder = async () => {
  try {
    // 使用orderStore支付订单
    await orderStore.payOrder(order.value.id);
    // 重新加载订单详情
    await orderStore.fetchOrderDetail(order.value.id);
    clearInterval(countdownTimer);
    alert('支付成功！');
  } catch (error) {
    console.error('支付失败:', error);
    alert(error.userMessage || '支付失败，请重试');
  }
};

const confirmCancelOrder = async () => {
  try {
    // 使用orderStore取消订单
    await orderStore.cancelOrder(order.value.id);
    // 重新加载订单详情
    await orderStore.fetchOrderDetail(order.value.id);
    clearInterval(countdownTimer);
    showCancelModal.value = false;
    alert('订单已取消');
  } catch (error) {
    console.error('取消订单失败:', error);
    showCancelModal.value = false;
    alert(error.userMessage || '取消失败，请重试');
  }
};

const editGuestInfo = () => {
  showGuestModal.value = true;
};

const saveGuestInfo = () => {
  order.value.guestInfo = { ...guestForm.value };
  showGuestModal.value = false;
  alert('游客信息已保存');
};

const shareOrder = () => {
  showShareModal.value = true;
};

const downloadShareImage = () => {
  // 模拟下载图片
  alert('图片已下载');
};

const copyShareLink = () => {
  navigator.clipboard.writeText(window.location.href)
    .then(() => {
      alert('链接已复制到剪贴板');
    })
    .catch(err => {
      console.error('复制链接失败:', err);
      alert('复制失败，请手动复制');
    });
};

const handleImageUpload = (event) => {
  const files = event.target.files;
  for (let i = 0; i < files.length && reviewForm.value.images.length < 9; i++) {
    const reader = new FileReader();
    reader.onload = (e) => {
      reviewForm.value.images.push(e.target.result);
    };
    reader.readAsDataURL(files[i]);
  }
};

const removeImage = (index) => {
  reviewForm.value.images.splice(index, 1);
};

const submitReview = async () => {
  // 模拟提交评价
  setTimeout(() => {
    order.value.review = {
      rating: reviewForm.value.rating,
      content: reviewForm.value.content,
      images: reviewForm.value.images,
      createdAt: new Date().toISOString()
    };
    order.value.reviewed = true;
    showReviewModal.value = false;
    reviewForm.value = {
      rating: 5,
      content: '',
      images: []
    };
    alert('评价提交成功！');
  }, 1000);
};

// 监听路由参数变化
watch(() => route.params.id, (newId) => {
  if (newId) {
    fetchOrderDetail(newId);
  }
}, { immediate: true });

onMounted(() => {
  if (route.params.id) {
    fetchOrderDetail(route.params.id);
  }
});

// 监听路由参数变化，确保从订单A跳转到订单B时重新加载数据
watch(() => route.params.id, (newId) => {
  if (newId) {
    fetchOrderDetail(newId);
  }
}, { immediate: true });

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer);
  }
});
</script>

<style scoped>
:root {
  --line-primary: #e67e22;
  --line-hover: #d35400;
  --line-light: #f39c12;
  --text-dark: #333;
  --text-mid: #666;
  --text-light: #999;
  --bg-body: #fef7e8;
}

.order-detail-view {
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
}

.order-detail-content {
  position: relative;
  z-index: 1;
  padding: 40px 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.order-header-section {
  text-align: center;
  margin-bottom: 40px;
}

.order-header-section h1 {
  font-size: 3rem;
  color: white;
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.5);
  margin-bottom: 20px;
}

.back-btn {
  background: transparent;
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
  padding: 8px 20px;
  color: #d4a373;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.back-btn:hover {
  background: rgba(60, 40, 25, 0.9);
  transform: translateY(-2px);
}

.order-detail-container {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 30px;
}

.left-column {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.right-column {
  position: sticky;
  top: 20px;
  align-self: start;
}

.order-info-card {
  padding: 20px;
}

.loading-state, .error-state {
  text-align: center;
  padding: 4rem 2rem;
}

.payment-card {
  padding: 20px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top: 3px solid #f59e0b;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-state p, .error-state p {
  color: rgba(255, 255, 255, 0.7);
}

.error-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.error-state h3 {
  font-size: 1.2rem;
  font-weight: bold;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 0.5rem;
}

.order-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.2);
}

.order-info {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.order-id {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.order-status {
  display: inline-block;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
}

.status-badge.pending {
  background: rgba(220, 53, 69, 0.15);
  color: #dc3545;
  border: 1px solid rgba(220, 53, 69, 0.3);
}

.status-badge.ongoing {
  background: rgba(255, 193, 7, 0.15);
  color: #ffc107;
  border: 1px solid rgba(255, 193, 7, 0.3);
}

.status-badge.completed {
  background: rgba(40, 167, 69, 0.15);
  color: #28a745;
  border: 1px solid rgba(40, 167, 69, 0.3);
}

.status-badge.cancelled {
  background: rgba(108, 117, 125, 0.15);
  color: #6c757d;
  border: 1px solid rgba(108, 117, 125, 0.3);
}

.order-date {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
}

.section-title {
  font-size: 1.2rem;
  font-weight: 600;
  color: white;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.2);
}

.product-info {
  margin-bottom: 20px;
}

.product-card {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.product-image {
  width: 120px;
  height: 120px;
  border-radius: 12px;
  overflow: hidden;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.1);
}

.image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  color: rgba(255, 255, 255, 0.7);
}

.product-details {
  flex: 1;
}

.product-name {
  font-size: 1.2rem;
  color: white;
  margin-bottom: 5px;
  font-weight: 600;
}

.product-description {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  margin-bottom: 10px;
}

.product-travel-info {
  display: flex;
  gap: 20px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  flex-wrap: wrap;
}

.price-details {
  margin-bottom: 20px;
}

.price-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 200, 150, 0.1);
}

.price-item.total {
  border-bottom: none;
  font-weight: 600;
  margin-top: 10px;
}

.price-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.price-value {
  font-size: 14px;
  color: white;
}

.price-item.total .price-value {
  font-size: 1.2rem;
  color: #f59e0b;
  font-weight: 700;
}

.guest-info {
  margin-bottom: 20px;
}

.guest-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 200, 150, 0.1);
}

.guest-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.guest-value {
  font-size: 14px;
  color: white;
}

.edit-btn {
  padding: 4px 12px;
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 6px;
  background: rgba(45, 30, 20, 0.8);
  color: #d4a373;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.3s ease;
}

.edit-btn:hover {
  background: rgba(60, 40, 25, 0.9);
  transform: translateY(-1px);
}

.cancel-policy {
  margin-bottom: 20px;
}

.policy-content {
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.5;
}

.policy-content p {
  margin: 5px 0;
}

.order-review {
  margin-top: 20px;
}

.review-card {
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.review-rating {
  display: flex;
  align-items: center;
}

.review-date {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.review-content {
  font-size: 14px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 15px;
}

.review-images {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.review-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
}

.payment-card {
  padding: 20px;
}

.card-title {
  font-size: 1.2rem;
  font-weight: 600;
  color: white;
  margin-bottom: 20px;
  text-align: center;
}

.countdown-section {
  text-align: center;
  margin-bottom: 20px;
  padding: 15px;
  background: rgba(255, 200, 150, 0.1);
  border-radius: 12px;
}

.countdown-title {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 10px;
}

.countdown {
  font-size: 2rem;
  font-weight: 700;
  color: #f59e0b;
  margin-bottom: 10px;
  transition: all 0.3s ease;
}

.countdown.urgent {
  color: #dc3545;
  animation: blink 0.5s step-end infinite;
}

@keyframes blink {
  from, to { opacity: 1; }
  50% { opacity: 0.5; }
}

.countdown-hint {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin: 0;
}

.price-section {
  text-align: center;
  margin-bottom: 30px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}

.price-section .price-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 5px;
}

.price-section .price-value {
  font-size: 2rem;
  font-weight: 700;
  color: #f59e0b;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.action-btn {
  position: relative;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  color: var(--line-primary);
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(230, 126, 34, 0.1) 4px, rgba(230, 126, 34, 0.1) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(230, 126, 34, 0.05) 4px, rgba(230, 126, 34, 0.05) 8px);
  border: 1.5px solid var(--line-primary);
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  text-align: center;
  border-radius: 8px;
}

.action-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 1px dashed var(--line-light);
  margin: 2px;
  pointer-events: none;
  border-radius: 6px;
}

.action-btn:hover {
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(230, 126, 34, 0.2) 3px, rgba(230, 126, 34, 0.2) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(230, 126, 34, 0.1) 3px, rgba(230, 126, 34, 0.1) 6px);
  transform: rotate(1deg);
}

.action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.action-btn.pay {
  color: #fff;
  background: 
    repeating-linear-gradient(45deg, var(--line-primary), var(--line-primary) 4px, var(--line-hover) 4px, var(--line-hover) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255, 255, 255, 0.1) 4px, rgba(255, 255, 255, 0.1) 8px);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  font-weight: 600;
}

.action-btn.pay:hover {
  background: 
    repeating-linear-gradient(45deg, var(--line-hover), var(--line-hover) 3px, var(--line-primary) 3px, var(--line-primary) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(255, 255, 255, 0.15) 3px, rgba(255, 255, 255, 0.15) 6px);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.7);
}

.action-btn.cancel {
  color: #e74c3c;
  border-color: #e74c3c;
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(231, 76, 60, 0.1) 4px, rgba(231, 76, 60, 0.1) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(231, 76, 60, 0.05) 4px, rgba(231, 76, 60, 0.05) 8px);
}

.action-btn.cancel:hover {
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(231, 76, 60, 0.2) 3px, rgba(231, 76, 60, 0.2) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(231, 76, 60, 0.1) 3px, rgba(231, 76, 60, 0.1) 6px);
  border-width: 2px;
}

.action-btn.review {
  color: #10b981;
  border-color: #10b981;
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(16, 185, 129, 0.1) 4px, rgba(16, 185, 129, 0.1) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(16, 185, 129, 0.05) 4px, rgba(16, 185, 129, 0.05) 8px);
}

.action-btn.review:hover {
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(16, 185, 129, 0.2) 3px, rgba(16, 185, 129, 0.2) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(16, 185, 129, 0.1) 3px, rgba(16, 185, 129, 0.1) 6px);
}

.action-btn.share {
  color: #3b82f6;
  border-color: #3b82f6;
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(59, 130, 246, 0.1) 4px, rgba(59, 130, 246, 0.1) 8px),
    repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(59, 130, 246, 0.05) 4px, rgba(59, 130, 246, 0.05) 8px);
}

.action-btn.share:hover {
  background: 
    repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(59, 130, 246, 0.2) 3px, rgba(59, 130, 246, 0.2) 6px),
    repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(59, 130, 246, 0.1) 3px, rgba(59, 130, 246, 0.1) 6px);
}

/* 模态框样式 */
.cancel-modal-content {
  padding: 20px;
  text-align: center;
}

.cancel-modal-content p {
  margin-bottom: 10px;
  color: rgba(255, 255, 255, 0.8);
}

.cancel-hint {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
}

.modal-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-top: 20px;
}

.modal-btn {
  padding: 8px 20px;
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
  background: rgba(45, 30, 20, 0.8);
  color: #d4a373;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.modal-btn.confirm {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border-color: transparent;
}

.review-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
}

.form-textarea {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 10px;
  color: #fff;
  font-size: 14px;
  resize: vertical;
  min-height: 100px;
  transition: all 0.3s ease;
}

.form-textarea:focus {
  outline: none;
  border-color: #f59e0b;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.2);
}

.char-count {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  text-align: right;
  margin-top: -5px;
}

.form-file {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 10px;
  color: rgba(255, 255, 255, 0.7);
  transition: all 0.3s ease;
}

.form-file:focus {
  outline: none;
  border-color: #f59e0b;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.2);
}

.image-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.preview-item {
  position: relative;
  width: 80px;
  height: 80px;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.remove-image-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(220, 53, 69, 0.8);
  border: none;
  color: #fff;
  font-size: 1.2rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.remove-image-btn:hover {
  background: rgba(220, 53, 69, 1);
  transform: scale(1.1);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.cancel-btn, .submit-btn {
  padding: 8px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-btn {
  background: transparent;
  border: 1px solid rgba(255, 200, 150, 0.3);
  color: #d4a373;
}

.cancel-btn:hover {
  background: rgba(60, 40, 25, 0.9);
  transform: translateY(-2px);
}

.submit-btn {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border: none;
  color: white;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.form-input {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 10px;
  color: #fff;
  font-size: 14px;
  transition: all 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: #f59e0b;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.2);
}

.share-modal-content {
  padding: 20px;
}

.order-card-to-share {
  background: rgba(45, 30, 20, 0.9);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  border: 1px solid rgba(255, 200, 150, 0.3);
}

.share-header {
  text-align: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.2);
}

.share-header h3 {
  color: white;
  margin-bottom: 10px;
}

.order-no {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.share-product {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.2);
}

.share-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
}

.share-product-info {
  flex: 1;
}

.share-product-info h4 {
  color: white;
  margin-bottom: 5px;
}

.share-product-info p {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  margin-bottom: 10px;
}

.share-travel-info {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.share-price {
  text-align: right;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.2);
  font-size: 18px;
  font-weight: 700;
  color: #f59e0b;
}

.share-footer {
  text-align: center;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
}

.share-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
}

.share-btn {
  padding: 10px 20px;
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 8px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.share-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

@media (max-width: 768px) {
  .order-detail-container {
    grid-template-columns: 1fr;
  }
  
  .right-column {
    position: static;
  }
  
  .order-header-section h1 {
    font-size: 2rem;
  }
  
  .product-card {
    flex-direction: column;
  }
  
  .product-image {
    width: 100%;
    height: 150px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .action-btn {
    width: 100%;
  }
  
  .share-product {
    flex-direction: column;
  }
  
  .share-image {
    width: 100%;
    height: 150px;
  }
}
</style>