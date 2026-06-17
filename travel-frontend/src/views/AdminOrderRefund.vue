<template>
  <div class="admin-order-refund">
    <div class="page-header">
      <h2>退款管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleRefresh">刷新</el-button>
      </div>
    </div>
    
    <!-- 筛选条件 -->
    <div class="filter-section">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="订单号">
          <el-input v-model="filterForm.orderNo" placeholder="请输入订单号" style="width: 200px"></el-input>
        </el-form-item>
        <el-form-item label="退款状态">
          <el-select v-model="filterForm.status" placeholder="请选择状态" style="width: 120px">
            <el-option label="全部" value=""></el-option>
            <el-option label="待审核" value="pending"></el-option>
            <el-option label="审核通过" value="approved"></el-option>
            <el-option label="已完成" value="completed"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 退款列表 -->
    <div class="refund-table">
      <el-table :data="refunds" style="width: 100%">
        <el-table-column prop="refundNo" label="售后单号" width="180"></el-table-column>
        <el-table-column prop="orderNo" label="订单号" width="180"></el-table-column>
        <el-table-column prop="productName" label="产品名称"></el-table-column>
        <el-table-column prop="contactName" label="联系人" width="100"></el-table-column>
        <el-table-column prop="contactPhone" label="联系电话" width="120"></el-table-column>
        <el-table-column label="退款金额" width="100">
          <template #default="scope">
            ¥{{ (scope.row.amount / 100).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="reason" label="退款原因" width="200"></el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="申请时间" width="180"></el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="viewRefundDetail(scope.row.id)">查看详情</el-button>
            <el-button size="small" type="primary" v-if="scope.row.status === 'pending'" @click="approveRefund(scope.row.id)">同意</el-button>
            <el-button size="small" type="danger" v-if="scope.row.status === 'pending'" @click="rejectRefund(scope.row.id)">拒绝</el-button>
            <el-button size="small" type="success" v-if="scope.row.status === 'approved'" @click="completeRefund(scope.row.id)">标记完成</el-button>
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
export default {
  data() {
    return {
      refunds: [],
      total: 0,
      currentPage: 1,
      pageSize: 10,
      loading: false,
      filterForm: {
        orderNo: '',
        status: ''
      }
    }
  },
  mounted() {
    this.getRefunds()
  },
  methods: {
    async getRefunds() {
      this.loading = true
      try {
        // 模拟获取退款列表
        const orders = JSON.parse(localStorage.getItem('travelOrders') || '[]')
        const refundOrders = orders.filter(order => order.status === 'refunding')
        
        this.refunds = refundOrders.map(order => ({
          id: order.id,
          refundNo: `REF${order.orderNo.substring(3)}`,
          orderNo: order.orderNo,
          productName: order.productName,
          contactName: order.contactName,
          contactPhone: order.contactPhone,
          amount: order.payAmount,
          reason: order.refundReason || '无',
          status: 'pending', // 模拟状态
          createdAt: order.refundRequestTime || order.createdAt
        }))
        
        this.total = this.refunds.length
      } catch (error) {
        console.error('获取退款列表失败:', error)
        this.$message.error('获取退款列表失败')
      } finally {
        this.loading = false
      }
    },
    getStatusText(status) {
      const statusMap = {
        pending: '待审核',
        approved: '审核通过',
        completed: '已完成'
      }
      return statusMap[status] || status
    },
    getStatusType(status) {
      const typeMap = {
        pending: 'warning',
        approved: 'info',
        completed: 'success'
      }
      return typeMap[status] || ''
    },
    viewRefundDetail(refundId) {
      // 这里可以跳转到退款详情页，或者在弹窗中展示
      console.log('查看退款详情:', refundId)
      this.$message.info('查看退款详情功能开发中')
    },
    async approveRefund(refundId) {
      try {
        // 模拟同意退款
        this.$message.success('退款审核通过')
        this.getRefunds()
      } catch (error) {
        console.error('同意退款失败:', error)
        this.$message.error('同意退款失败')
      }
    },
    async rejectRefund(refundId) {
      try {
        // 模拟拒绝退款
        this.$message.success('退款已拒绝')
        this.getRefunds()
      } catch (error) {
        console.error('拒绝退款失败:', error)
        this.$message.error('拒绝退款失败')
      }
    },
    async completeRefund(refundId) {
      try {
        // 模拟标记退款完成
        this.$message.success('退款已完成')
        this.getRefunds()
      } catch (error) {
        console.error('标记退款完成失败:', error)
        this.$message.error('标记退款完成失败')
      }
    },
    handleSearch() {
      this.currentPage = 1
      this.getRefunds()
    },
    resetFilter() {
      this.filterForm = {
        orderNo: '',
        status: ''
      }
      this.currentPage = 1
      this.getRefunds()
    },
    handleRefresh() {
      this.getRefunds()
    },
    handleSizeChange(size) {
      this.pageSize = size
      this.getRefunds()
    },
    handleCurrentChange(current) {
      this.currentPage = current
      this.getRefunds()
    }
  }
}
</script>

<style scoped>
.admin-order-refund {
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

.refund-table {
  margin-bottom: 20px;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>