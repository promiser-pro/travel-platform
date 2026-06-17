<template>
  <div class="admin-dashboard">
    <div class="dashboard-sidebar">
      <div class="sidebar-header">
        <h2 class="sidebar-title">后台管理</h2>
      </div>
      <nav class="sidebar-nav">
        <ul class="nav-list">
          <li class="nav-item" :class="{ active: activeTab === 'dashboard' }">
            <button @click="activeTab = 'dashboard'" class="nav-link">
              <span class="nav-icon">📊</span>
              <span class="nav-text">仪表盘</span>
            </button>
          </li>
          <li class="nav-item" :class="{ active: activeTab === 'products' }">
            <button @click="activeTab = 'products'" class="nav-link">
              <span class="nav-icon">🏞️</span>
              <span class="nav-text">产品管理</span>
            </button>
          </li>
          <li class="nav-item" :class="{ active: activeTab === 'orders' }">
            <button @click="activeTab = 'orders'" class="nav-link">
              <span class="nav-icon">📋</span>
              <span class="nav-text">订单管理</span>
            </button>
          </li>
          <li class="nav-item" :class="{ active: activeTab === 'users' }">
            <button @click="activeTab = 'users'" class="nav-link">
              <span class="nav-icon">👥</span>
              <span class="nav-text">用户管理</span>
            </button>
          </li>
          <li class="nav-item" :class="{ active: activeTab === 'content' }">
            <button @click="activeTab = 'content'" class="nav-link">
              <span class="nav-icon">📝</span>
              <span class="nav-text">内容审核</span>
            </button>
          </li>
          <li class="nav-item">
            <button @click="logout" class="nav-link logout">
              <span class="nav-icon">🚪</span>
              <span class="nav-text">退出登录</span>
            </button>
          </li>
        </ul>
      </nav>
    </div>
    
    <div class="dashboard-content">
      <div class="content-header">
        <h1 class="content-title">{{ getTabTitle() }}</h1>
        <div class="user-info">
          <span class="user-name">{{ userStore.userInfo?.username }}</span>
          <button @click="logout" class="logout-btn">退出</button>
        </div>
      </div>
      
      <div class="content-body">
        <!-- 仪表盘 -->
        <div v-if="activeTab === 'dashboard'" class="dashboard-section">
          <div class="stats-grid">
            <BaseCard class="stat-card">
              <div class="stat-content">
                <div class="stat-icon">👥</div>
                <div class="stat-info">
                  <h3 class="stat-title">总用户数</h3>
                  <p class="stat-value">{{ stats.totalUsers }}</p>
                </div>
              </div>
            </BaseCard>
            
            <BaseCard class="stat-card">
              <div class="stat-content">
                <div class="stat-icon">📋</div>
                <div class="stat-info">
                  <h3 class="stat-title">总订单数</h3>
                  <p class="stat-value">{{ stats.totalOrders }}</p>
                </div>
              </div>
            </BaseCard>
            
            <BaseCard class="stat-card">
              <div class="stat-content">
                <div class="stat-icon">🏞️</div>
                <div class="stat-info">
                  <h3 class="stat-title">总产品数</h3>
                  <p class="stat-value">{{ stats.totalProducts }}</p>
                </div>
              </div>
            </BaseCard>
            
            <BaseCard class="stat-card">
              <div class="stat-content">
                <div class="stat-icon">💰</div>
                <div class="stat-info">
                  <h3 class="stat-title">总销售额</h3>
                  <p class="stat-value">¥{{ stats.totalSales }}</p>
                </div>
              </div>
            </BaseCard>
          </div>
          
          <div class="recent-orders">
            <BaseCard>
              <h3 class="section-title">最近订单</h3>
              <div class="order-table">
                <table>
                  <thead>
                    <tr>
                      <th>订单号</th>
                      <th>用户</th>
                      <th>产品</th>
                      <th>金额</th>
                      <th>状态</th>
                      <th>时间</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="order in recentOrders" :key="order.id">
                      <td>{{ order.orderId }}</td>
                      <td>{{ order.user.username }}</td>
                      <td>{{ order.product.name }}</td>
                      <td>¥{{ order.totalAmount }}</td>
                      <td>
                        <span :class="['status-badge', order.status]">
                          {{ getOrderStatusText(order.status) }}
                        </span>
                      </td>
                      <td>{{ formatDate(order.createdAt) }}</td>
                      <td>
                        <button @click="viewOrder(order.id)" class="action-btn view">查看</button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </BaseCard>
          </div>
        </div>
        
        <!-- 产品管理 -->
        <div v-if="activeTab === 'products'" class="products-section">
          <BaseCard>
            <div class="section-header">
              <h3 class="section-title">产品管理</h3>
              <button @click="showCreateProductModal = true" class="create-btn">添加产品</button>
            </div>
            
            <div class="product-filter">
              <select v-model="productFilter.type" class="filter-select">
                <option value="">所有类型</option>
                <option value="attraction">景点</option>
                <option value="hotel">酒店</option>
                <option value="restaurant">餐饮</option>
                <option value="tour">线路</option>
              </select>
              <input 
                type="text" 
                v-model="productFilter.search" 
                placeholder="搜索产品名称"
                class="search-input"
              >
            </div>
            
            <div class="product-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>名称</th>
                    <th>类型</th>
                    <th>价格</th>
                    <th>评分</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="product in products" :key="product.id">
                    <td>{{ product.id }}</td>
                    <td>{{ product.name }}</td>
                    <td>{{ getProductTypeText(product.type) }}</td>
                    <td>¥{{ product.price }}</td>
                    <td>{{ product.rating }}</td>
                    <td>
                      <span :class="['status-badge', product.status]">
                        {{ product.status === 'active' ? '上架' : '下架' }}
                      </span>
                    </td>
                    <td>
                      <button @click="editProduct(product)" class="action-btn edit">编辑</button>
                      <button @click="toggleProductStatus(product)" class="action-btn status">
                        {{ product.status === 'active' ? '下架' : '上架' }}
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </BaseCard>
        </div>
        
        <!-- 订单管理 -->
        <div v-if="activeTab === 'orders'" class="orders-section">
          <BaseCard>
            <div class="section-header">
              <h3 class="section-title">订单管理</h3>
            </div>
            
            <div class="order-filter">
              <select v-model="orderFilter.status" class="filter-select">
                <option value="">所有状态</option>
                <option value="pending">待支付</option>
                <option value="paid">已支付</option>
                <option value="completed">已完成</option>
                <option value="cancelled">已取消</option>
              </select>
              <input 
                type="text" 
                v-model="orderFilter.search" 
                placeholder="搜索订单号或用户名"
                class="search-input"
              >
            </div>
            
            <div class="order-table">
              <table>
                <thead>
                  <tr>
                    <th>订单号</th>
                    <th>用户</th>
                    <th>产品</th>
                    <th>金额</th>
                    <th>状态</th>
                    <th>时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="order in orders" :key="order.id">
                    <td>{{ order.orderId }}</td>
                    <td>{{ order.user.username }}</td>
                    <td>{{ order.product.name }}</td>
                    <td>¥{{ order.totalAmount }}</td>
                    <td>
                      <span :class="['status-badge', order.status]">
                        {{ getOrderStatusText(order.status) }}
                      </span>
                    </td>
                    <td>{{ formatDate(order.createdAt) }}</td>
                    <td>
                      <button @click="viewOrder(order.id)" class="action-btn view">查看</button>
                      <button v-if="order.status === 'pending'" @click="cancelOrder(order.id)" class="action-btn cancel">取消</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </BaseCard>
        </div>
        
        <!-- 用户管理 -->
        <div v-if="activeTab === 'users'" class="users-section">
          <BaseCard>
            <div class="section-header">
              <h3 class="section-title">用户管理</h3>
            </div>
            
            <div class="user-filter">
              <select v-model="userFilter.role" class="filter-select">
                <option value="">所有角色</option>
                <option value="user">普通用户</option>
                <option value="admin">管理员</option>
              </select>
              <input 
                type="text" 
                v-model="userFilter.search" 
                placeholder="搜索用户名或邮箱"
                class="search-input"
              >
            </div>
            
            <div class="user-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>用户名</th>
                    <th>邮箱</th>
                    <th>角色</th>
                    <th>注册时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="user in users" :key="user.id">
                    <td>{{ user.id }}</td>
                    <td>{{ user.username }}</td>
                    <td>{{ user.email }}</td>
                    <td>
                      <span :class="['role-badge', user.role]">
                        {{ user.role === 'admin' ? '管理员' : '普通用户' }}
                      </span>
                    </td>
                    <td>{{ formatDate(user.createdAt) }}</td>
                    <td>
                      <button @click="viewUser(user.id)" class="action-btn view">查看</button>
                      <button @click="toggleUserRole(user)" class="action-btn role">
                        {{ user.role === 'admin' ? '设为用户' : '设为管理员' }}
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </BaseCard>
        </div>
        
        <!-- 内容审核 -->
        <div v-if="activeTab === 'content'" class="content-section">
          <BaseCard>
            <div class="section-header">
              <h3 class="section-title">内容审核</h3>
            </div>
            
            <div class="content-tabs">
              <button 
                :class="['tab-btn', { active: contentTab === 'posts' }]"
                @click="contentTab = 'posts'"
              >
                游记
              </button>
              <button 
                :class="['tab-btn', { active: contentTab === 'questions' }]"
                @click="contentTab = 'questions'"
              >
                问答
              </button>
            </div>
            
            <div v-if="contentTab === 'posts'" class="posts-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>标题</th>
                    <th>作者</th>
                    <th>浏览量</th>
                    <th>状态</th>
                    <th>发布时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="post in posts" :key="post.id">
                    <td>{{ post.id }}</td>
                    <td>{{ post.title }}</td>
                    <td>{{ post.author.username }}</td>
                    <td>{{ post.views }}</td>
                    <td>
                      <span :class="['status-badge', post.status]">
                        {{ post.status === 'published' ? '已发布' : '待审核' }}
                      </span>
                    </td>
                    <td>{{ formatDate(post.createdAt) }}</td>
                    <td>
                      <button @click="viewPost(post.id)" class="action-btn view">查看</button>
                      <button @click="approvePost(post.id)" class="action-btn approve">通过</button>
                      <button @click="rejectPost(post.id)" class="action-btn reject">拒绝</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div v-if="contentTab === 'questions'" class="questions-table">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>标题</th>
                    <th>提问者</th>
                    <th>回答数</th>
                    <th>发布时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="question in questions" :key="question.id">
                    <td>{{ question.id }}</td>
                    <td>{{ question.title }}</td>
                    <td>{{ question.author.username }}</td>
                    <td>{{ question.answers }}</td>
                    <td>{{ formatDate(question.createdAt) }}</td>
                    <td>
                      <button @click="viewQuestion(question.id)" class="action-btn view">查看</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </BaseCard>
        </div>
      </div>
    </div>
    
    <!-- 添加/编辑产品模态框 -->
    <Modal 
      v-model:visible="showCreateProductModal" 
      title="添加产品"
      width="800px"
    >
      <form @submit.prevent="saveProduct" class="product-form">
        <div class="form-group">
          <label for="product-name" class="form-label">产品名称</label>
          <input 
            type="text" 
            id="product-name" 
            v-model="productForm.name" 
            class="form-input"
            placeholder="请输入产品名称"
            required
          >
        </div>
        
        <div class="form-group">
          <label for="product-type" class="form-label">产品类型</label>
          <select id="product-type" v-model="productForm.type" class="form-input">
            <option value="attraction">景点</option>
            <option value="hotel">酒店</option>
            <option value="restaurant">餐饮</option>
            <option value="tour">线路</option>
          </select>
        </div>
        
        <div class="form-group">
          <label for="product-price" class="form-label">价格</label>
          <input 
            type="number" 
            id="product-price" 
            v-model="productForm.price" 
            class="form-input"
            placeholder="请输入价格"
            min="0"
            step="0.01"
            required
          >
        </div>
        
        <div class="form-group">
          <label for="product-description" class="form-label">描述</label>
          <textarea 
            id="product-description" 
            v-model="productForm.description" 
            class="form-textarea"
            placeholder="请输入产品描述"
            rows="5"
            required
          ></textarea>
        </div>
        
        <div class="form-actions">
          <button type="button" @click="showCreateProductModal = false" class="cancel-btn">取消</button>
          <button type="submit" class="submit-btn">保存</button>
        </div>
      </form>
    </Modal>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/stores/userStore';
