<template>
  <!-- 固定背景 -->
  <FixedBackground />
  
  <div class="order-detail">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>
    
    <!-- 错误状态 -->
    <div v-else-if="error" class="empty-container">
      <div class="empty-icon">⚠️</div>
      <p>获取订单详情失败</p>
      <button class="primary-btn" @click="getOrderDetail">重新加载</button>
    </div>
    
    <!-- 订单详情 -->
    <div v-else-if="order" class="container">
      <div class="page-header">
        <button class="back-btn" @click="goBack">← 返回列表</button>
        <h1>订单详情</h1>
      </div>
      
      <!-- 订单状态 -->
      <div class="order-status-card">
        <div class="status-header">
          <span :class="['status-tag', getStatusType(order.status)]">{{ getStatusText(order.status) }}</span>
          <div v-if="order.paymentVoucher" class="voucher-section">
            <h3>支付凭证号</h3>
            <div class="voucher-code">{{ order.paymentVoucher }}</div>
            <p class="voucher-hint">请保存此凭证号，作为入园/消费的凭证</p>
          </div>
        </div>
        <div v-if="order.status === 'pending' && order.paymentDeadline" class="countdown-section">
          <span class="countdown-label">支付倒计时：</span>
          <span :class="['countdown-time', { 'time-warning': countdownTime.includes('00:0') }]">{{ countdownTime }}</span>
        </div>
      </div>
      
      <div class="content-wrapper">
        <!-- 左侧：主信息区 -->
        <div class="main-content">
          <!-- 订单基本信息 -->
          <div class="info-card">
            <h3>订单信息</h3>
            <div class="info-grid">
              <div class="info-item">
                <span class="label">订单号：</span>
                <span class="value">{{ order.orderNo }}</span>
              </div>
              <div class="info-item">
                <span class="label">创建时间：</span>
                <span class="value">{{ order.createdAt }}</span>
              </div>
              <div v-if="order.paidAt" class="info-item">
                <span class="label">支付时间：</span>
                <span class="value">{{ order.paidAt }}</span>
              </div>
              <div v-if="order.confirmedAt" class="info-item">
                <span class="label">确认时间：</span>
                <span class="value">{{ order.confirmedAt }}</span>
              </div>
              <div v-if="order.completedAt" class="info-item">
                <span class="label">完成时间：</span>
                <span class="value">{{ order.completedAt }}</span>
              </div>
              <div v-if="order.paymentDeadline" class="info-item">
                <span class="label">支付截止：</span>
                <span class="value">{{ order.paymentDeadline }}</span>
              </div>
            </div>
          </div>
          
          <!-- 产品信息 -->
          <div class="product-card">
            <div class="product-header">
              <div class="product-icon">{{ getProductIcon(order.productType || order.type) }}</div>
              <h3 class="product-name" @click="goToProductDetail(order)">{{ order.productName }}</h3>
            </div>
            
            <!-- 动态产品信息 -->
            <div class="product-details">
              <!-- 景点 -->
              <div v-if="(order.productType === 'attraction' || order.type === 'scenic')" class="product-type-content">
                <div v-if="order.skuInfo" class="sku-info">
                  <div v-for="(value, key) in order.skuInfo" :key="key" class="sku-item">
                    <span class="label">{{ formatSkuKey(key) }}：</span>
                    <span class="value">{{ value }}</span>
                  </div>
                </div>
                <div v-else-if="order.dateStart" class="sku-info">
                  <div class="sku-item">
                    <span class="label">出行日期：</span>
                    <span class="value">{{ order.dateStart }}{{ order.dateEnd ? ' 至 ' + order.dateEnd : '' }}</span>
                  </div>
                </div>
                <div class="product-quantity">人数：{{ order.quantity || order.adults }}{{ order.children ? '成人 ' + order.children + '儿童' : '人' }}</div>
              </div>
              
              <!-- 酒店 -->
              <div v-else-if="order.productType === 'hotel'" class="product-type-content">
                <div v-if="order.skuInfo" class="sku-info">
                  <div v-for="(value, key) in order.skuInfo" :key="key" class="sku-item">
                    <span class="label">{{ formatSkuKey(key) }}：</span>
                    <span class="value">{{ value }}</span>
                  </div>
                </div>
                <div class="product-quantity">房间数：{{ order.quantity }}间</div>
              </div>
              
              <!-- 餐饮 -->
              <div v-else-if="order.productType === 'restaurant'" class="product-type-content">
                <div v-if="order.skuInfo" class="sku-info">
                  <div v-for="(value, key) in order.skuInfo" :key="key" class="sku-item">
                    <span class="label">{{ formatSkuKey(key) }}：</span>
                    <span class="value">{{ value }}</span>
                  </div>
                </div>
                <div class="product-quantity">人数：{{ order.quantity }}人</div>
              </div>
              
              <!-- 线路 -->
              <div v-else-if="order.productType === 'tour' || order.type === 'tour'" class="product-type-content">
                <div v-if="order.skuInfo" class="sku-info">
                  <div v-for="(value, key) in order.skuInfo" :key="key" class="sku-item">
                    <span class="label">{{ formatSkuKey(key) }}：</span>
                    <span class="value">{{ value }}</span>
                  </div>
                </div>
                <div v-else-if="order.dateStart" class="sku-info">
                  <div class="sku-item">
                    <span class="label">出行日期：</span>
                    <span class="value">{{ order.dateStart }}{{ order.dateEnd ? ' 至 ' + order.dateEnd : '' }}</span>
                  </div>
                </div>
                <div class="product-quantity">人数：{{ order.quantity || order.adults }}{{ order.children ? '成人 ' + order.children + '儿童' : '人' }}</div>
              </div>
            </div>
          </div>
          
          <!-- 价格信息 -->
          <div class="price-card">
            <h3>价格信息</h3>
            <div class="price-grid">
              <div class="price-item">
                <span class="label">商品总价：</span>
                <span class="value">¥{{ ((order.totalPrice ? order.totalPrice / 100 : order.totalPrice)).toFixed(2) }}</span>
              </div>
              <div v-if="order.discountAmount > 0" class="price-item">
                <span class="label">优惠金额：</span>
                <span class="value discount">-¥{{ (order.discountAmount / 100).toFixed(2) }}</span>
              </div>
              <div class="price-item total">
                <span class="label">实付金额：</span>
                <span class="value total">¥{{ ((order.payAmount ? order.payAmount / 100 : order.totalPrice)).toFixed(2) }}</span>
              </div>
            </div>
          </div>
          
          <!-- 联系人信息 -->
          <div class="info-card">
            <h3>联系人信息</h3>
            <div class="info-grid">
              <div class="info-item">
                <span class="label">姓名：</span>
                <span class="value">{{ order.contactName }}</span>
              </div>
              <div class="info-item">
                <span class="label">手机：</span>
                <span class="value">{{ order.contactPhone }}</span>
              </div>
            </div>
          </div>
          
          <!-- 旅客信息 -->
          <div class="info-card">
            <h3>旅客信息</h3>
            <div v-for="(traveler, index) in order.travelers || []" :key="index" class="traveler-item">
              <div class="traveler-header">
                <span class="traveler-name">旅客 {{ index + 1 }}：{{ traveler.name }}</span>
              </div>
              <div class="info-grid">
                <div class="info-item">
                  <span class="label">证件类型：</span>
                  <span class="value">{{ traveler.idType }}</span>
                </div>
                <div class="info-item">
                  <span class="label">证件号码：</span>
                  <span class="value">{{ traveler.idNumber }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 取消政策 -->
          <div class="info-card">
            <h3 class="collapsible" @click="togglePolicy">
              取消政策
              <span class="collapse-icon">{{ showPolicy ? '▼' : '▶' }}</span>
            </h3>
            <div v-if="showPolicy" class="policy-content">
              <p>1. 出行前7天及以上取消，全额退款</p>
              <p>2. 出行前3-6天取消，退款80%</p>
              <p>3. 出行前1-2天取消，退款50%</p>
              <p>4. 出行当天取消，不予退款</p>
            </div>
          </div>
        </div>
        
        <!-- 右侧：操作区 -->
        <div class="sidebar">
          <!-- 支付信息 -->
          <div class="action-card">
            <h3>支付信息</h3>
            <div class="payment-info">
              <div class="payment-item">
                <span class="label">应付金额：</span>
                <span class="value">¥{{ ((order.payAmount ? order.payAmount / 100 : order.totalPrice)).toFixed(2) }}</span>
              </div>
              <div v-if="order.status === 'pending'" class="payment-item">
                <span class="label">支付方式：</span>
                <span class="value">在线支付</span>
              </div>
            </div>
            
            <!-- 操作按钮 -->
            <div class="action-buttons">
              <button v-if="order.status === 'pending' || order.canPay" class="action-btn primary full-width" @click="goToPayment">立即支付</button>
              <button v-if="(order.status === 'pending' || order.status === 'pending_confirm') || order.canModify" class="action-btn warning full-width" @click="openModifyModal">修改订单</button>
              <button v-if="(order.status === 'pending' || order.status === 'pending_confirm' || order.status === 'confirmed') || order.canCancel" class="action-btn danger full-width" @click="openCancelModal">取消订单</button>
              <button v-if="order.status === 'confirmed'" class="action-btn warning full-width" @click="requestRefund">申请退款</button>
              <button v-if="order.status === 'completed' || order.canReview" class="action-btn success full-width" @click="openReviewModal">写评价</button>
              <button class="action-btn secondary full-width" @click="contactService">联系客服</button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 修改订单模态框 -->
    <div v-if="showModifyModal" class="modal-overlay" @click="closeModifyModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>修改订单</h3>
          <button class="close-btn" @click="closeModifyModal">&times;</button>
        </div>
        <div class="modal-body">
          <!-- 产品信息修改 -->
          <div class="form-group">
            <label>数量</label>
            <input type="number" v-model.number="modifyForm.quantity" min="1" class="form-control">
          </div>
          
          <!-- 联系人信息修改 -->
          <div class="form-group">
            <label>联系人姓名</label>
            <input type="text" v-model="modifyForm.contactName" class="form-control">
          </div>
          
          <div class="form-group">
            <label>联系人手机</label>
            <input type="tel" v-model="modifyForm.contactPhone" class="form-control">
          </div>
          
          <!-- 旅客信息修改 -->
          <div class="form-group">
            <label>旅客信息</label>
            <div v-for="(traveler, index) in modifyForm.travelers" :key="index" class="traveler-form">
              <h4>旅客 {{ index + 1 }}</h4>
              <div class="form-row">
                <div class="form-col">
                  <label>姓名</label>
                  <input type="text" v-model="traveler.name" class="form-control">
                </div>
                <div class="form-col">
                  <label>证件类型</label>
                  <select v-model="traveler.idType" class="form-control">
                    <option value="身份证">身份证</option>
                    <option value="护照">护照</option>
                    <option value="港澳通行证">港澳通行证</option>
                  </select>
                </div>
                <div class="form-col">
                  <label>证件号码</label>
                  <input type="text" v-model="traveler.idNumber" class="form-control">
                </div>
              </div>
            </div>
            <button class="add-traveler-btn" @click="addTraveler">添加旅客</button>
            <button v-if="modifyForm.travelers.length > 1" class="remove-traveler-btn" @click="removeTraveler">删除旅客</button>
          </div>
        </div>
        <div class="modal-footer">
          <button class="secondary-btn" @click="closeModifyModal">取消</button>
          <button class="primary-btn" @click="submitModify">提交修改</button>
        </div>
      </div>
    </div>

    <!-- 取消订单模态框 -->
    <div v-if="showCancelModal" class="modal-overlay" @click="closeCancelModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>取消订单</h3>
          <button class="close-btn" @click="closeCancelModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>取消原因</label>
            <textarea v-model="cancelReason" placeholder="请输入取消原因" rows="3" class="form-control"></textarea>
          </div>
          <div v-if="estimatedRefundAmount !== null" class="refund-info">
            <p>预计退款金额: ¥{{ (estimatedRefundAmount / 100).toFixed(2) }}</p>
            <p class="refund-note">根据退款政策，您将获得上述金额的退款</p>
          </div>
        </div>
        <div class="modal-footer">
          <button class="secondary-btn" @click="closeCancelModal">取消</button>
          <button class="danger-btn" @click="submitCancel">确认取消</button>
        </div>
      </div>
    </div>
    
    <!-- 评价模态框 -->
    <div v-if="showReviewModal" class="modal-overlay" @click="closeReviewModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>写评价</h3>
          <button class="close-btn" @click="closeReviewModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>评分</label>
            <div class="star-rating">
              <span 
                v-for="n in 5" 
                :key="n" 
                class="star" 
                :class="{ active: reviewForm.rating >= n }"
                @click="reviewForm.rating = n"
              >⭐</span>
            </div>
          </div>
          <div class="form-group">
            <label>评价内容</label>
            <textarea v-model="reviewForm.content" placeholder="请输入您的评价..." rows="4" class="form-control" maxlength="200"></textarea>
            <div class="char-count">{{ reviewForm.content.length }}/200</div>
          </div>
          <div class="form-group">
            <label>上传图片</label>
            <div class="image-upload">
              <input type="file" multiple accept="image/*" @change="handleImageUpload" class="file-input">
              <button class="upload-btn">选择图片</button>
            </div>
            <div class="uploaded-images">
              <div v-for="(image, index) in reviewForm.images" :key="index" class="uploaded-image">
                <img :src="image" :alt="'评价图片' + (index + 1)">
                <button class="remove-image" @click="removeImage(index)">×</button>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="secondary-btn" @click="closeReviewModal">取消</button>
          <button class="primary-btn" @click="submitReview">提交评价</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import orderService, { ORDER_STATUS, ORDER_STATUS_TEXT, ORDER_STATUS_TYPE } from '../services/orderService'
import FixedBackground from '../components/FixedBackground.vue'
import { getStatusText, getStatusTagType } from '../utils/orderStatusUtils'

export default {
  components: {
    FixedBackground
  },
  data() {
    return {
      order: null,
      loading: false,
      error: false,
      showModifyModal: false,
      showCancelModal: false,
      showReviewModal: false,
      modifyForm: {
        quantity: 1,
        contactName: '',
        contactPhone: '',
        travelers: []
      },
      cancelReason: '',
      estimatedRefundAmount: null,
      showPolicy: false,
      countdownTime: '',
      countdownInterval: null,
      reviewForm: {
        rating: 5,
        content: '',
        images: []
      }
    }
  },
  mounted() {
    this.getOrderDetail()
  },
  beforeUnmount() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval)
    }
  },
  methods: {
    async getOrderDetail() {
      this.loading = true
      this.error = false
      
      try {
        const orderNo = this.$route.params.orderNo
        const order = await orderService.getOrderByOrderNo(orderNo)
        if (order) {
          this.order = order
          this.initModifyForm()
          this.startCountdown()
        } else {
          this.error = true
        }
      } catch (error) {
        console.error('获取订单详情失败:', error)
        this.error = true
      } finally {
        this.loading = false
      }
    },
    formatSkuKey(key) {
      const keyMap = {
        date: '日期',
        ticketType: '票种',
        packageType: '套餐类型',
        roomType: '房型'
      }
      return keyMap[key] || key
    },
    getProductIcon(productType) {
      const icons = {
        'attraction': '🏞️',
        'hotel': '🏨',
        'restaurant': '🍽️',
        'tour': '🚌',
        'scenic': '🏞️'
      }
      return icons[productType] || '📦'
    },
    goToProductDetail(order) {
      const productType = order.productType || order.type
      const productSlug = order.productSlug || order.slug
      if (!productType) return
      
      let path = ''
      switch (productType) {
        case 'attraction':
        case 'scenic':
          path = `/attraction/${productSlug || order.productId}`
          break
        case 'hotel':
          path = `/hotel/${productSlug || order.productId}`
          break
        case 'restaurant':
          path = `/restaurant/${productSlug || order.productId}`
          break
        case 'tour':
          path = `/route/detail/${order.productId}`
          break
        default:
          return
      }
      this.$router.push(path)
    },
    startCountdown() {
      if (this.order && this.order.status === 'pending' && this.order.paymentDeadline) {
        const updateCountdown = () => {
          const now = new Date()
          const deadline = new Date(this.order.paymentDeadline)
          const diff = deadline - now
          
          if (diff <= 0) {
            this.countdownTime = '00:00'
            if (this.countdownInterval) {
              clearInterval(this.countdownInterval)
            }
            return
          }
          
          const minutes = Math.floor(diff / (1000 * 60))
          const seconds = Math.floor((diff % (1000 * 60)) / 1000)
          this.countdownTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        }
        
        updateCountdown()
        this.countdownInterval = setInterval(updateCountdown, 1000)
      }
    },
    goToPayment() {
      this.$router.push(`/order/payment/${this.order.orderNo}`)
    },
    async cancelOrder() {
      try {
        const result = await orderService.cancelOrder(this.order.id || this.order.orderId)
        if (result) {
          alert('订单已取消')
          this.getOrderDetail()
        } else {
          alert('取消订单失败')
        }
      } catch (error) {
        console.error('取消订单失败:', error)
        alert('取消订单失败')
      }
    },
    async requestRefund() {
      try {
        const reason = prompt('请输入退款原因:')
        if (!reason) return
        
        const result = await orderService.requestRefund(this.order.id || this.order.orderId, reason)
        if (result) {
          alert('退款申请已提交')
          this.getOrderDetail()
        } else {
          alert('申请退款失败')
        }
      } catch (error) {
        console.error('申请退款失败:', error)
        alert('申请退款失败')
      }
    },
    goBack() {
      this.$router.push('/order/list')
    },
    initModifyForm() {
      if (this.order) {
        this.modifyForm = {
          quantity: this.order.quantity || this.order.adults,
          contactName: this.order.contactName,
          contactPhone: this.order.contactPhone,
          travelers: (this.order.travelers || []).map(traveler => ({ ...traveler }))
        }
      }
    },
    openModifyModal() {
      this.initModifyForm()
      this.showModifyModal = true
    },
    closeModifyModal() {
      this.showModifyModal = false
    },
    addTraveler() {
      this.modifyForm.travelers.push({
        name: '',
        idType: '身份证',
        idNumber: ''
      })
    },
    removeTraveler() {
      if (this.modifyForm.travelers.length > 1) {
        this.modifyForm.travelers.pop()
      }
    },
    async submitModify() {
      try {
        // 验证表单
        if (!this.modifyForm.contactName) {
          alert('联系人姓名不能为空')
          return
        }
        if (!this.modifyForm.contactPhone) {
          alert('联系人手机不能为空')
          return
        }
        if (this.modifyForm.travelers.length === 0) {
          alert('至少需要添加一位旅客')
          return
        }
        for (const traveler of this.modifyForm.travelers) {
          if (!traveler.name || !traveler.idType || !traveler.idNumber) {
            alert('请填写完整的旅客信息')
            return
          }
        }
        
        const result = await orderService.modifyOrder(this.order.id || this.order.orderId, this.modifyForm)
        if (result) {
          alert('订单修改成功')
          this.showModifyModal = false
          this.getOrderDetail()
        } else {
          alert('修改订单失败')
        }
      } catch (error) {
        console.error('修改订单失败:', error)
        alert('修改订单失败')
      }
    },
    openCancelModal() {
      // 计算预计退款金额
      if (this.order) {
        this.estimatedRefundAmount = orderService.calculateRefundAmount(this.order)
      }
      this.showCancelModal = true
    },
    closeCancelModal() {
      this.showCancelModal = false
      this.cancelReason = ''
      this.estimatedRefundAmount = null
    },
    async submitCancel() {
      try {
        if (!this.cancelReason) {
          alert('请输入取消原因')
          return
        }
        
        const result = await orderService.cancelOrder(this.order.id || this.order.orderId, this.cancelReason)
        if (result) {
          alert('订单已取消')
          this.showCancelModal = false
          this.getOrderDetail()
        } else {
          alert('取消订单失败')
        }
      } catch (error) {
        console.error('取消订单失败:', error)
        alert('取消订单失败')
      }
    },
    openReviewModal() {
      this.reviewForm = {
        rating: 5,
        content: '',
        images: []
      }
      this.showReviewModal = true
    },
    closeReviewModal() {
      this.showReviewModal = false
    },
    handleImageUpload(e) {
      const files = e.target.files
      if (files && files.length > 0) {
        for (let i = 0; i < files.length && this.reviewForm.images.length < 9; i++) {
          const reader = new FileReader()
          reader.onload = (event) => {
            this.reviewForm.images.push(event.target.result)
          }
          reader.readAsDataURL(files[i])
        }
      }
    },
    removeImage(index) {
      this.reviewForm.images.splice(index, 1)
    },
    async submitReview() {
      try {
        if (this.reviewForm.rating === 0) {
          alert('请选择评分')
          return
        }
        if (!this.reviewForm.content) {
          alert('请填写评价内容')
          return
        }
        
        const result = await orderService.submitReview(this.order.id || this.order.orderId, this.reviewForm)
        if (result) {
          alert('评价提交成功')
          this.showReviewModal = false
          this.getOrderDetail()
        } else {
          alert('评价提交失败')
        }
      } catch (error) {
        console.error('提交评价失败:', error)
        alert('评价提交失败')
      }
    },
    togglePolicy() {
      this.showPolicy = !this.showPolicy
    },
    contactService() {
      alert('客服电话：400-123-4567')
    }
  }
}
</script>

