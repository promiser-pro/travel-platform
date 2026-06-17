<template>
  <div class="admin-order">
    <div class="page-header">
      <h2>订单管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleRefresh">刷新</el-button>
        <el-button @click="handleExport">导出Excel</el-button>
      </div>
    </div>
    
    <!-- 筛选条件 -->
    <div class="filter-section">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="订单号">
          <el-input v-model="filterForm.orderNo" placeholder="请输入订单号" style="width: 200px"></el-input>
        </el-form-item>
        <el-form-item label="用户手机">
          <el-input v-model="filterForm.phone" placeholder="请输入用户手机" style="width: 150px"></el-input>
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="filterForm.status" placeholder="请选择状态" style="width: 120px">
            <el-option label="全部" value=""></el-option>
            <el-option label="待支付" value="pending"></el-option>
            <el-option label="待确认" value="pending_confirm"></el-option>
            <el-option label="已确认" value="confirmed"></el-option>
            <el-option label="已完成" value="completed"></el-option>
            <el-option label="已取消" value="cancelled"></el-option>
            <el-option label="售后中" value="refunding"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 250px"
          ></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 订单列表 -->
    <div class="order-table">
      <el-table :data="orders" style="width: 100%">
        <el-table-column prop="orderNo" label="订单号" width="180"></el-table-column>
        <el-table-column prop="productName" label="产品名称"></el-table-column>
        <el-table-column prop="contactName" label="联系人" width="100"></el-table-column>
        <el-table-column prop="contactPhone" label="联系电话" width="120"></el-table-column>
        <el-table-column label="订单金额" width="100">
          <template #default="scope">
            ¥{{ (scope.row.payAmount / 100).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="订单状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180"></el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="viewOrderDetail(scope.row.orderNo)">查看详情</el-button>
            <el-button size="small" type="primary" v-if="scope.row.status === 'pending_confirm'" @click="confirmOrder(scope.row.id)">确认订单</el-button>
            <el-button size="small" type="danger" v-if="scope.row.status === 'pending' || scope.row.status === 'pending_confirm'" @click="cancelOrder(scope.row.id)">取消订单</el-button>
            <el-button size="small" type="warning" v-if="scope.row.status === 'confirmed'" @click="completeOrder(scope.row.id)">完成订单</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    
    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      ></el-pagination>
    </div>
  </div>
</template>

<script>
import orderService, { ORDER_STATUS, ORDER_STATUS_TEXT, ORDER_STATUS_TYPE } from '../services/orderService'
import { getStatusText, getStatusTagType } from '../utils/orderStatusUtils'

export default {
  data() {
    return {
      orders: [],
      total: 0,
      currentPage: 1,
      pageSize: 10,
      loading: false,
      filterForm: {
        orderNo: '',
        phone: '',
        status: '',
        dateRange: []
      }
    }
  },
  mounted() {
    this.getOrders()
  },
  methods: {
    async getOrders() {
      this.loading = true
      try {
        const result = await orderService.getOrders(this.currentPage, this.pageSize)
        this.orders = result.data || []
        this.total = result.total || 0
      } catch (error) {
        console.error('获取订单列表失败:', error)
        this.$message.error('获取订单列表失败')
      } finally {
        this.loading = false
      }
    },
    viewOrderDetail(orderNo) {
      // 这里可以跳转到订单详情页，或者在弹窗中展示
      console.log('查看订单详情:', orderNo)
      this.$message.info('查看订单详情功能开发中')
    },
    async confirmOrder(orderId) {
      try {
        const result = await orderService.confirmOrder(orderId)
        if (result) {
          this.$message.success('订单已确认')
          this.getOrders()
        } else {
          this.$message.error('确认订单失败')
        }
      } catch (error) {
        console.error('确认订单失败:', error)
        this.$message.error(error.message || '确认订单失败')
      }
    },
    async cancelOrder(orderId) {
      try {
        const result = await orderService.cancelOrder(orderId)
        if (result) {
          this.$message.success('订单已取消')
          this.getOrders()
        } else {
          this.$message.error('取消订单失败')
        }
      } catch (error) {
        console.error('取消订单失败:', error)
        this.$message.error(error.message || '取消订单失败')
      }
    },
    async completeOrder(orderId) {
      try {
        const result = await orderService.completeOrder(orderId)
        if (result) {
          this.$message.success('订单已完成')
          this.getOrders()
        } else {
          this.$message.error('完成订单失败')
        }
      } catch (error) {
        console.error('完成订单失败:', error)
        this.$message.error(error.message || '完成订单失败')
      }
    },
    handleSearch() {
      this.currentPage = 1
      this.getOrders()
    },
    resetFilter() {
      this.filterForm = {
        orderNo: '',
        phone: '',
        status: '',
        dateRange: []
      }
      this.currentPage = 1
      this.getOrders()
    },
    handleRefresh() {
      this.getOrders()
    },
    handleExport() {
      // 模拟导出Excel
      this.$message.info('导出功能开发中')
    },
    handleSizeChange(size) {
      this.pageSize = size
      this.getOrders()
    },
    handleCurrentChange(current) {
      this.currentPage = current
      this.getOrders()
    }
  }
}
</script>

<style scoped>
.admin-order {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e9ecef;
}

.page-header h2 {
  margin: 0;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.filter-section {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.filter-form {
  display: flex;
  align-items: center;
  gap: 10px;
}

.order-table {
  margin-bottom: 20px;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>