import { useProductStore } from '@/stores/productStore';
import { useOrderStore } from '@/stores/orderStore';
import { useCommunityStore } from '@/stores/communityStore';
import { formatDate } from '@/utils/dateUtils';
import BaseCard from '@/components/common/BaseCard.vue';
import Modal from '@/components/common/Modal.vue';

const router = useRouter();
const userStore = useUserStore();
const productStore = useProductStore();
const orderStore = useOrderStore();
const communityStore = useCommunityStore();

const activeTab = ref('dashboard');
const contentTab = ref('posts');
const showCreateProductModal = ref(false);

const stats = ref({
  totalUsers: 123,
  totalOrders: 456,
  totalProducts: 78,
  totalSales: 98765
});

const recentOrders = ref([
  {
    id: 1,
    orderId: 'ORD20240101001',
    user: { username: 'user1' },
    product: { name: '故宫博物院' },
    totalAmount: 60,
    status: 'paid',
    createdAt: new Date()
  },
  {
    id: 2,
    orderId: 'ORD20240101002',
    user: { username: 'user2' },
    product: { name: '长城' },
    totalAmount: 80,
    status: 'pending',
    createdAt: new Date()
  }
]);

const products = ref([
  {
    id: 1,
    name: '故宫博物院',
    type: 'attraction',
    price: 60,
    rating: 4.8,
    status: 'active'
  },
  {
    id: 2,
    name: '长城',
    type: 'attraction',
    price: 80,
    rating: 4.9,
    status: 'active'
  }
]);