<style scoped>
.order-detail {
  min-height: 100vh;
  padding: 20px;
  position: relative;
  z-index: 1;
}

/* 容器 */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

/* 页面标题 */
.page-header {
  margin-bottom: 32px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

.back-btn {
  padding: 10px 20px;
  background: rgba(30, 20, 15, 0.7);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 12px;
  color: #d4a373;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
  position: absolute;
  left: 24px;
  top: 20px;
}

.back-btn:hover {
  background: rgba(45, 30, 20, 0.8);
  transform: translateX(-5px);
}

.page-header h1 {
  font-size: 32px;
  font-weight: 800;
  color: white;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
}

/* 加载状态 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 0;
  text-align: center;
  position: relative;
  z-index: 1;
}

.loading-spinner {
  border: 4px solid rgba(255, 200, 150, 0.2);
  border-top: 4px solid #f59e0b;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-container p {
  color: #d4a373;
  font-size: 16px;
  margin: 0;
}

/* 空状态 */
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 0;
  text-align: center;
  position: relative;
  z-index: 1;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.empty-container p {
  font-size: 18px;
  color: #d4a373;
  margin-bottom: 24px;
}

/* 订单状态卡片 */
.order-status-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 24px;
  margin-bottom: 32px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  text-align: center;
}

.status-header {
  margin-bottom: 20px;
}

