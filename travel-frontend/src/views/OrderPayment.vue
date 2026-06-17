<template>
  <div class="order-payment">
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
    
    <!-- 支付页面 -->
    <div v-else-if="order" class="card-container">
      <div class="card-header">
        <button class="primary-btn" @click="goBack">返回</button>
        <h2>订单支付</h2>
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
          <span class="label">订单金额：</span>
          <span class="value amount">¥{{ (order.payAmount / 100).toFixed(2) }}</span>
        </div>
      </div>
      
      <!-- 支付方式 -->
      <div class="payment-section">
        <h3>选择支付方式</h3>
        <div class="payment-methods">
          <div class="payment-method">
            <input type="radio" id="wechat" name="payment" value="wechat" v-model="paymentMethod">
            <label for="wechat">
              <span class="method-icon">💳</span>
              <span class="method-name">微信支付</span>
            </label>
          </div>
          <div class="payment-method">
            <input type="radio" id="alipay" name="payment" value="alipay" v-model="paymentMethod">
            <label for="alipay">
              <span class="method-icon">💳</span>
              <span class="method-name">支付宝</span>
            </label>
          </div>
          <div class="payment-method">
            <input type="radio" id="card" name="payment" value="card" v-model="paymentMethod">
            <label for="card">
              <span class="method-icon">💳</span>
              <span class="method-name">银行卡</span>
            </label>
          </div>
        </div>
      </div>
      
      <!-- 模拟支付选项 -->
      <div class="simulation-section">
        <h3>模拟支付</h3>
        <p class="simulation-hint">请选择支付结果进行测试</p>
        <div class="simulation-buttons">
          <button class="success-btn" @click="processPayment(true)">已支付完成</button>
          <button class="danger-btn" @click="processPayment(false)">未支付</button>
        </div>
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
      error: false,
      paymentMethod: 'wechat'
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
    async processPayment(isPaid) {
      try {
        const result = await orderService.payOrder(this.order.orderNo, isPaid)
        if (result) {
          if (isPaid) {
            // 支付成功，跳转到支付成功页面
            this.$router.push(`/order/payment/success/${this.order.orderNo}`)
          } else {
            // 未支付，返回订单详情
            this.$message.info('您选择了未支付，订单仍为待支付状态')
            this.$router.push(`/order/detail/${this.order.orderNo}`)
          }
        } else {
          this.$message.error('支付处理失败')
        }
      } catch (error) {
        console.error('支付处理失败:', error)
        this.$message.error(error.message || '支付处理失败')
      }
    },
    goBack() {
      this.$router.push(`/order/detail/${this.order.orderNo}`)
    }
  }
}
</script>

<style scoped>
.order-payment {
  padding: 20px;
  min-height: 100vh;
}

.card-container {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e9ecef;
}

.card-header h2 {
  margin: 0;
  color: #333;
  font-size: 20px;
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

/* 订单信息 */
.order-info {
  margin-bottom: 30px;
  padding: 20px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
}

.order-info h3 {
  margin: 0 0 20px 0;
  color: #333;
  font-size: 16px;
  border-bottom: 1px solid #e9ecef;
  padding-bottom: 10px;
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

/* 支付方式 */
.payment-section {
  margin-bottom: 30px;
  padding: 20px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
}

.payment-section h3 {
  margin: 0 0 20px 0;
  color: #333;
  font-size: 16px;
  border-bottom: 1px solid #e9ecef;
  padding-bottom: 10px;
}

.payment-methods {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.payment-method {
  display: flex;
  align-items: center;
  padding: 15px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.payment-method:hover {
  border-color: #4CAF50;
  background-color: #f8f9fa;
}

.payment-method input[type="radio"] {
  margin-right: 15px;
  transform: scale(1.2);
}

.payment-method label {
  display: flex;
  align-items: center;
  flex: 1;
  cursor: pointer;
}

.method-icon {
  font-size: 24px;
  margin-right: 15px;
}

.method-name {
  font-size: 16px;
  color: #333;
}

/* 模拟支付 */
.simulation-section {
  margin-bottom: 30px;
  padding: 20px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  background-color: #f8f9fa;
}

.simulation-section h3 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 16px;
  border-bottom: 1px solid #e9ecef;
  padding-bottom: 10px;
}

.simulation-hint {
  font-size: 14px;
  color: #666;
  margin-bottom: 20px;
  text-align: center;
}

.simulation-buttons {
  display: flex;
  gap: 20px;
  justify-content: center;
}

.success-btn,
.danger-btn {
  padding: 12px 32px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
  transition: background-color 0.3s ease;
  min-width: 150px;
}

.success-btn {
  background-color: #28a745;
  color: white;
}

.success-btn:hover {
  background-color: #218838;
}

.danger-btn {
  background-color: #dc3545;
  color: white;
}

.danger-btn:hover {
  background-color: #c82333;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .order-payment {
    padding: 10px;
  }
  
  .card-container {
    padding: 15px;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .order-info,
  .payment-section,
  .simulation-section {
    padding: 15px;
  }
  
  .info-row .label {
    width: 80px;
    font-size: 14px;
  }
  
  .info-row .value {
    font-size: 14px;
  }
  
  .simulation-buttons {
    flex-direction: column;
    align-items: center;
  }
  
  .success-btn,
  .danger-btn {
    width: 100%;
    max-width: 250px;
  }
}
</style>