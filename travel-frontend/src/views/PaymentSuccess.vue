<template>
  <div class="payment-success">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>
    
    <!-- 错误状态 -->
    <div v-else-if="error" class="empty-container">
      <div class="empty-icon">⚠️</div>
      <p>获取订单信息失败</p>
      <button class="primary-btn" @click="getOrderDetail">重新加载</button>
    </div>
    
    <!-- 支付成功页面 -->
    <div v-else-if="order" class="card-container">
      <div class="success-header">
        <div class="success-icon">✅</div>
        <h2>支付成功</h2>
        <p>您的订单已支付成功，感谢您的购买</p>
      </div>
      
      <!-- 支付凭证 -->
      <div class="voucher-section">
        <h3>支付凭证号</h3>
        <div class="voucher-code">{{ order.paymentVoucher }}</div>
        <p class="voucher-hint">请保存此凭证号，作为入园/消费的凭证</p>
      </div>
      
      <!-- 订单信息 -->
      <div class="order-info">
        <h3>订单信息</h3>
        <div class="info-row">
          <span class="label">订单号：</span>
          <span class="value">{{ order.orderNo }}</span>
        </div>
        <div class="info-row">
          <span class="label">产品名称：</span>
          <span class="value">{{ order.productName }}</span>
        </div>
        <div class="info-row">
          <span class="label">支付金额：</span>
          <span class="value amount">¥{{ (order.payAmount / 100).toFixed(2) }}</span>
        </div>
        <div class="info-row">
          <span class="label">支付时间：</span>
          <span class="value">{{ order.paidAt }}</span>
        </div>
      </div>
      
      <!-- 操作按钮 -->
      <div class="action-section">
        <button class="primary-btn" @click="viewOrderDetail">查看订单详情</button>
        <button class="secondary-btn" @click="goHome">返回首页</button>
      </div>
    </div>
  </div>
</template>

<script>
import orderService from '../services/orderService'

export default {
  data() {
    return {
      order: null,
      loading: false,
      error: false
    }
  },
  mounted() {
    this.getOrderDetail()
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
    viewOrderDetail() {
      this.$router.push(`/order/detail/${this.order.orderNo}`)
    },
    goHome() {
      this.$router.push('/')
    }
  }
}
</script>

<style scoped>
.payment-success {
  padding: 20px;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

.card-container {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 40px;
  max-width: 600px;
  width: 100%;
  text-align: center;
}

/* 加载状态 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 0;
}

.loading-spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #4CAF50;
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

/* 空状态 */
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 0;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 20px;
}

.empty-container p {
  font-size: 16px;
  color: #666;
  margin-bottom: 20px;
}

/* 成功头部 */
.success-header {
  margin-bottom: 40px;
}

.success-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.success-header h2 {
  margin: 0 0 10px 0;
  color: #28a745;
  font-size: 24px;
}

.success-header p {
  margin: 0;
  color: #666;
  font-size: 16px;
}

/* 支付凭证 */
.voucher-section {
  margin-bottom: 40px;
  padding: 30px;
  background-color: #e3f2fd;
  border-radius: 8px;
  border: 1px solid #bbdefb;
}

.voucher-section h3 {
  margin: 0 0 15px 0;
  color: #1565c0;
  font-size: 18px;
}

.voucher-code {
  font-size: 24px;
  font-weight: bold;
  color: #1565c0;
  margin: 20px 0;
  word-break: break-all;
  padding: 15px;
  background-color: white;
  border-radius: 6px;
  border: 1px solid #bbdefb;
}

.voucher-hint {
  font-size: 14px;
  color: #666;
  margin: 15px 0 0 0;
}

/* 订单信息 */
.order-info {
  margin-bottom: 40px;
  padding: 20px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  text-align: left;
}

.order-info h3 {
  margin: 0 0 20px 0;
  color: #333;
  font-size: 16px;
  border-bottom: 1px solid #e9ecef;
  padding-bottom: 10px;
  text-align: center;
}

.info-row {
  display: flex;
  margin-bottom: 10px;
}

.info-row .label {
  width: 100px;
  font-weight: bold;
  color: #666;
}

.info-row .value {
  flex: 1;
  color: #333;
}

.info-row .amount {
  font-size: 18px;
  font-weight: bold;
  color: #dc3545;
}

/* 操作按钮 */
.action-section {
  display: flex;
  gap: 20px;
  justify-content: center;
}

.primary-btn,
.secondary-btn {
  padding: 12px 32px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
  transition: background-color 0.3s ease;
  min-width: 150px;
}

.primary-btn {
  background-color: #4CAF50;
  color: white;
}

.primary-btn:hover {
  background-color: #45a049;
}

.secondary-btn {
  background-color: #6c757d;
  color: white;
}

.secondary-btn:hover {
  background-color: #5a6268;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .payment-success {
    padding: 10px;
  }
  
  .card-container {
    padding: 20px;
  }
  
  .success-icon {
    font-size: 48px;
  }
  
  .success-header h2 {
    font-size: 20px;
  }
  
  .voucher-code {
    font-size: 18px;
    padding: 10px;
  }
  
  .order-info {
    padding: 15px;
  }
  
  .info-row .label {
    width: 80px;
    font-size: 14px;
  }
  
  .info-row .value {
    font-size: 14px;
  }
  
  .action-section {
    flex-direction: column;
    align-items: center;
  }
  
  .primary-btn,
  .secondary-btn {
    width: 100%;
    max-width: 250px;
  }
}
</style>