.status-tag {
  padding: 10px 24px;
  border-radius: 25px;
  font-size: 16px;
  font-weight: 600;
  transition: all 0.3s ease;
  display: inline-block;
  margin-bottom: 20px;
}

.status-tag.warning {
  background: rgba(255, 193, 7, 0.2);
  color: #ffc107;
  border: 1px solid rgba(255, 193, 7, 0.3);
  animation: pulse 2s ease-in-out infinite;
}

.status-tag.info {
  background: rgba(23, 162, 184, 0.2);
  color: #17a2b8;
  border: 1px solid rgba(23, 162, 184, 0.3);
}

.status-tag.success {
  background: rgba(40, 167, 69, 0.2);
  color: #28a745;
  border: 1px solid rgba(40, 167, 69, 0.3);
}

.status-tag.danger {
  background: rgba(220, 53, 69, 0.2);
  color: #dc3545;
  border: 1px solid rgba(220, 53, 69, 0.3);
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(255, 193, 7, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(255, 193, 7, 0);
  }
}

/* 支付凭证 */
.voucher-section {
  margin-top: 20px;
  padding: 20px;
  background: rgba(59, 130, 246, 0.1);
  border-radius: 16px;
  border: 1px solid rgba(59, 130, 246, 0.2);
}

.voucher-section h3 {
  margin: 0 0 12px 0;
  color: #3b82f6;
  font-size: 16px;
  font-weight: 600;
}