const orders = ref([
  {
    id: 1,
    orderId: 'ORD20240101001',
    user: { username: 'user1' },
    product: { name: '故宫博物院' },
    totalAmount: 60,
    status: 'paid',
    createdAt: new Date()
  },
  {
    id: 2,
    orderId: 'ORD20240101002',
    user: { username: 'user2' },
    product: { name: '长城' },
    totalAmount: 80,
    status: 'pending',
    createdAt: new Date()
  }
]);

const users = ref([
  {
    id: 1,
    username: 'admin',
    email: 'admin@example.com',
    role: 'admin',
    createdAt: new Date()
  },
  {
    id: 2,
    username: 'user1',
    email: 'user1@example.com',
    role: 'user',
    createdAt: new Date()
  }
]);

const posts = ref([
  {
    id: 1,
    title: '北京三日游',
    author: { username: 'user1' },
    views: 123,
    status: 'published',
    createdAt: new Date()
  },
  {
    id: 2,
    title: '上海美食之旅',
    author: { username: 'user2' },
    views: 456,
    status: 'pending',
    createdAt: new Date()
  }
]);

const questions = ref([
  {
    id: 1,
    title: '如何规划北京旅游路线？',
    author: { username: 'user1' },
    answers: 3,
    createdAt: new Date()
  },
  {
    id: 2,
    title: '上海有哪些必吃的美食？',
    author: { username: 'user2' },
    answers: 5,
    createdAt: new Date()
  }
]);

