<template>
  <div class="admin-system">
    <el-card shadow="never" class="card-container">
      <template #header>
        <div class="card-header">
          <h2>系统管理</h2>
        </div>
      </template>
      
      <el-tabs v-model="activeTab" class="system-tabs">
        <el-tab-pane label="管理员管理" name="admin">
          <div class="tab-content">
            <el-button type="primary" @click="addAdmin" style="margin-bottom: 20px">添加管理员</el-button>
            <el-table :data="admins" style="width: 100%" stripe>
              <el-table-column prop="id" label="ID" width="80" />
              <el-table-column prop="username" label="用户名" width="150" />
              <el-table-column prop="phone" label="电话" width="150" />
              <el-table-column prop="email" label="邮箱" width="200" />
              <el-table-column prop="role" label="角色" width="120" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
                    {{ scope.row.status === 1 ? '启用' : '禁用' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="createdAt" label="创建时间" width="180" />
              <el-table-column label="操作" width="200">
                <template #default="scope">
                  <el-button type="primary" size="small" @click="editAdmin(scope.row)">编辑</el-button>
                  <el-button type="danger" size="small" @click="deleteAdmin(scope.row.id)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="角色管理" name="role">
          <div class="tab-content">
            <el-button type="primary" @click="addRole" style="margin-bottom: 20px">添加角色</el-button>
            <el-table :data="roles" style="width: 100%" stripe>
              <el-table-column prop="id" label="ID" width="80" />
              <el-table-column prop="name" label="角色名称" width="150" />
              <el-table-column prop="code" label="角色代码" width="150" />
              <el-table-column prop="description" label="角色描述" width="300" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
                    {{ scope.row.status === 1 ? '启用' : '禁用' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200">
                <template #default="scope">
                  <el-button type="primary" size="small" @click="editRole(scope.row)">编辑</el-button>
                  <el-button type="warning" size="small" @click="assignPermission(scope.row)">分配权限</el-button>
                  <el-button type="danger" size="small" @click="deleteRole(scope.row.id)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="权限管理" name="permission">
          <div class="tab-content">
            <el-button type="primary" @click="addPermission" style="margin-bottom: 20px">添加权限</el-button>
            <el-table :data="permissions" style="width: 100%" stripe>
              <el-table-column prop="id" label="ID" width="80" />
              <el-table-column prop="name" label="权限名称" width="150" />
              <el-table-column prop="code" label="权限代码" width="150" />
              <el-table-column prop="type" label="权限类型" width="120" />
              <el-table-column prop="url" label="访问路径" width="200" />
              <el-table-column prop="parentId" label="父权限ID" width="120" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
                    {{ scope.row.status === 1 ? '启用' : '禁用' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200">
                <template #default="scope">
                  <el-button type="primary" size="small" @click="editPermission(scope.row)">编辑</el-button>
                  <el-button type="danger" size="small" @click="deletePermission(scope.row.id)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script>
export default {
  data() {
    return {
      activeTab: 'admin',
      admins: [
        {
          id: 1,
          username: 'admin',
          phone: '13800138000',
          email: 'admin@example.com',
          role: '超级管理员',
          status: 1,
          createdAt: '2024-01-01 00:00:00'
        }
      ],
      roles: [
        {
          id: 1,
          name: '超级管理员',
          code: 'super_admin',
          description: '拥有系统所有权限',
          status: 1
        },
        {
          id: 2,
          name: '管理员',
          code: 'admin',
          description: '拥有管理权限',
          status: 1
        },
        {
          id: 3,
          name: '普通用户',
          code: 'user',
          description: '拥有基本用户权限',
          status: 1
        }
      ],
      permissions: [
        {
          id: 1,
          name: '系统管理',
          code: 'system_manage',
          type: 'menu',
          url: '/system',
          parentId: 0,
          status: 1
        },
        {
          id: 2,
          name: '用户管理',
          code: 'user_manage',
          type: 'menu',
          url: '/system/user',
          parentId: 1,
          status: 1
        },
        {
          id: 3,
          name: '角色管理',
          code: 'role_manage',
          type: 'menu',
          url: '/system/role',
          parentId: 1,
          status: 1
        },
        {
          id: 4,
          name: '权限管理',
          code: 'permission_manage',
          type: 'menu',
          url: '/system/permission',
          parentId: 1,
          status: 1
        }
      ]
    }
  },
  methods: {
    addAdmin() {
      this.$message.info('添加管理员功能开发中')
    },
    editAdmin(admin) {
      this.$message.info('编辑管理员功能开发中')
    },
    deleteAdmin(id) {
      this.$confirm('确定要删除此管理员吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$message.success('删除成功')
      }).catch(() => {
        this.$message.info('取消删除')
      })
    },
    addRole() {
      this.$message.info('添加角色功能开发中')
    },
    editRole(role) {
      this.$message.info('编辑角色功能开发中')
    },
    assignPermission(role) {
      this.$message.info('分配权限功能开发中')
    },
    deleteRole(id) {
      this.$confirm('确定要删除此角色吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$message.success('删除成功')
      }).catch(() => {
        this.$message.info('取消删除')
      })
    },
    addPermission() {
      this.$message.info('添加权限功能开发中')
    },
    editPermission(permission) {
      this.$message.info('编辑权限功能开发中')
    },
    deletePermission(id) {
      this.$confirm('确定要删除此权限吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$message.success('删除成功')
      }).catch(() => {
        this.$message.info('取消删除')
      })
    }
  }
}
</script>

<style scoped>
.admin-system {
  padding: 20px;
}

.card-container {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.system-tabs {
  margin-top: 20px;
}

.tab-content {
  margin-top: 20px;
}
</style>