.voucher-code {
  font-size: 20px;
  font-weight: 700;
  color: #3b82f6;
  margin: 12px 0;
  word-break: break-all;
  font-family: monospace;
}

.voucher-hint {
  font-size: 14px;
  color: #d4a373;
  margin: 12px 0 0 0;
}

/* 倒计时 */
.countdown-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 200, 150, 0.15);
}

.countdown-label {
  font-size: 14px;
  color: #d4a373;
  margin-right: 8px;
}

.countdown-time {
  font-size: 18px;
  font-weight: 700;
  color: #f59e0b;
  transition: all 0.3s ease;
}

.countdown-time.time-warning {
  color: #dc3545;
  animation: blink 1s ease-in-out infinite;
}

@keyframes blink {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

/* 内容布局 */
.content-wrapper {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 32px;
  margin-bottom: 32px;
}

/* 主信息区 */
.main-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 信息卡片 */
.info-card,
.product-card,
.price-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  transition: all 0.3s ease;
}

.info-card:hover,
.product-card:hover,
.price-card:hover {
  background: rgba(45, 30, 20, 0.85);
  backdrop-filter: blur(20px);
  box-shadow: 0 30px 45px -12px rgba(0, 0, 0, 0.5);
  border-color: rgba(255, 200, 150, 0.4);
}