const productFilter = ref({
  type: '',
  search: ''
});

const orderFilter = ref({
  status: '',
  search: ''
});

const userFilter = ref({
  role: '',
  search: ''
});

const productForm = ref({
  name: '',
  type: 'attraction',
  price: '',
  description: ''
});

const getTabTitle = () => {
  const titles = {
    dashboard: '仪表盘',
    products: '产品管理',
    orders: '订单管理',
    users: '用户管理',
    content: '内容审核'
  };
  return titles[activeTab.value];
};

const getOrderStatusText = (status) => {
  const statusMap = {
    pending: '待支付',
    paid: '已支付',
    completed: '已完成',
    cancelled: '已取消'
  };
  return statusMap[status] || status;
};

const getProductTypeText = (type) => {
  const typeMap = {
    attraction: '景点',
    hotel: '酒店',
    restaurant: '餐饮',
    tour: '线路'
  };
  return typeMap[type] || type;
};

const logout = () => {
  userStore.logout();
  router.push('/admin');
};

const viewOrder = (orderId) => {
  // 查看订单详情
  console.log('查看订单:', orderId);
};

const editProduct = (product) => {
  // 编辑产品
  console.log('编辑产品:', product);
};

const toggleProductStatus = (product) => {
  // 切换产品状态
  product.status = product.status === 'active' ? 'inactive' : 'active';
  console.log('切换产品状态:', product);
};

const cancelOrder = (orderId) => {
  // 取消订单
  console.log('取消订单:', orderId);
};

const viewUser = (userId) => {
  // 查看用户详情
  console.log('查看用户:', userId);
};

const toggleUserRole = (user) => {
  // 切换用户角色
  user.role = user.role === 'admin' ? 'user' : 'admin';
  console.log('切换用户角色:', user);
};

const viewPost = (postId) => {
  // 查看游记详情
  console.log('查看游记:', postId);
};

const approvePost = (postId) => {
  // 批准游记
  console.log('批准游记:', postId);
};

const rejectPost = (postId) => {
  // 拒绝游记
  console.log('拒绝游记:', postId);
};

