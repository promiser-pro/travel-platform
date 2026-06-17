<template>
  <div class="admin-home">
    <el-container>
      <el-aside width="200px" class="admin-sidebar">
        <div class="logo">
          <h1>旅游管理系统</h1>
        </div>
        <el-menu
          :default-active="activeMenu"
          class="el-menu-vertical-demo"
          @select="handleMenuSelect"
        >
          <el-submenu index="1">
            <template #title>
              <span>系统管理</span>
            </template>
            <el-menu-item index="/admin/system">
              <span>管理员管理</span>
            </el-menu-item>
            <el-menu-item index="/admin/role">
              <span>角色管理</span>
            </el-menu-item>
            <el-menu-item index="/admin/permission">
              <span>权限管理</span>
            </el-menu-item>
          </el-submenu>
          <el-submenu index="2">
            <template #title>
              <span>资源管理</span>
            </template>
            <el-menu-item index="/admin/scenic-spot">
              <span>景点管理</span>
            </el-menu-item>
            <el-menu-item index="/admin/route">
              <span>线路管理</span>
            </el-menu-item>
            <el-menu-item index="/admin/hotel">
              <span>酒店管理</span>
            </el-menu-item>
          </el-submenu>
          <el-submenu index="3">
            <template #title>
              <span>订单管理</span>
            </template>
            <el-menu-item index="/admin/order">
              <span>订单列表</span>
            </el-menu-item>
            <el-menu-item index="/admin/order/refund">
              <span>退款管理</span>
            </el-menu-item>
          </el-submenu>
          <el-submenu index="4">
            <template #title>
              <span>内容管理</span>
            </template>
            <el-menu-item index="/admin/comment">
              <span>评论管理</span>
            </el-menu-item>
            <el-menu-item index="/admin/news">
              <span>资讯管理</span>
            </el-menu-item>
            <el-menu-item index="/admin/ad">
              <span>广告管理</span>
            </el-menu-item>
          </el-submenu>
          <el-submenu index="5">
            <template #title>
              <span>数据分析</span>
            </template>
            <el-menu-item index="/admin/statistic/traffic">
              <span>流量分析</span>
            </el-menu-item>
            <el-menu-item index="/admin/statistic/sales">
              <span>销售分析</span>
            </el-menu-item>
            <el-menu-item index="/admin/statistic/user">
              <span>用户分析</span>
            </el-menu-item>
          </el-submenu>
        </el-menu>
      </el-aside>
      <el-container>
        <el-header class="admin-header">
          <div class="header-left">
            <el-button type="text" @click="collapseSidebar">
              <span v-if="isCollapse">→</span>
              <span v-else>←</span>
            </el-button>
            <span>管理后台</span>
          </div>
          <div class="header-right">
            <el-dropdown>
              <span class="user-info">
                <el-avatar size="small" :src="userAvatar"></el-avatar>
                <span>{{ username }}</span>
                <span class="el-icon--right">▼</span>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="goToProfile">个人中心</el-dropdown-item>
                  <el-dropdown-item @click="logout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>
        <el-main class="admin-main">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>

export default {
  data() {
    return {
      activeMenu: '/admin/scenic-spot',
      isCollapse: false,
      username: '管理员',
      userAvatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=admin%20user%20avatar%20portrait&image_size=square'
    }
  },
  mounted() {
    // 初始化当前菜单
    this.activeMenu = this.$route.path
  },
  methods: {
    handleMenuSelect(key) {
      this.$router.push(key)
    },
    collapseSidebar() {
      this.isCollapse = !this.isCollapse
    },
    goToProfile() {
      this.$router.push('/user/profile')
    },
    logout() {
      this.$confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$router.push('/login')
      }).catch(() => {
        // 取消退出
      })
    }
  }
}
</script>

<style scoped>
.admin-home {
  height: 100vh;
  overflow: hidden;
}

.admin-sidebar {
  background-color: #304156;
  color: #fff;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: bold;
  border-bottom: 1px solid #405467;
}

.el-menu-vertical-demo {
  border-right: none;
}

.el-menu {
  background-color: #304156;
  color: #fff;
}

.el-menu-item {
  color: #fff;
}

.el-menu-item:hover {
  background-color: #405467;
}

.el-menu-item.is-active {
  background-color: #1890ff;
}

.admin-header {
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.admin-main {
  padding: 20px;
  overflow-y: auto;
}
</style>