.info-card h3,
.product-card h3,
.price-card h3 {
  font-size: 18px;
  font-weight: 600;
  color: white;
  margin: 0 0 20px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.15);
}

/* 信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-item .label {
  font-size: 14px;
  color: rgba(212, 163, 115, 0.7);
  font-weight: 500;
}

.info-item .value {
  font-size: 16px;
  color: #d4a373;
  font-weight: 500;
}

/* 产品信息 */
.product-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.product-icon {
  font-size: 32px;
  flex-shrink: 0;
}

.product-name {
  font-size: 18px;
  font-weight: 600;
  color: white;
  cursor: pointer;
  transition: color 0.3s ease;
  flex: 1;
}

.product-name:hover {
  color: #f59e0b;
}

.product-details {
  margin-top: 16px;
}

.product-type-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sku-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sku-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sku-item .label {
  font-size: 14px;
  color: rgba(212, 163, 115, 0.7);
  font-weight: 500;
  min-width: 80px;
}

.sku-item .value {
  font-size: 14px;
  color: #d4a373;
  flex: 1;
}

.product-quantity {
  font-size: 14px;
  color: #d4a373;
  font-weight: 500;
  margin-top: 8px;
}

/* 价格信息 */
.price-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.price-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price-item .label {
  font-size: 14px;
  color: rgba(212, 163, 115, 0.7);
  font-weight: 500;
}