const viewQuestion = (questionId) => {
  // 查看问答详情
  console.log('查看问答:', questionId);
};

const saveProduct = () => {
  // 保存产品
  console.log('保存产品:', productForm.value);
  showCreateProductModal.value = false;
  // 重置表单
  productForm.value = {
    name: '',
    type: 'attraction',
    price: '',
    description: ''
  };
};

onMounted(() => {
  // 检查用户是否为管理员
  if (!userStore.isAdmin) {
    router.push('/admin');
  }
});
</script>

<style scoped>
.admin-dashboard {
  display: flex;
  min-height: 100vh;
}

.dashboard-sidebar {
  width: 250px;
  background: rgba(30, 20, 15, 0.9);
  border-right: 1px solid rgba(255, 200, 150, 0.25);
  padding: 2rem 0;
}

.sidebar-header {
  padding: 0 2rem 2rem;
  border-bottom: 1px solid rgba(255, 200, 150, 0.1);
}

.sidebar-title {
  font-size: 1.2rem;
  font-weight: bold;
  color: #fff;
  margin: 0;
}

.sidebar-nav {
  padding: 2rem 0;
}

.nav-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  margin: 0;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 2rem;
  width: 100%;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: left;
}

.nav-link:hover {
  background: rgba(255, 126, 95, 0.1);
  color: #fff;
}

.nav-link.active {
  background: linear-gradient(45deg, rgba(255, 126, 95, 0.2), rgba(254, 180, 123, 0.1));
  color: #ff7e5f;
  border-left: 3px solid #ff7e5f;
}

.nav-icon {
  font-size: 1.1rem;
}

.nav-link.logout {
  margin-top: 2rem;
  color: rgba(255, 87, 87, 0.7);
}

.nav-link.logout:hover {
  background: rgba(255, 87, 87, 0.1);
  color: #ff5757;
}

.dashboard-content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.content-title {
  font-size: 1.5rem;
  font-weight: bold;
  color: #fff;
  margin: 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-name {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9rem;
}

.logout-btn {
  background: transparent;
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 0.5rem 1rem;
  color: #fff;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background: rgba(255, 87, 87, 0.1);
  border-color: rgba(255, 87, 87, 0.3);
  color: #ff5757;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  padding: 1.5rem;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stat-icon {
  font-size: 2rem;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 126, 95, 0.2);
  border-radius: 12px;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
  margin: 0 0 0.5rem;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #fff;
  margin: 0;
}

