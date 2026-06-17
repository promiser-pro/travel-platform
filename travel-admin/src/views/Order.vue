<template>
  <div class="order-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>订单管理</span>
          <el-button type="primary" @click="showCreateDialog">创建订单</el-button>
        </div>
      </template>
      
      <!-- 搜索栏 -->
      <div class="search-bar" style="margin-bottom: 20px">
        <el-select v-model="statusFilter" placeholder="选择状态" style="width: 150px; margin-right: 10px">
          <el-option label="全部" value=""></el-option>
          <el-option label="待支付" value="待支付"></el-option>
          <el-option label="已支付" value="已支付"></el-option>
          <el-option label="已完成" value="已完成"></el-option>
          <el-option label="已取消" value="已取消"></el-option>
        </el-select>
        <el-button type="primary" @click="loadOrders">搜索</el-button>
      </div>
      
      <el-table v-loading="loading" :data="orders" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="orderNo" label="订单号"></el-table-column>
        <el-table-column prop="userId" label="用户ID" width="100"></el-table-column>
        <el-table-column prop="scenicSpotId" label="景点ID" width="100"></el-table-column>
        <el-table-column prop="totalPrice" label="总价" width="100">
          <template #default="scope">
            <span>¥{{ scope.row.totalPrice }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="num" label="数量" width="80"></el-table-column>
        <el-table-column prop="orderDate" label="订单日期" width="150"></el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-select v-model="scope.row.status" @change="updateOrderStatus(scope.row.id, scope.row.status)" :disabled="updatingStatus.includes(scope.row.id)">
              <el-option label="待支付" value="待支付"></el-option>
              <el-option label="已支付" value="已支付"></el-option>
              <el-option label="已完成" value="已完成"></el-option>
              <el-option label="已取消" value="已取消"></el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180"></el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button type="primary" size="small" @click="viewOrder(scope.row.id)">查看</el-button>
            <el-button v-if="scope.row.status === '待支付'" type="success" size="small" @click="payOrder(scope.row.id)">支付</el-button>
            <el-button v-if="scope.row.status === '待支付' || scope.row.status === '已支付'" type="danger" size="small" @click="cancelOrder(scope.row.id)">取消</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div v-if="error" class="error-message">
        <el-alert
          title="获取订单列表失败"
          type="error"
          :closable="false"
          show-icon
        />
        <el-button type="primary" @click="loadOrders" style="margin-top: 10px">重试</el-button>
      </div>
      
      <div class="pagination" style="margin-top: 20px; display: flex; justify-content: flex-end;">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 创建订单对话框 -->
    <el-dialog
      v-model="createDialogVisible"
      title="创建订单"
      width="500px"
    >
      <el-form :model="newOrder" label-width="100px">
        <el-form-item label="用户ID">
          <el-input v-model="newOrder.userId" type="number"></el-input>
        </el-form-item>
        <el-form-item label="景点ID">
          <el-input v-model="newOrder.scenicSpotId" type="number"></el-input>
        </el-form-item>
        <el-form-item label="酒店ID">
          <el-input v-model="newOrder.hotelId" type="number"></el-input>
        </el-form-item>
        <el-form-item label="线路ID">
          <el-input v-model="newOrder.routeId" type="number"></el-input>
        </el-form-item>
        <el-form-item label="总价">
          <el-input v-model="newOrder.totalPrice" type="number" step="0.01"></el-input>
        </el-form-item>
        <el-form-item label="数量">
          <el-input v-model="newOrder.num" type="number"></el-input>
        </el-form-item>
        <el-form-item label="订单日期">
          <el-date-picker v-model="newOrder.orderDate" type="date"></el-date-picker>
        </el-form-item>
        <el-form-item label="联系人">
          <el-input v-model="newOrder.contactName"></el-input>
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="newOrder.contactPhone"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="createDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="createOrder">创建</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 订单详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="订单详情"
      width="600px"
    >
      <div v-if="currentOrder" class="order-detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="订单号">{{ currentOrder.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="用户ID">{{ currentOrder.userId }}</el-descriptions-item>
          <el-descriptions-item label="景点ID">{{ currentOrder.scenicSpotId || '-' }}</el-descriptions-item>
          <el-descriptions-item label="酒店ID">{{ currentOrder.hotelId || '-' }}</el-descriptions-item>
          <el-descriptions-item label="线路ID">{{ currentOrder.routeId || '-' }}</el-descriptions-item>
          <el-descriptions-item label="总价">¥{{ currentOrder.totalPrice }}</el-descriptions-item>
          <el-descriptions-item label="数量">{{ currentOrder.num || 1 }}</el-descriptions-item>
          <el-descriptions-item label="订单日期">{{ currentOrder.orderDate || '-' }}</el-descriptions-item>
          <el-descriptions-item label="联系人">{{ currentOrder.contactName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentOrder.contactPhone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ currentOrder.status }}</el-descriptions-item>
          <el-descriptions-item label="支付方式">{{ currentOrder.payMethod || '-' }}</el-descriptions-item>
          <el-descriptions-item label="交易ID">{{ currentOrder.transactionId || '-' }}</el-descriptions-item>
          <el-descriptions-item label="支付时间">{{ currentOrder.payTime || '-' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentOrder.createdAt }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ currentOrder.updatedAt }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
    
    <!-- 支付订单对话框 -->
    <el-dialog
      v-model="payDialogVisible"
      title="支付订单"
      width="400px"
    >
      <el-form :model="payForm" label-width="100px">
        <el-form-item label="支付方式">
          <el-select v-model="payForm.payMethod" placeholder="选择支付方式">
            <el-option label="微信支付" value="微信支付"></el-option>
            <el-option label="支付宝" value="支付宝"></el-option>
            <el-option label="银行卡" value="银行卡"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="交易ID">
          <el-input v-model="payForm.transactionId"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="payDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmPay">确认支付</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { orderApi } from '../services/api'
import { ElMessage, ElMessageBox } from 'element-plus'

const orders = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const error = ref(false)
const updatingStatus = ref([])
const statusFilter = ref('')

// 对话框状态
const createDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const payDialogVisible = ref(false)

// 表单数据
const newOrder = reactive({
  userId: '',
  scenicSpotId: '',
  hotelId: '',
  routeId: '',
  totalPrice: '',
  num: 1,
  orderDate: new Date(),
  contactName: '',
  contactPhone: ''
})

const currentOrder = ref(null)
const payForm = reactive({
  payMethod: '',
  transactionId: '',
  orderId: ''
})

const loadOrders = async () => {
  loading.value = true
  error.value = false
  try {
    const response = await orderApi.list({
      page: currentPage.value,
      size: pageSize.value,
      status: statusFilter.value
    })
    orders.value = response.data || []
    total.value = orders.value.length
  } catch (err) {
    console.error('获取订单列表失败:', err)
    error.value = true
    ElMessage.error('获取订单列表失败')
  } finally {
    loading.value = false
  }
}

const updateOrderStatus = async (orderId, status) => {
  updatingStatus.value.push(orderId)
  try {
    await orderApi.update(orderId, { status })
    ElMessage.success('订单状态更新成功')
  } catch (err) {
    console.error('更新订单状态失败:', err)
    ElMessage.error('订单状态更新失败')
  } finally {
    updatingStatus.value = updatingStatus.value.filter(id => id !== orderId)
  }
}

const viewOrder = async (orderId) => {
  try {
    const response = await orderApi.get(orderId)
    currentOrder.value = response.data
    detailDialogVisible.value = true
  } catch (err) {
    console.error('获取订单详情失败:', err)
    ElMessage.error('获取订单详情失败')
  }
}

const showCreateDialog = () => {
  // 重置表单
  Object.assign(newOrder, {
    userId: '',
    scenicSpotId: '',
    hotelId: '',
    routeId: '',
    totalPrice: '',
    num: 1,
    orderDate: new Date(),
    contactName: '',
    contactPhone: ''
  })
  createDialogVisible.value = true
}

const createOrder = async () => {
  try {
    await orderApi.create(newOrder)
    ElMessage.success('订单创建成功')
    createDialogVisible.value = false
    loadOrders()
  } catch (err) {
    console.error('创建订单失败:', err)
    ElMessage.error('创建订单失败')
  }
}

const payOrder = (orderId) => {
  payForm.orderId = orderId
  payForm.payMethod = '微信支付'
  payForm.transactionId = 'TXN' + Date.now()
  payDialogVisible.value = true
}

const confirmPay = async () => {
  try {
    await orderApi.pay(payForm.orderId, {
      payMethod: payForm.payMethod,
      transactionId: payForm.transactionId
    })
    ElMessage.success('订单支付成功')
    payDialogVisible.value = false
    loadOrders()
  } catch (err) {
    console.error('支付订单失败:', err)
    ElMessage.error('支付订单失败')
  }
}

const cancelOrder = async (orderId) => {
  try {
    await ElMessageBox.confirm('确定要取消该订单吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await orderApi.cancel(orderId)
    ElMessage.success('订单取消成功')
    loadOrders()
  } catch (err) {
    if (err !== 'cancel') {
      console.error('取消订单失败:', err)
      ElMessage.error('取消订单失败')
    }
  }
}

const handleSizeChange = (size) => {
  pageSize.value = size
  loadOrders()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  loadOrders()
}

onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.order-container {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-bar {
  display: flex;
  align-items: center;
}

.pagination {
  margin-top: 20px;
}

.order-detail {
  margin-top: 20px;
}

.dialog-footer {
  width: 100%;
  display: flex;
  justify-content: flex-end;
}
</style>