.price-item .value {
  font-size: 16px;
  color: #d4a373;
  font-weight: 500;
}

.price-item .discount {
  color: #dc3545;
}

.price-item.total {
  margin-top: 8px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 200, 150, 0.15);
}

.price-item.total .label {
  font-size: 16px;
  font-weight: 600;
  color: white;
}

.price-item.total .value {
  font-size: 20px;
  font-weight: 700;
  color: #f59e0b;
}

/* 旅客信息 */
.traveler-item {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.15);
}

.traveler-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.traveler-header {
  margin-bottom: 12px;
}

.traveler-name {
  font-size: 16px;
  font-weight: 600;
  color: white;
}

/* 取消政策 */
.collapsible {
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s ease;
}

.collapsible:hover {
  color: #f59e0b;
}

.collapse-icon {
  transition: transform 0.3s ease;
}

.policy-content {
  margin-top: 16px;
  padding: 16px;
  background: rgba(255, 200, 150, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(255, 200, 150, 0.1);
}

.policy-content p {
  margin: 8px 0;
  font-size: 14px;
  color: #d4a373;
  line-height: 1.5;
}

/* 侧边栏 */
.sidebar {
  position: sticky;
  top: 20px;
  align-self: flex-start;
}

/* 操作卡片 */
.action-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
}