.section-title {
  font-size: 1.2rem;
  font-weight: bold;
  color: #fff;
  margin: 0 0 1.5rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.create-btn {
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  border: none;
  border-radius: 8px;
  padding: 0.75rem 1.5rem;
  color: #fff;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.create-btn:hover {
  background: linear-gradient(45deg, #feb47b, #ff7e5f);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

.product-filter, .order-filter, .user-filter {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.filter-select, .search-input {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 0.75rem;
  color: #fff;
  font-size: 0.9rem;
  transition: all 0.3s ease;
}

.filter-select:focus, .search-input:focus {
  outline: none;
  border-color: #ff7e5f;
  box-shadow: 0 0 0 2px rgba(255, 126, 95, 0.2);
}

.search-input {
  flex: 1;
  min-width: 300px;
}

.product-table, .order-table, .user-table, .posts-table, .questions-table {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid rgba(255, 200, 150, 0.1);
}

th {
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
  font-size: 0.9rem;
}

td {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.85rem;
}

.status-badge, .role-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
}

.status-badge.pending {
  background: rgba(255, 193, 7, 0.2);
  border: 1px solid rgba(255, 193, 7, 0.3);
  color: #ffc107;
}

.status-badge.paid {
  background: rgba(76, 175, 80, 0.2);
  border: 1px solid rgba(76, 175, 80, 0.3);
  color: #4caf50;
}

.status-badge.completed {
  background: rgba(33, 150, 243, 0.2);
  border: 1px solid rgba(33, 150, 243, 0.3);
  color: #2196f3;
}

.status-badge.cancelled {
  background: rgba(255, 87, 87, 0.2);
  border: 1px solid rgba(255, 87, 87, 0.3);
  color: #ff5757;
}

.status-badge.active {
  background: rgba(76, 175, 80, 0.2);
  border: 1px solid rgba(76, 175, 80, 0.3);
  color: #4caf50;
}

.status-badge.inactive {
  background: rgba(158, 158, 158, 0.2);
  border: 1px solid rgba(158, 158, 158, 0.3);
  color: #9e9e9e;
}

.status-badge.published {
  background: rgba(76, 175, 80, 0.2);
  border: 1px solid rgba(76, 175, 80, 0.3);
  color: #4caf50;
}

.status-badge.pending {
  background: rgba(255, 193, 7, 0.2);
  border: 1px solid rgba(255, 193, 7, 0.3);
  color: #ffc107;
}

.role-badge.admin {
  background: rgba(33, 150, 243, 0.2);
  border: 1px solid rgba(33, 150, 243, 0.3);
  color: #2196f3;
}

.role-badge.user {
  background: rgba(158, 158, 158, 0.2);
  border: 1px solid rgba(158, 158, 158, 0.3);
  color: #9e9e9e;
}

.action-btn {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  margin-right: 0.5rem;
}

.action-btn.view {
  background: rgba(33, 150, 243, 0.2);
  color: #2196f3;
  border: 1px solid rgba(33, 150, 243, 0.3);
}

.action-btn.view:hover {
  background: rgba(33, 150, 243, 0.3);
}

.action-btn.edit {
  background: rgba(255, 193, 7, 0.2);
  color: #ffc107;
  border: 1px solid rgba(255, 193, 7, 0.3);
}

.action-btn.edit:hover {
  background: rgba(255, 193, 7, 0.3);
}

.action-btn.status {
  background: rgba(76, 175, 80, 0.2);
  color: #4caf50;
  border: 1px solid rgba(76, 175, 80, 0.3);
}

.action-btn.status:hover {
  background: rgba(76, 175, 80, 0.3);
}

.action-btn.cancel {
  background: rgba(255, 87, 87, 0.2);
  color: #ff5757;
  border: 1px solid rgba(255, 87, 87, 0.3);
}

.action-btn.cancel:hover {
  background: rgba(255, 87, 87, 0.3);
}

.action-btn.role {
  background: rgba(156, 39, 176, 0.2);
  color: #9c27b0;
  border: 1px solid rgba(156, 39, 176, 0.3);
}

.action-btn.role:hover {
  background: rgba(156, 39, 176, 0.3);
}

.action-btn.approve {
  background: rgba(76, 175, 80, 0.2);
  color: #4caf50;
  border: 1px solid rgba(76, 175, 80, 0.3);
}

.action-btn.approve:hover {
  background: rgba(76, 175, 80, 0.3);
}

.action-btn.reject {
  background: rgba(255, 87, 87, 0.2);
  color: #ff5757;
  border: 1px solid rgba(255, 87, 87, 0.3);
}

.action-btn.reject:hover {
  background: rgba(255, 87, 87, 0.3);
}

.content-tabs {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid rgba(255, 200, 150, 0.1);
}

.tab-btn {
  background: transparent;
  border: none;
  padding: 1rem 0;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
  border-bottom: 2px solid transparent;
}

.tab-btn:hover {
  color: #fff;
}

.tab-btn.active {
  color: #ff7e5f;
  border-bottom-color: #ff7e5f;
}

.product-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-label {
  font-size: 0.9rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
}

.form-input, .form-textarea {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 0.75rem;
  color: #fff;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.form-input:focus, .form-textarea:focus {
  outline: none;
  border-color: #ff7e5f;
  box-shadow: 0 0 0 2px rgba(255, 126, 95, 0.2);
}

.form-textarea {
  resize: vertical;
  min-height: 100px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

.cancel-btn, .submit-btn {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-btn {
  background: transparent;
  border: 1px solid rgba(255, 200, 150, 0.25);
  color: #fff;
}

.cancel-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.submit-btn {
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  border: none;
  color: #fff;
}

.submit-btn:hover {
  background: linear-gradient(45deg, #feb47b, #ff7e5f);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

@media (max-width: 768px) {
  .admin-dashboard {
    flex-direction: column;
  }
  
  .dashboard-sidebar {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid rgba(255, 200, 150, 0.25);
    padding: 1rem 0;
  }
  
  .sidebar-nav {
    padding: 1rem 0;
  }
  
  .nav-link {
    padding: 0.75rem 1.5rem;
  }
  
  .dashboard-content {
    padding: 1.5rem;
  }
  
  .content-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .product-filter, .order-filter, .user-filter {
    flex-direction: column;
  }
  
  .search-input {
    min-width: auto;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .action-btn {
    margin-bottom: 0.5rem;
  }
}
</style>