<template>
  <div class="home-container">
    <el-container style="height: 100vh;">
      <el-aside width="200px" style="background-color: #303133;">
        <el-menu
          :default-active="activeMenu"
          class="el-menu-vertical-demo"
          background-color="#303133"
          text-color="#fff"
          active-text-color="#409EFF"
          router
        >
          <el-menu-item index="/dashboard">
            <el-icon><i class="el-icon-s-home"></i></el-icon>
            <span>仪表盘</span>
          </el-menu-item>
          <el-menu-item index="/scenic-spot">
            <el-icon><i class="el-icon-place"></i></el-icon>
            <span>景点管理</span>
          </el-menu-item>
          <el-menu-item index="/order">
            <el-icon><i class="el-icon-s-order"></i></el-icon>
            <span>订单管理</span>
          </el-menu-item>
          <el-menu-item index="/comment">
            <el-icon><i class="el-icon-chat-line-round"></i></el-icon>
            <span>评论管理</span>
          </el-menu-item>
          <el-menu-item index="/user">
            <el-icon><i class="el-icon-user"></i></el-icon>
            <span>用户管理</span>
          </el-menu-item>
          <el-menu-item index="/settings">
            <el-icon><i class="el-icon-setting"></i></el-icon>
            <span>系统设置</span>
          </el-menu-item>
          <el-menu-item index="/api-config">
            <el-icon><i class="el-icon-link"></i></el-icon>
            <span>API配置管理</span>
          </el-menu-item>
          <el-menu-item index="/state-sync">
            <el-icon><i class="el-icon-refresh"></i></el-icon>
            <span>状态同步管理</span>
          </el-menu-item>
          <el-menu-item @click="logout">
            <el-icon><i class="el-icon-switch-button"></i></el-icon>
            <span>退出登录</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-container>
        <el-header style="background-color: #fff; border-bottom: 1px solid #e6e6e6; display: flex; justify-content: space-between; align-items: center; padding: 0 20px;">
          <h1 style="font-size: 20px; color: #303133; margin: 0;">旅游管理后台</h1>
          <div>
            <span style="margin-right: 20px;">欢迎，管理员</span>
          </div>
        </el-header>
        <el-main>
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeMenu = computed(() => {
  return router.currentRoute.value.path
})

const logout = () => {
  localStorage.removeItem('token')
  router.push('/login')
}
</script>

<style scoped>
.home-container {
  width: 100%;
  height: 100vh;
}

.el-header {
  height: 60px;
}

.el-main {
  padding: 20px;
}

.el-menu-vertical-demo:not(.el-menu--collapse) {
  width: 200px;
  min-height: 400px;
}
</style>