.action-card h3 {
  font-size: 18px;
  font-weight: 600;
  color: white;
  margin: 0 0 20px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.15);
}

.payment-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.payment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.payment-item .label {
  font-size: 14px;
  color: rgba(212, 163, 115, 0.7);
  font-weight: 500;
}

.payment-item .value {
  font-size: 16px;
  color: #d4a373;
  font-weight: 500;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.action-btn.primary {
  background: rgba(255, 200, 150, 0.2);
  color: #f59e0b;
  border: 1px solid rgba(255, 200, 150, 0.3);
}

.action-btn.primary:hover {
  background: rgba(255, 200, 150, 0.3);
  transform: translateY(-2px);
}

.action-btn.success {
  background: linear-gradient(135deg, #28a745, #218838);
  color: white;
}

.action-btn.success:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(40, 167, 69, 0.3);
}

.action-btn.danger {
  background: linear-gradient(135deg, #dc3545, #c82333);
  color: white;
}

.action-btn.danger:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(220, 53, 69, 0.3);
}

.action-btn.warning {
  background: linear-gradient(135deg, #ffc107, #e0a800);
  color: #212529;
}

.action-btn.warning:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 193, 7, 0.3);
}

.action-btn.secondary {
  background: rgba(30, 20, 15, 0.7);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  color: #d4a373;
}

.action-btn.secondary:hover {
  background: rgba(45, 30, 20, 0.8);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.action-btn.full-width {
  width: 100%;
}

/* 按钮 */
.primary-btn {
  padding: 12px 32px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border: none;
  border-radius: 25px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
}

.primary-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 16px rgba(245, 158, 11, 0.4);
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(8px);
}

.modal-content {
  background: rgba(30, 20, 15, 0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid rgba(255, 200, 150, 0.15);
}

.modal-header h3 {
  margin: 0;
  color: white;
  font-size: 18px;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #d4a373;
  transition: color 0.3s ease;
}

.close-btn:hover {
  color: white;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding: 20px;
  border-top: 1px solid rgba(255, 200, 150, 0.15);
}

/* 表单样式 */
.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #d4a373;
}

.form-control {
  width: 100%;
  padding: 12px;
  background: rgba(45, 30, 20, 0.8);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 12px;
  font-size: 16px;
  color: white;
  transition: all 0.3s ease;
}

.form-control:focus {
  outline: none;
  border-color: #f59e0b;
  box-shadow: 0 0 0 0.2rem rgba(245, 158, 11, 0.25);
}

.form-row {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.form-col {
  flex: 1;
}

.traveler-form {
  margin-bottom: 20px;
  padding: 16px;
  background: rgba(45, 30, 20, 0.5);
  border-radius: 12px;
  border: 1px solid rgba(255, 200, 150, 0.1);
}

.traveler-form h4 {
  margin: 0 0 12px 0;
  color: #d4a373;
  font-size: 14px;
  font-weight: 600;
}

.add-traveler-btn,
.remove-traveler-btn {
  margin-top: 12px;
  padding: 10px 20px;
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 12px;
  background: rgba(30, 20, 15, 0.7);
  color: #d4a373;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.add-traveler-btn:hover,
.remove-traveler-btn:hover {
  background: rgba(45, 30, 20, 0.8);
  transform: translateY(-2px);
}

.secondary-btn {
  padding: 10px 24px;
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 12px;
  background: rgba(30, 20, 15, 0.7);
  color: #d4a373;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.secondary-btn:hover {
  background: rgba(45, 30, 20, 0.8);
  transform: translateY(-2px);
}

.danger-btn {
  padding: 10px 24px;
  background: linear-gradient(135deg, #dc3545, #c82333);
  color: white;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.danger-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(220, 53, 69, 0.3);
}

/* 评价表单 */
.star-rating {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.star {
  font-size: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: rgba(255, 200, 150, 0.3);
}

.star.active {
  color: #f59e0b;
  transform: scale(1.2);
}

.char-count {
  font-size: 12px;
  color: rgba(212, 163, 115, 0.7);
  text-align: right;
  margin-top: 4px;
}

.image-upload {
  position: relative;
  margin-bottom: 16px;
}

.file-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.upload-btn {
  padding: 10px 20px;
  background: rgba(30, 20, 15, 0.7);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 12px;
  color: #d4a373;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.upload-btn:hover {
  background: rgba(45, 30, 20, 0.8);
  transform: translateY(-2px);
}

.uploaded-images {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 12px;
}

.uploaded-image {
  position: relative;
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(255, 200, 150, 0.25);
}

.uploaded-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-image {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 24px;
  height: 24px;
  background: rgba(0, 0, 0, 0.7);
  border: none;
  border-radius: 50%;
  color: white;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.remove-image:hover {
  background: rgba(220, 53, 69, 0.8);
  transform: scale(1.1);
}

/* 退款信息 */
.refund-info {
  margin: 16px 0;
  padding: 16px;
  background: rgba(40, 167, 69, 0.1);
  border-radius: 12px;
  border-left: 4px solid #28a745;
}

.refund-info p {
  margin: 8px 0;
  color: #d4a373;
  font-size: 14px;
}

.refund-note {
  font-size: 12px;
  color: rgba(212, 163, 115, 0.7);
  margin-top: 8px;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .content-wrapper {
    grid-template-columns: 1fr 280px;
    gap: 24px;
  }
  
  .info-card,
  .product-card,
  .price-card {
    padding: 20px;
  }
  
  .action-card {
    padding: 20px;
  }
}

@media (max-width: 768px) {
  .order-detail {
    padding: 12px;
  }
  
  .container {
    padding: 0 16px;
  }
  
  .page-header {
    margin-bottom: 24px;
  }
  
  .back-btn {
    padding: 8px 16px;
    font-size: 12px;
    left: 16px;
    top: 12px;
  }
  
  .page-header h1 {
    font-size: 24px;
  }
  
  .content-wrapper {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .sidebar {
    position: static;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .form-row {
    flex-direction: column;
    gap: 12px;
  }
  
  .modal-content {
    width: 95%;
    margin: 20px;
  }
  
  .modal-header,
  .modal-body,
  .modal-footer {
    padding: 16px;
  }
  
  .action-btn {
    padding: 10px 20px;
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .page-header h1 {
    font-size: 20px;
  }
  
  .order-status-card,
  .info-card,
  .product-card,
  .price-card,
  .action-card {
    padding: 16px;
    border-radius: 16px;
  }
  
  .product-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .product-icon {
    font-size: 24px;
  }
  
  .product-name {
    font-size: 16px;
  }
  
  .modal-footer {
    flex-direction: column;
  }
  
  .secondary-btn,
  .danger-btn {
    width: 100%;
    padding: 12px;
    text-align: center;
  }
}
</style>