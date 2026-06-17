<template>
  <div class="user-profile">
    <!-- 个人中心 -->
    <div class="container">
      <div class="page-header">
        <h1>个人中心</h1>
        <p>管理您的个人信息和旅行相关设置</p>
      </div>
      
      <div class="profile-container">
        <!-- 左侧导航栏 -->
        <div class="profile-left">
          <div class="nav-card">
            <!-- 用户摘要 -->
            <div class="user-summary">
              <img 
                :src="userStore.user?.avatar || defaultAvatar" 
                :alt="userStore.user?.username || '用户头像'" 
                class="summary-avatar"
              >
              <div class="summary-info">
                <h3 class="summary-username">{{ userStore.user?.username || '未登录' }}</h3>
                <p class="summary-email">{{ userStore.user?.email || '未绑定邮箱' }}</p>
              </div>
            </div>
            
            <!-- 导航菜单 -->
            <nav class="profile-nav">
              <button 
                class="nav-item" 
                :class="{ active: activeModule.value === 'profile' }" 
                @click="activeModule.value = 'profile'"
              >
                <span class="nav-icon">👤</span>
                <span class="nav-text">个人资料</span>
              </button>
              <button 
                class="nav-item" 
                :class="{ active: activeModule.value === 'security' }" 
                @click="activeModule.value = 'security'"
              >
                <span class="nav-icon">🔒</span>
                <span class="nav-text">账户安全</span>
              </button>
              <button 
                class="nav-item" 
                :class="{ active: activeModule.value === 'orders' }" 
                @click="activeModule.value = 'orders'"
              >
                <span class="nav-icon">📋</span>
                <span class="nav-text">我的订单</span>
              </button>
              <button 
                class="nav-item" 
                :class="{ active: activeModule.value === 'favorites' }" 
                @click="activeModule.value = 'favorites'"
              >
                <span class="nav-icon">❤️</span>
                <span class="nav-text">收藏夹</span>
              </button>
              <button 
                class="nav-item" 
                :class="{ active: activeModule.value === 'reviews' }" 
                @click="activeModule.value = 'reviews'"
              >
                <span class="nav-icon">⭐</span>
                <span class="nav-text">我的评价</span>
              </button>
              <button 
                class="nav-item" 
                :class="{ active: activeModule.value === 'preferences' }" 
                @click="activeModule.value = 'preferences'"
              >
                <span class="nav-icon">⚙️</span>
                <span class="nav-text">偏好设置</span>
              </button>
              <button 
                class="nav-item" 
                :class="{ active: activeModule.value === 'coupons' }" 
                @click="activeModule.value = 'coupons'"
              >
                <span class="nav-icon">🎫</span>
                <span class="nav-text">优惠券/积分</span>
              </button>
              <button 
                class="nav-item" 
                :class="{ active: activeModule.value === 'support' }" 
                @click="activeModule.value = 'support'"
              >
                <span class="nav-icon">💬</span>
                <span class="nav-text">客服帮助</span>
              </button>
              
              <!-- 退出登录按钮 -->
              <button 
                class="nav-item logout-btn" 
                @click="logout"
              >
                <span class="nav-icon">🚪</span>
                <span class="nav-text">退出登录</span>
              </button>
            </nav>
          </div>
        </div>
        
        <!-- 右侧内容区 -->
        <div class="profile-right">
          <!-- 个人资料 -->
          <div v-if="activeModule.value === 'profile'" class="content-section">
            <div class="content-card">
              <h2 class="page-title">个人资料</h2>
              <div class="profile-form">
                <!-- 头像区域 -->
                <div class="profile-avatar-section">
                  <div class="profile-avatar-container">
                    <img 
                      :src="userStore.user?.avatar || defaultAvatar" 
                      :alt="userStore.user?.username || '用户头像'" 
                      class="profile-avatar"
                    >
                    <div class="profile-avatar-overlay" @click="triggerFileInput">
                      <i>📷</i>
                      <span>更换头像</span>
                    </div>
                  </div>
                  <p class="avatar-info">支持JPG/PNG，≤5MB</p>
                  <input 
                    type="file" 
                    ref="fileInput" 
                    class="file-input" 
                    accept="image/jpeg, image/png" 
                    @change="handleAvatarUpload"
                  >
                  <button class="btn-avatar" @click="triggerFileInput">更换头像</button>
                </div>
                <!-- 表单区域 -->
                <div class="profile-form-section">
                  <div class="form-group">
                    <label class="form-label">用户名</label>
                    <input 
                      type="text" 
                      v-model="profileForm.username" 
                      class="form-input" 
                      placeholder="输入用户名"
                      @input="debounceCheckUsername"
                    >
                    <div v-if="profileErrors.username" class="error-message">{{ profileErrors.username }}</div>
                    <div v-else-if="usernameCheckStatus === 'available'" class="form-success">用户名可用</div>
                    <div v-else-if="usernameCheckStatus === 'taken'" class="error-message">用户名已被占用</div>
                    <div v-else-if="usernameCheckStatus === 'checking'" class="form-message">检查中...</div>
                  </div>
                  <div class="form-row">
                    <div class="form-group">
                      <label class="form-label">性别</label>
                      <select v-model="profileForm.gender" class="form-select">
                        <option value="">请选择</option>
                        <option value="male">男</option>
                        <option value="female">女</option>
                        <option value="other">保密</option>
                      </select>
                    </div>
                    <div class="form-group">
                      <label class="form-label">生日</label>
                      <input 
                        type="date" 
                        v-model="profileForm.birthday" 
                        class="form-input"
                      >
                    </div>
                  </div>
                  <div class="form-group">
                    <label class="form-label">地区</label>
                    <input 
                      type="text" 
                      v-model="profileForm.region" 
                      class="form-input" 
                      placeholder="输入地区"
                    >
                  </div>
                  <div class="form-group">
                    <label class="form-label">个人简介</label>
                    <textarea 
                      v-model="profileForm.bio" 
                      class="form-textarea" 
                      placeholder="输入个人简介（最多100字）"
                      maxlength="100"
                    ></textarea>
                  </div>
                  <button 
                    class="btn btn-primary btn-block" 
                    :disabled="isUpdatingProfile"
                    @click="updateProfile"
                  >
                    {{ isUpdatingProfile ? '保存中...' : '保存修改' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 账户安全 -->
          <div v-if="activeModule.value === 'security'" class="content-section">
            <div class="content-card">
              <h2 class="page-title">账户安全</h2>
              <!-- 修改密码 -->
              <div class="form-card">
                <h3 class="preferences-section-title">修改密码</h3>
                <div class="form-group">
                  <label class="form-label">旧密码</label>
                  <div class="input-wrapper">
                    <span class="input-icon">🔒</span>
                    <input 
                      type="password" 
                      v-model="passwordForm.oldPassword" 
                      class="form-input" 
                      placeholder="输入当前密码"
                    >
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">新密码</label>
                  <div class="input-wrapper">
                    <span class="input-icon">🔒</span>
                    <input 
                      type="password" 
                      v-model="passwordForm.newPassword" 
                      class="form-input" 
                      placeholder="新密码（至少8位，含字母和数字）"
                      @input="checkPasswordStrength"
                    >
                  </div>
                  <div class="password-strength">
                    <div class="strength-bar">
                      <div 
                        class="strength-segment" 
                        :class="{ weak: passwordStrength >= 1, medium: passwordStrength >= 2, strong: passwordStrength >= 3 }"
                      ></div>
                      <div 
                        class="strength-segment" 
                        :class="{ medium: passwordStrength >= 2, strong: passwordStrength >= 3 }"
                      ></div>
                      <div 
                        class="strength-segment" 
                        :class="{ strong: passwordStrength >= 3 }"
                      ></div>
                    </div>
                    <div class="strength-text">
                      {{ passwordStrengthText }}
                    </div>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">确认新密码</label>
                  <div class="input-wrapper">
                    <span class="input-icon">🔒</span>
                    <input 
                      type="password" 
                      v-model="passwordForm.confirmPassword" 
                      class="form-input" 
                      placeholder="再次输入新密码"
                    >
                  </div>
                  <div v-if="passwordErrors.confirmPassword" class="error-message">{{ passwordErrors.confirmPassword }}</div>
                </div>
                <button 
                  class="btn btn-primary btn-block" 
                  :disabled="isUpdatingPassword"
                  @click="updatePassword"
                >
                  {{ isUpdatingPassword ? '更新中...' : '更新密码' }}
                </button>
              </div>
              <!-- 登录设备管理 -->
              <div class="form-card" style="margin-top: 24px;">
                <h3 class="preferences-section-title">登录设备管理</h3>
                <div class="preferences-list">
                  <div 
                    v-for="device in devices" 
                    :key="device.id"
                    class="preference-item-row"
                  >
                    <div>
                      <div style="font-weight: 500; color: #ffffff;">{{ device.name }}</div>
                      <div style="font-size: 12px; color: #d4a373;">{{ device.ip }} · {{ device.location }} · {{ device.lastLogin }}</div>
                      <div v-if="device.isCurrent" style="font-size: 12px; color: #10b981; margin-top: 4px;">当前设备</div>
                    </div>
                    <button 
                      v-if="!device.isCurrent"
                      class="btn btn-secondary"
                      style="padding: 6px 12px; font-size: 12px;"
                      @click="removeDevice(device.id)"
                    >
                      踢出
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 我的订单 -->
          <div v-if="activeModule.value === 'orders'" class="content-section">
            <div class="content-card">
              <h2 class="page-title">我的订单</h2>
              <div class="order-tabs">
                <button 
                  class="order-tab" 
                  :class="{ active: activeOrderTab === 'all' }"
                  @click="activeOrderTab = 'all'"
                >
                  全部
                </button>
                <button 
                  class="order-tab" 
                  :class="{ active: activeOrderTab === 'pending' }"
                  @click="activeOrderTab = 'pending'"
                >
                  待支付
                </button>
                <button 
                  class="order-tab" 
                  :class="{ active: activeOrderTab === 'ongoing' }"
                  @click="activeOrderTab = 'ongoing'"
                >
                  出行中
                </button>
                <button 
                  class="order-tab" 
                  :class="{ active: activeOrderTab === 'completed' }"
                  @click="activeOrderTab = 'completed'"
                >
                  已完成
                </button>
                <button 
                  class="order-tab" 
                  :class="{ active: activeOrderTab === 'refund' }"
                  @click="activeOrderTab = 'refund'"
                >
                  退款/售后
                </button>
              </div>
              <div class="order-list">
                <!-- 加载状态 -->
                <div v-if="orderStore.loading" class="loading-state">
                  <div v-for="i in 3" :key="i" class="order-skeleton"></div>
                </div>
                
                <!-- 订单卡片 -->
                <div 
                  v-else
                  v-for="order in filteredOrders" 
                  :key="order.orderId"
                  class="order-card"
                >
                  <div class="order-content">
                    <img :src="order.image" :alt="order.productName" class="order-image">
                    <div class="order-info">
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <h3 class="order-title">{{ order.productName }}</h3>
                        <span class="order-number">订单号：{{ order.orderId }}</span>
                      </div>
                      <div class="order-details">
                        <div style="margin-bottom: 4px;">📅 出行日期：{{ order.dateStart }} ~ {{ order.dateEnd }}</div>
                        <div>👥 人数：{{ order.adults }}成人 · {{ order.children }}儿童</div>
                      </div>
                      <div class="order-price">¥{{ order.totalPrice.toLocaleString() }}</div>
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 12px;">
                        <div 
                          class="order-status" 
                          :class="statusClassMap[order.status]"
                        >
                          {{ statusTextMap[order.status] }}
                        </div>
                        <div class="order-actions">
                          <button class="order-btn order-btn-secondary" @click="viewOrderDetail(order.orderId)">查看详情</button>
                          <button 
                            v-if="order.canCancel"
                            class="order-btn order-btn-secondary"
                            @click="cancelOrder(order.orderId)"
                          >
                            取消订单
                          </button>
                          <button 
                            v-if="order.canPay"
                            class="order-btn order-btn-primary"
                            @click="goToPay(order.orderId)"
                          >
                            去支付
                          </button>
                          <button 
                            v-if="order.status === 'ongoing'"
                            class="order-btn order-btn-secondary"
                          >
                            申请售后
                          </button>
                          <button 
                            v-if="order.canReview"
                            class="order-btn order-btn-primary"
                            @click="writeReview(order.orderId)"
                          >
                            写评价
                          </button>
                          <button 
                            v-if="order.status === 'refund'"
                            class="order-btn order-btn-secondary"
                            @click="contactSupport()"
                          >
                            联系客服
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <!-- 空状态卡片 -->
                <div v-if="!orderStore.loading && filteredOrders.length === 0" class="empty-state">
                  <div class="empty-state-card">
                    <div class="empty-state-image">
                      <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=colorful%20hot%20air%20balloon%20flying%20in%20warm%20orange%20sky&image_size=square" alt="暂无订单" class="empty-illustration">
                    </div>
                    <h3 class="empty-state-title">{{ emptyStateConfig.title }}</h3>
                    <p class="empty-state-subtitle">{{ emptyStateConfig.subtitle }}</p>
                    <button class="btn btn-primary" @click="handleEmptyStateAction">{{ emptyStateConfig.buttonText }}</button>
                  </div>
                </div>
              </div>
              <!-- 分页器 -->
              <div v-if="!orderStore.loading && filteredOrders.length > 0" class="pagination">
                <button class="pagination-btn" :disabled="orderStore.page === 1" @click="orderStore.setPage(orderStore.page - 1)">上一页</button>
                <span class="pagination-info">第 {{ orderStore.page }} 页，共 {{ Math.ceil(orderStore.total / orderStore.pageSize) }} 页</span>
                <button class="pagination-btn" :disabled="orderStore.page * orderStore.pageSize >= orderStore.total" @click="orderStore.setPage(orderStore.page + 1)">下一页</button>
              </div>
            </div>
          </div>
          
          <!-- 收藏夹 -->
          <div v-if="activeModule.value === 'favorites'" class="content-section">
            <div class="content-card">
              <h2 class="page-title">收藏夹</h2>
              <div class="favorites-grid">
                <div 
                  v-for="favorite in favorites" 
                  :key="favorite.id"
                  class="favorite-card"
                >
                  <img :src="favorite.image" :alt="favorite.title" class="favorite-image">
                  <div class="favorite-content">
                    <h3 class="favorite-title">{{ favorite.title }}</h3>
                    <div class="favorite-tags">
                      <span 
                        v-for="(tag, index) in favorite.tags" 
                        :key="index"
                        class="favorite-tag"
                      >
                        {{ tag }}
                      </span>
                    </div>
                    <div class="favorite-footer">
                      <div class="favorite-rating">⭐ {{ favorite.rating }}</div>
                      <div class="favorite-price">¥{{ favorite.price }}</div>
                    </div>
                  </div>
                  <div 
                    class="favorite-heart" 
                    @click="toggleFavorite(favorite.id)"
                  >
                    ❤️
                  </div>
                </div>
                <div v-if="favorites.length === 0" style="grid-column: 1 / -1; text-align: center; padding: 40px 0; color: #d4a373;">
                  暂无收藏，去首页探索吧
                </div>
              </div>
            </div>
          </div>
          
          <!-- 我的评价 -->
          <div v-if="activeModule.value === 'reviews'" class="content-section">
            <div class="content-card">
              <h2 class="page-title">我的评价</h2>
              <div class="reviews-list">
                <div 
                  v-for="review in reviews" 
                  :key="review.id"
                  class="review-card"
                >
                  <div class="review-header">
                    <img :src="review.image" :alt="review.title" class="review-image">
                    <div class="review-info">
                      <h3 class="review-title">{{ review.title }}</h3>
                      <div class="review-rating">
                        <span v-for="i in 5" :key="i">
                          {{ i <= review.rating ? '⭐' : '☆' }}
                        </span>
                      </div>
                      <div class="review-date">{{ review.date }}</div>
                    </div>
                  </div>
                  <div class="review-content">{{ review.content }}</div>
                </div>
                <div v-if="reviews.length === 0" style="text-align: center; padding: 40px 0; color: #d4a373;">
                  暂无评价
                </div>
              </div>
            </div>
          </div>
          
          <!-- 偏好设置 -->
          <div v-if="activeModule.value === 'preferences'" class="content-section">
            <div class="content-card">
              <h2 class="page-title">偏好设置</h2>
              <!-- 目的地偏好 -->
              <div class="preferences-section">
                <h3 class="preferences-section-title">目的地偏好</h3>
                <div class="preferences-grid">
                  <div 
                    v-for="preference in travelPreferences" 
                    :key="preference.value"
                    class="preference-item"
                    :class="{ selected: preferencesForm.travelPreferences.includes(preference.value) }"
                    @click="toggleTravelPreference(preference.value)"
                  >
                    {{ preference.label }}
                  </div>
                </div>
              </div>
              <!-- 消息通知 -->
              <div class="preferences-section">
                <h3 class="preferences-section-title">消息通知</h3>
                <div class="preferences-list">
                  <div 
                    v-for="option in notificationOptions" 
                    :key="option.key"
                    class="preference-item-row"
                  >
                    <span class="preference-label">{{ option.label }}</span>
                    <label class="switch">
                      <input 
                        type="checkbox" 
                        v-model="preferencesForm.notifications[option.key]"
                      >
                      <span class="slider"></span>
                    </label>
                  </div>
                </div>
              </div>
              <!-- 隐私设置 -->
              <div class="preferences-section">
                <h3 class="preferences-section-title">隐私设置</h3>
                <div class="preferences-list">
                  <div 
                    v-for="option in privacyOptions" 
                    :key="option.key"
                    class="preference-item-row"
                  >
                    <span class="preference-label">{{ option.label }}</span>
                    <label class="switch">
                      <input 
                        type="checkbox" 
                        v-model="preferencesForm.privacy[option.key]"
                      >
                      <span class="slider"></span>
                    </label>
                  </div>
                </div>
              </div>
              <button class="btn btn-primary btn-block" @click="savePreferences">保存设置</button>
            </div>
          </div>
          
          <!-- 优惠券/积分 -->
          <div v-if="activeModule.value === 'coupons'" class="content-section">
            <div class="content-card">
              <h2 class="page-title">优惠券/积分</h2>
              <div class="coupons-list">
                <div 
                  v-for="coupon in coupons" 
                  :key="coupon.id"
                  class="coupon-card"
                >
                  <div class="coupon-content">
                    <div class="coupon-info">
                      <h3 class="coupon-title">{{ coupon.title }}</h3>
                      <p class="coupon-expiry">有效期至：{{ coupon.expiry }}</p>
                    </div>
                    <div class="coupon-value">¥{{ coupon.value }}</div>
                  </div>
                </div>
                <div v-if="coupons.length === 0" style="text-align: center; padding: 40px 0; color: #d4a373;">
                  暂无优惠券
                </div>
              </div>
              <div style="margin-top: 32px; padding: 24px; background: rgba(255, 200, 150, 0.05); border-radius: 16px;">
                <h3 class="preferences-section-title">积分余额</h3>
                <div style="font-size: 32px; font-weight: 600; color: #fbbf24; margin: 16px 0;">1,280</div>
                <p style="color: #d4a373; font-size: 14px;">积分可用于抵扣订单金额，100积分=1元</p>
              </div>
            </div>
          </div>
          
          <!-- 客服帮助 -->
          <div v-if="activeModule.value === 'support'" class="content-section">
            <div class="content-card">
              <h2 class="page-title">客服帮助</h2>
              <div class="faqs-list">
                <div 
                  v-for="faq in faqs" 
                  :key="faq.id"
                  class="faq-item"
                  :class="{ active: activeFaq === faq.id }"
                  @click="activeFaq = activeFaq === faq.id ? null : faq.id"
                >
                  <div class="faq-question">
                    <span class="faq-question-text">{{ faq.question }}</span>
                    <span class="faq-icon">▼</span>
                  </div>
                  <div class="faq-answer">{{ faq.answer }}</div>
                </div>
              </div>
              <div class="contact-section">
                <h3 class="contact-title">联系客服</h3>
                <p class="contact-info">客服电话：400-123-4567</p>
                <p class="contact-info">工作时间：9:00-18:00</p>
                <button class="btn btn-primary" style="margin-top: 16px;">立即咨询</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 移动端底部导航 -->
    <div class="mobile-nav" v-if="isMobile">
      <div 
        class="mobile-nav-item" 
        :class="{ active: activeModule.value === 'profile' }"
        @click="activeModule.value = 'profile'"
      >
        <span class="mobile-nav-icon">👤</span>
        <span>资料</span>
      </div>
      <div 
        class="mobile-nav-item" 
        :class="{ active: activeModule.value === 'orders' }"
        @click="activeModule.value = 'orders'"
      >
        <span class="mobile-nav-icon">📋</span>
        <span>订单</span>
      </div>
      <div 
        class="mobile-nav-item" 
        :class="{ active: activeModule.value === 'favorites' }"
        @click="activeModule.value = 'favorites'"
      >
        <span class="mobile-nav-icon">❤️</span>
        <span>收藏</span>
      </div>
      <div 
        class="mobile-nav-item" 
        :class="{ active: activeModule.value === 'security' }"
        @click="activeModule.value = 'security'"
      >
        <span class="mobile-nav-icon">🔒</span>
        <span>安全</span>
      </div>
      <div 
        class="mobile-nav-item" 
        :class="{ active: activeModule.value === 'support' }"
        @click="activeModule.value = 'support'"
      >
        <span class="mobile-nav-icon">💬</span>
        <span>我的</span>
      </div>
    </div>
    
    <!-- 消息提示 -->
    <div v-if="message" :class="['message', message.type]" @click="message = null">
      {{ message.text }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useOrderStore } from '../stores/order'
import { useUserStore } from '../stores/user'
import { getStatusText, getStatusClass } from '../utils/orderStatusUtils'

const router = useRouter()
const orderStore = useOrderStore()
const userStore = useUserStore()

// 响应式数据
const defaultAvatar = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20placeholder&image_size=square'
const activeModule = ref('profile')
const fileInput = ref(null)
const isUploading = ref(false)
const message = ref(null)
const isMobile = ref(window.innerWidth < 768)
const activeFaq = ref(null)

// 个人资料表单
const profileForm = ref({
  username: '',
  gender: '',
  birthday: '',
  region: '',
  bio: ''
})
const profileErrors = ref({})
const isUpdatingProfile = ref(false)
const usernameCheckStatus = ref('') // 'checking', 'available', 'taken'
const debounceTimer = ref(null)

// 订单相关
const activeOrderTab = ref('all')
// 空状态配置
const emptyStateConfig = ref({
  title: '暂无订单',
  subtitle: '你还没有任何旅行订单，现在就去探索吧',
  buttonText: '探索目的地'
})

// 收藏夹相关
const favorites = ref([])

// 模拟景点数据，用于显示收藏的景点详情
const mockAttractions = {
  'a101': {
    id: 'a101',
    name: '八达岭长城',
    images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20of%20China%20Badaling%20section%2C%20majestic%20landscape%2C%20warm%20lighting&image_size=landscape_16_9'],
    rating: 4.95,
    reviewCount: 0,
    priceStart: 299,
    tags: ['世界遗产', '雄伟'],
    description: '不到长城非好汉，八达岭长城是明长城中保存最好的一段，也是最具代表性的一段。'
  },
  'a102': {
    id: 'a102',
    name: '西湖',
    images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West%20Lake%20Hangzhou%2C%20scenic%20view%20with%20pagoda%2C%20warm%20sunset&image_size=landscape_16_9'],
    rating: 4.85,
    reviewCount: 0,
    priceStart: 150,
    tags: ['自然景观', '文化遗产'],
    description: '西湖是中国古典园林代表作，有"人间天堂"的美誉。'
  },
  'a103': {
    id: 'a103',
    name: '故宫',
    images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing%2C%20ancient%20palace%20complex%2C%20warm%20lighting&image_size=landscape_16_9'],
    rating: 4.9,
    reviewCount: 0,
    priceStart: 399,
    tags: ['世界遗产', '历史建筑'],
    description: '故宫是中国明清两代的皇家宫殿，世界上现存规模最大、保存最为完整的木质结构古建筑之一。'
  },
  'a104': {
    id: 'a104',
    name: '九寨沟',
    images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Jiuzhaigou%20Valley%2C%20colorful%20lakes%2C%20waterfalls%2C%20warm%20autumn%20colors&image_size=landscape_16_9'],
    rating: 4.95,
    reviewCount: 0,
    priceStart: 599,
    tags: ['自然景观', '国家公园'],
    description: '九寨沟以翠海、叠瀑、彩林、雪峰、藏情、蓝冰"六绝"著称于世。'
  },
  'a105': {
    id: 'a105',
    name: '黄山',
    images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=detailed%20line%20drawing%20of%20Huangshan%20Mountain%20with%20pine%20tree%2C%20clouds%20and%20peaks%2C%20traditional%20Chinese%20ink%20style%2C%20white%20background%2C%20highly%20detailed%20line%20art&image_size=landscape_16_9'],
    rating: 4.8,
    reviewCount: 0,
    priceStart: 499,
    tags: ['山地', '自然景观'],
    description: '黄山以奇松、怪石、云海、温泉"四绝"闻名于世。'
  },
  'a106': {
    id: 'a106',
    name: '三亚湾',
    images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Sanya%20Bay%20beach%2C%20tropical%20paradise%2C%20warm%20sunshine%2C%20clear%20blue%20water&image_size=landscape_16_9'],
    rating: 4.7,
    reviewCount: 0,
    priceStart: 699,
    tags: ['海岛', '海滩'],
    description: '三亚湾是三亚市区的主要海湾之一，全长约22公里，椰梦长廊是其著名景观。'
  }
}

// 加载收藏数据
const loadFavorites = () => {
  try {
    const favoriteIds = new Set(JSON.parse(localStorage.getItem('favorites') || '[]'))
    const favoriteList = []
    favoriteIds.forEach(id => {
      const attraction = mockAttractions[id]
      if (attraction) {
        favoriteList.push({
          id: attraction.id,
          title: attraction.name,
          image: attraction.images[0],
          tags: attraction.tags,
          rating: attraction.rating.toFixed(1),
          price: attraction.priceStart.toString()
        })
      }
    })
    favorites.value = favoriteList
  } catch (error) {
    console.error('加载收藏数据失败:', error)
    favorites.value = []
  }
}

// 评价相关
const reviews = ref([
  {
    id: 1,
    title: '泰国普吉岛5日游',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Thailand%20Phuket%20beach%20tourism&image_size=landscape_16_9',
    rating: 5,
    content: '非常愉快的旅行，酒店环境优美，沙滩干净，导游服务周到。',
    date: '2026-03-20'
  }
])

// 偏好设置相关
const travelPreferences = [
  { label: '海岛', value: 'beach' },
  { label: '山地', value: 'mountain' },
  { label: '城市', value: 'city' },
  { label: '古镇', value: 'ancient' },
  { label: '极光', value: 'aurora' },
  { label: '沙漠', value: 'desert' }
]

const notificationOptions = [
  { key: 'order', label: '订单通知' },
  { key: 'promotion', label: '促销邮件' },
  { key: 'travelNote', label: '游记推荐' },
  { key: 'system', label: '系统公告' }
]

const privacyOptions = [
  { key: 'publicProfile', label: '公开个人主页' },
  { key: 'publicFavorites', label: '允许他人查看我的收藏' },
  { key: 'searchableByEmail', label: '允许通过邮箱搜索到我' }
]

const preferencesForm = ref({
  travelPreferences: [],
  notifications: {
    order: true,
    promotion: false,
    travelNote: true,
    system: true
  },
  privacy: {
    publicProfile: false,
    publicFavorites: false,
    searchableByEmail: true
  }
})

// 优惠券相关
const coupons = ref([
  {
    id: 1,
    title: '新用户专享',
    value: '100',
    expiry: '2026-12-31'
  },
  {
    id: 2,
    title: '满减优惠',
    value: '200',
    expiry: '2026-06-30'
  }
])

// 客服帮助相关
const faqs = [
  {
    id: 1,
    question: '如何修改密码？',
    answer: '在个人中心的账户安全页面，点击修改密码，输入旧密码和新密码即可。'
  },
  {
    id: 2,
    question: '如何取消订单？',
    answer: '在我的订单页面，找到待支付的订单，点击取消订单按钮即可。'
  },
  {
    id: 3,
    question: '如何联系客服？',
    answer: '在客服帮助页面，点击立即咨询按钮，或拨打客服电话400-123-4567。'
  }
]

// 登录设备管理
const devices = ref([
  {
    id: 1,
    name: 'Chrome on Windows',
    ip: '192.168.1.100',
    location: '北京市',
    lastLogin: '2026-04-07 10:00',
    isCurrent: true
  },
  {
    id: 2,
    name: 'Safari on iPhone',
    ip: '192.168.1.101',
    location: '北京市',
    lastLogin: '2026-04-06 15:30',
    isCurrent: false
  }
])

// 修改密码相关
const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})
const passwordErrors = ref({})
const isUpdatingPassword = ref(false)
const passwordStrength = ref(0)

// 计算属性
const filteredOrders = computed(() => {
  return orderStore.orders
})

const passwordStrengthText = computed(() => {
  switch (passwordStrength.value) {
    case 0:
      return '请输入密码'
    case 1:
      return '弱'
    case 2:
      return '中'
    case 3:
      return '强'
    default:
      return ''
  }
})

// 方法
const showMessage = (text, type = 'success') => {
  message.value = { text, type }
  setTimeout(() => {
    message.value = null
  }, 3000)
}

const triggerFileInput = () => {
  fileInput.value.click()
}

const handleAvatarUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  // 验证文件类型和大小
  if (!file.type.match('image/jpeg') && !file.type.match('image/png')) {
    showMessage('只支持JPG和PNG格式的图片', 'error')
    return
  }
  
  if (file.size > 5 * 1024 * 1024) {
    showMessage('图片大小不能超过5MB', 'error')
    return
  }
  
  isUploading.value = true
  
  try {
    // 使用 userStore 上传头像
    const success = await userStore.uploadAvatar(file)
    if (success) {
      showMessage('头像上传成功', 'success')
    } else {
      showMessage('上传失败，请稍后重试', 'error')
    }
  } catch (error) {
    console.error('上传头像失败:', error)
    showMessage('上传失败，请稍后重试', 'error')
  } finally {
    isUploading.value = false
  }
}

const debounceCheckUsername = () => {
  clearTimeout(debounceTimer.value)
  debounceTimer.value = setTimeout(() => {
    checkUsername()
  }, 500)
}

const checkUsername = async () => {
  const newUsername = profileForm.value.username.trim()
  if (!newUsername) {
    usernameCheckStatus.value = ''
    return
  }
  
  // 验证用户名格式
  if (!/^[a-zA-Z0-9_]{4,20}$/.test(newUsername)) {
    profileErrors.value.username = '用户名长度4-20位，只能包含字母、数字和下划线'
    usernameCheckStatus.value = ''
    return
  }
  
  profileErrors.value.username = ''
  usernameCheckStatus.value = 'checking'
  
  try {
    // 模拟后端检查
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 模拟检查结果（实际项目中应该调用后端API）
    const isTaken = newUsername === '旅行者123'
    if (isTaken) {
      usernameCheckStatus.value = 'taken'
    } else {
      usernameCheckStatus.value = 'available'
    }
  } catch (error) {
    console.error('检查用户名失败:', error)
    usernameCheckStatus.value = ''
  }
}

const updateProfile = async () => {
  // 验证表单
  const errors = {}
  const username = profileForm.value.username.trim()
  
  if (!username) {
    errors.username = '请输入用户名'
  } else if (!/^[a-zA-Z0-9_]{4,20}$/.test(username)) {
    errors.username = '用户名长度4-20位，只能包含字母、数字和下划线'
  } else if (usernameCheckStatus.value !== 'available' && usernameCheckStatus.value !== '') {
    errors.username = '请检查用户名是否可用'
  }
  
  profileErrors.value = errors
  if (Object.keys(errors).length > 0) {
    return
  }
  
  isUpdatingProfile.value = true
  try {
    // 使用 userStore 更新用户名
    const success = await userStore.updateUsername(username)
    if (success) {
      showMessage('个人资料更新成功', 'success')
    } else {
      showMessage('更新失败，请稍后重试', 'error')
    }
  } catch (error) {
    console.error('更新个人资料失败:', error)
    showMessage('更新失败，请稍后重试', 'error')
  } finally {
    isUpdatingProfile.value = false
  }
}

const checkPasswordStrength = () => {
  const password = passwordForm.value.newPassword
  let strength = 0
  
  if (password.length >= 8) strength++
  if (/[A-Z]/.test(password)) strength++
  if (/[0-9]/.test(password)) strength++
  
  passwordStrength.value = strength
  
  // 验证确认密码
  if (passwordForm.value.confirmPassword && passwordForm.value.confirmPassword !== password) {
    passwordErrors.value.confirmPassword = '两次输入的密码不一致'
  } else {
    passwordErrors.value.confirmPassword = ''
  }
}

const updatePassword = async () => {
  // 验证表单
  const errors = {}
  
  if (!passwordForm.value.oldPassword) {
    errors.oldPassword = '请输入旧密码'
  }
  
  if (!passwordForm.value.newPassword) {
    errors.newPassword = '请输入新密码'
  } else if (passwordForm.value.newPassword.length < 8) {
    errors.newPassword = '新密码至少8位'
  } else if (!/[A-Z]/.test(passwordForm.value.newPassword) || !/[0-9]/.test(passwordForm.value.newPassword)) {
    errors.newPassword = '新密码必须包含字母和数字'
  }
  
  if (passwordForm.value.confirmPassword !== passwordForm.value.newPassword) {
    errors.confirmPassword = '两次输入的密码不一致'
  }
  
  passwordErrors.value = errors
  if (Object.keys(errors).length > 0) {
    return
  }
  
  isUpdatingPassword.value = true
  try {
    // 使用 userStore 更新密码
    const success = await userStore.updatePassword(passwordForm.value.oldPassword, passwordForm.value.newPassword)
    if (success) {
      // 显示成功消息
      showMessage('密码修改成功，请重新登录', 'success')
      
      // 3秒后跳转到登录页面
      setTimeout(() => {
        logout()
      }, 3000)
    } else {
      showMessage(userStore.error || '修改失败，请稍后重试', 'error')
    }
  } catch (error) {
    console.error('修改密码失败:', error)
    showMessage('修改失败，请稍后重试', 'error')
  } finally {
    isUpdatingPassword.value = false
  }
}

const toggleFavorite = (id) => {
  if (confirm('确定要取消收藏这个景点吗？')) {
    try {
      const favoriteIds = new Set(JSON.parse(localStorage.getItem('favorites') || '[]'))
      favoriteIds.delete(id)
      localStorage.setItem('favorites', JSON.stringify([...favoriteIds]))
      loadFavorites()
      showMessage('取消收藏成功', 'success')
    } catch (error) {
      console.error('取消收藏失败:', error)
      showMessage('取消收藏失败，请稍后重试', 'error')
    }
  }
}

const toggleTravelPreference = (value) => {
  const index = preferencesForm.value.travelPreferences.indexOf(value)
  if (index === -1) {
    preferencesForm.value.travelPreferences.push(value)
  } else {
    preferencesForm.value.travelPreferences.splice(index, 1)
  }
}

const savePreferences = async () => {
  try {
    // 模拟后端保存
    await new Promise(resolve => setTimeout(resolve, 500))
    showMessage('偏好设置保存成功', 'success')
  } catch (error) {
    console.error('保存偏好设置失败:', error)
    showMessage('保存失败，请稍后重试', 'error')
  }
}

const removeDevice = (id) => {
  if (confirm('确定要踢出该设备吗？')) {
    const index = devices.value.findIndex(device => device.id === id)
    if (index !== -1) {
      devices.value.splice(index, 1)
      showMessage('设备已踢出', 'success')
    }
  }
}

// 订单操作相关方法
const viewOrderDetail = (orderId) => {
  showMessage(`查看订单详情：${orderId}`, 'info')
}

const cancelOrder = async (orderId) => {
  if (confirm('确认取消订单？取消后订单将进入退款流程，预计3-5个工作日到账。')) {
    const success = await orderStore.cancelOrder(orderId)
    if (success) {
      showMessage('订单已取消', 'success')
    } else {
      showMessage('取消订单失败，请稍后重试', 'error')
    }
  }
}

const goToPay = async (orderId) => {
  const success = await orderStore.payOrder(orderId)
  if (success) {
    showMessage('支付成功', 'success')
  } else {
    showMessage('支付失败，请稍后重试', 'error')
  }
}

const writeReview = async (orderId) => {
  // 模拟评价数据
  const reviewData = {
    rating: 5,
    content: '非常满意的旅行体验！',
    images: []
  }
  const success = await orderStore.submitReview(orderId, reviewData)
  if (success) {
    showMessage('评价成功', 'success')
  } else {
    showMessage('提交评价失败，请稍后重试', 'error')
  }
}

const contactSupport = () => {
  showMessage('联系客服', 'info')
}

const handleEmptyStateAction = () => {
  switch (activeOrderTab.value) {
    case 'all':
      // 跳转到首页
      router.push('/')
      break
    case 'pending':
      // 跳转到收藏夹
      activeModule.value = 'favorites'
      break
    case 'ongoing':
      // 跳转到首页热门行程
      router.push('/destinations')
      break
    case 'completed':
      // 跳转到评价页面
      activeModule.value = 'reviews'
      break
    case 'refund':
      // 联系客服
      contactSupport()
      break
  }
}

// 监听订单标签切换，更新空状态配置和订单列表
watch(activeOrderTab, (newTab) => {
  // 更新空状态配置
  const emptyStateConfigs = {
    all: {
      title: '暂无订单',
      subtitle: '你还没有任何旅行订单，现在就去探索吧',
      buttonText: '探索目的地'
    },
    pending: {
      title: '没有待支付的订单',
      subtitle: '你已经有心仪的行程了吗？快去支付吧',
      buttonText: '查看我的收藏'
    },
    ongoing: {
      title: '暂无出行中的行程',
      subtitle: '预订行程后，这里会展示你的旅途安排',
      buttonText: '浏览热门行程'
    },
    completed: {
      title: '还没有完成的旅行',
      subtitle: '完成订单后，可以在这里评价和晒图哦',
      buttonText: '去看看精彩评价'
    },
    refund: {
      title: '没有售后订单',
      subtitle: '如有问题，请联系客服',
      buttonText: '联系客服'
    }
  }
  emptyStateConfig.value = emptyStateConfigs[newTab]
  
  // 更新订单状态并获取订单列表
  orderStore.setStatus(newTab)
})

const saveUserToLocalStorage = () => {
  try {
    localStorage.setItem('user', JSON.stringify(user.value))
  } catch (error) {
    console.error('保存用户信息失败:', error)
  }
}

const logout = () => {
  userStore.logout()
  router.push('/login')
}

const loadUserProfile = () => {
  try {
    // 从 userStore 加载用户信息
    if (userStore.token && !userStore.user) {
      userStore.fetchUserProfile()
    }
    
    // 初始化表单数据
    if (userStore.user) {
      profileForm.value = {
        username: userStore.user.username || '',
        gender: userStore.user.gender || '',
        birthday: userStore.user.birthday || '',
        region: userStore.user.region || '',
        bio: userStore.user.bio || ''
      }
    }
  } catch (error) {
    console.error('加载用户信息失败:', error)
  }
}

// 监听窗口大小变化
const handleResize = () => {
  isMobile.value = window.innerWidth < 768
}

// 生命周期
onMounted(() => {
  // 初始化 userStore
  userStore.initialize()
  
  loadUserProfile()
  loadFavorites()
  // 初始化订单数据
  orderStore.fetchOrders()
  // 设置 storage 监听器
  orderStore.setupStorageListener()
  window.addEventListener('resize', handleResize)
})
</script>

<style scoped>
/* 页面容器 */
.user-profile {
  min-height: 100vh;
  background: #1a120b;
  padding: 60px 0;
  position: relative;
  overflow: hidden;
}

.user-profile::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.1) 0%, rgba(249, 115, 22, 0.05) 50%, transparent 100%);
  z-index: 0;
}

/* 页面头部 */
.page-header {
  text-align: center;
  margin-bottom: 60px;
  position: relative;
  z-index: 1;
}

.page-header h1 {
  font-size: 36px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 16px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-header p {
  font-size: 16px;
  color: #d4a373;
  max-width: 600px;
  margin: 0 auto;
}

/* 个人中心容器 */
.profile-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  gap: 40px;
  align-items: flex-start;
  position: relative;
  z-index: 1;
  padding: 0 24px;
}

/* 左侧导航栏 */
.profile-left {
  width: 280px;
  min-width: 280px;
}

/* 导航卡片 */
.nav-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 16px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  animation: slideInLeft 0.8s ease-out;
  position: relative;
  z-index: 1;
}

/* 用户摘要 */
.user-summary {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16px;
}

.summary-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 2px solid rgba(245, 158, 11, 0.5);
  object-fit: cover;
  margin-right: 12px;
}

.summary-info {
  flex: 1;
}

.summary-username {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 4px;
}

.summary-email {
  font-size: 12px;
  color: #d4a373;
}

/* 导航菜单 */
.profile-nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 12px;
  color: #d4a373;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  left: 0;
}

.nav-item:hover {
  background: rgba(255, 200, 150, 0.2);
  color: #fed7aa;
  left: 4px;
}

.nav-item.active {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  left: 4px;
  box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
}

.nav-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: linear-gradient(180deg, #f59e0b, #f97316);
  border-radius: 3px 0 0 3px;
}

.nav-icon {
  margin-right: 12px;
  font-size: 16px;
  width: 20px;
  text-align: center;
}

.nav-text {
  flex: 1;
  text-align: left;
}

/* 退出登录按钮 */
.logout-btn {
  background: rgba(255, 200, 150, 0.15);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 40px;
  padding: 12px 24px;
  color: #fed7aa;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
}

.logout-btn:hover {
  background: rgba(239, 68, 68, 0.7);
  border-color: #ef4444;
  color: #ffffff;
  transform: translateY(-2px);
}

/* 右侧内容区 */
.profile-right {
  flex: 1;
  min-width: 0;
  animation: slideInRight 0.8s ease-out;
}

/* 内容卡片 */
.content-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 28px;
  padding: 32px;
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  animation: fadeIn 0.5s ease;
  margin-bottom: 24px;
}

/* 页面标题 */
.page-title {
  font-size: 28px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 16px;
  position: relative;
}

.page-title::after {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 0;
  width: 60px;
  height: 3px;
  background: linear-gradient(90deg, #f59e0b, #f97316);
  border-radius: 3px;
}

/* 个人资料页面 */
.profile-form {
  display: flex;
  gap: 40px;
  align-items: flex-start;
}

.profile-avatar-section {
  flex: 0 0 200px;
  text-align: center;
}

.profile-avatar-container {
  position: relative;
  width: 120px;
  height: 120px;
  margin: 0 auto 16px;
}

.profile-avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 3px solid transparent;
  background: linear-gradient(135deg, #f59e0b, #f97316) padding-box, linear-gradient(135deg, #f59e0b, #f97316) border-box;
  object-fit: cover;
  transition: all 0.3s ease;
}

.profile-avatar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  opacity: 0;
  transition: opacity 0.2s ease;
  cursor: pointer;
}

.profile-avatar-container:hover .profile-avatar-overlay {
  opacity: 1;
}

.profile-avatar-overlay i {
  font-size: 24px;
  color: white;
  margin-bottom: 4px;
}

.profile-avatar-overlay span {
  font-size: 12px;
  color: white;
}

.avatar-info {
  font-size: 12px;
  color: #d4a373;
  margin-bottom: 16px;
}

.btn-avatar {
  width: 100%;
  padding: 8px 16px;
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  color: #fed7aa;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-avatar:hover {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  transform: translateY(-2px);
}

.profile-form-section {
  flex: 1;
}

/* 表单样式 */
.form-group {
  margin-bottom: 24px;
}

.form-row {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
}

.form-row .form-group {
  flex: 1;
  margin-bottom: 0;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  color: #fed7aa;
  font-size: 14px;
  font-weight: 500;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  background: rgba(255, 200, 150, 0.12);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 16px;
  color: #ffffff;
  font-size: 14px;
  transition: all 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: rgba(245, 158, 11, 0.5);
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.5);
  background: rgba(255, 200, 150, 0.18);
}

.form-input::placeholder {
  color: #d4a373;
}

.form-select {
  width: 100%;
  padding: 12px 16px;
  background: rgba(255, 200, 150, 0.12);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 16px;
  color: #ffffff;
  font-size: 14px;
  transition: all 0.3s ease;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='%23d4a373' viewBox='0 0 16 16'%3E%3Cpath d='M8 11l-6-6h12z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 16px;
}

.form-select:focus {
  outline: none;
  border-color: rgba(245, 158, 11, 0.5);
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.5);
  background: rgba(255, 200, 150, 0.18);
}

.form-textarea {
  width: 100%;
  padding: 12px 16px;
  background: rgba(255, 200, 150, 0.12);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 16px;
  color: #ffffff;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
  min-height: 100px;
  transition: all 0.3s ease;
}

.form-textarea:focus {
  outline: none;
  border-color: rgba(245, 158, 11, 0.5);
  box-shadow: 0 0 0 3px rgba(255, 200, 150, 0.5);
  background: rgba(255, 200, 150, 0.18);
}

/* 错误信息 */
.error-message {
  color: #ef4444;
  font-size: 12px;
  margin-top: 4px;
}

/* 成功信息 */
.form-success {
  color: #10b981;
  font-size: 12px;
  margin-top: 4px;
}

/* 按钮样式 */
.btn {
  display: inline-block;
  padding: 12px 24px;
  border: none;
  border-radius: 40px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
  text-decoration: none;
}

.btn-primary {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
}

.btn-primary:hover {
  background: linear-gradient(135deg, #fbbf24, #f97316);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(249, 115, 22, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.btn-secondary {
  background: rgba(255, 200, 150, 0.2);
  color: #fed7aa;
  border: 1px solid rgba(255, 200, 150, 0.25);
}

.btn-secondary:hover {
  background: rgba(255, 200, 150, 0.3);
  transform: translateY(-2px);
}

.btn-block {
  width: 100%;
}

/* 订单页面 */
.order-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  overflow-x: auto;
  padding-bottom: 8px;
}

.order-tab {
  padding: 8px 16px;
  background: rgba(255, 200, 150, 0.15);
  border: none;
  border-radius: 20px;
  color: #fed7aa;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.3s ease;
}

.order-tab.active {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
}

.order-tab:hover {
  background: rgba(255, 200, 150, 0.3);
}

.order-list {
  margin-bottom: 24px;
  min-height: 200px;
}

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.order-skeleton {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 20px;
  height: 160px;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

.order-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 20px;
  margin-bottom: 20px;
  transition: all 0.3s ease;
  animation: fadeIn 0.5s ease;
}

.order-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.4);
  border-color: rgba(255, 200, 150, 0.5);
}

.order-content {
  display: flex;
  gap: 20px;
}

.order-image {
  width: 120px;
  height: 120px;
  border-radius: 16px;
  object-fit: cover;
  flex-shrink: 0;
}

.order-info {
  flex: 1;
}

.order-title {
  font-size: 18px;
  font-weight: 600;
  color: white;
  margin-bottom: 8px;
}

.order-number {
  font-size: 12px;
  color: #fed7aa;
}

.order-details {
  font-size: 16px;
  color: #fed7aa;
  margin-bottom: 8px;
}

.order-price {
  font-size: 20px;
  font-weight: 600;
  color: #f97316;
  margin-bottom: 12px;
}

.order-status {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  color: white;
  margin-right: 12px;
}

.order-status.order-status-pending {
  background: #ef4444;
}

.order-status.order-status-ongoing {
  background: #f59e0b;
}

.order-status.order-status-completed {
  background: #10b981;
}

.order-status.order-status-refund {
  background: #94a3b8;
}

.order-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.order-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.order-btn-primary {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
}

.order-btn-secondary {
  background: rgba(255, 200, 150, 0.2);
  border: 1px solid rgba(255, 200, 150, 0.25);
  color: #fed7aa;
}

.order-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* 空状态 */
.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 0;
}

.empty-state-card {
  background: rgba(30, 20, 15, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
  padding: 48px 32px;
  text-align: center;
  max-width: 400px;
  animation: slideUp 0.4s ease;
}

.empty-illustration {
  width: 160px;
  height: 160px;
  margin-bottom: 24px;
  animation: float 3s ease-in-out infinite;
}

.empty-state-title {
  font-size: 24px;
  font-weight: 600;
  color: white;
  margin-bottom: 8px;
}

.empty-state-subtitle {
  font-size: 16px;
  color: #fed7aa;
  margin-bottom: 24px;
  line-height: 1.5;
}

/* 分页器 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 200, 150, 0.1);
}

.pagination-btn {
  padding: 8px 16px;
  background: rgba(255, 200, 150, 0.15);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 20px;
  color: #fed7aa;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.pagination-btn:hover:not(:disabled) {
  background: rgba(255, 200, 150, 0.3);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  font-size: 14px;
  color: #fed7aa;
}

/* 动画 */
@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-5px);
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .order-content {
    flex-direction: column;
  }
  
  .order-image {
    width: 100%;
    height: 160px;
  }
  
  .order-actions {
    justify-content: center;
  }
  
  .order-btn {
    flex: 1;
    text-align: center;
  }
  
  .empty-illustration {
    width: 120px;
    height: 120px;
  }
  
  .empty-state-card {
    padding: 32px 24px;
  }
  
  .pagination {
    flex-wrap: wrap;
  }
}

@media (max-width: 1023px) {
  .order-image {
    width: 100px;
    height: 100px;
  }
}

/* 收藏夹页面 */
.favorites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
  margin-top: 24px;
}

.favorite-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.15);
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
  position: relative;
}

.favorite-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  border-color: rgba(255, 200, 150, 0.3);
}

.favorite-image {
  width: 100%;
  height: 180px;
  object-fit: cover;
}

.favorite-content {
  padding: 16px;
}

.favorite-title {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 8px;
}

.favorite-tags {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.favorite-tag {
  padding: 4px 8px;
  background: rgba(255, 200, 150, 0.2);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 12px;
  font-size: 12px;
  color: #fed7aa;
}

.favorite-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.favorite-rating {
  font-size: 14px;
  font-weight: 600;
  color: #fbbf24;
}

.favorite-price {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
}

.favorite-heart {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(8px);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #fbbf24;
  font-size: 16px;
}

.favorite-heart:hover {
  transform: scale(1.2);
  background: rgba(249, 115, 22, 0.8);
  color: white;
}

/* 评价页面 */
.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-top: 24px;
}

.review-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.15);
  border-radius: 16px;
  padding: 24px;
  transition: all 0.3s ease;
}

.review-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  border-color: rgba(255, 200, 150, 0.3);
}

.review-header {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.review-image {
  flex: 0 0 80px;
  height: 80px;
  border-radius: 16px;
  object-fit: cover;
}

.review-info {
  flex: 1;
}

.review-title {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 8px;
}

.review-rating {
  display: flex;
  gap: 4px;
  margin-bottom: 8px;
  color: #fbbf24;
  font-size: 14px;
}

.review-date {
  font-size: 12px;
  color: #d4a373;
}

.review-content {
  font-size: 14px;
  color: #fed7aa;
  line-height: 1.5;
}

/* 偏好设置页面 */
.preferences-section {
  margin-bottom: 32px;
}

.preferences-section-title {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 16px;
}

.preferences-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
  margin-bottom: 24px;
}

.preference-item {
  padding: 12px 16px;
  background: rgba(255, 200, 150, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 12px;
  text-align: center;
  font-size: 14px;
  color: #d4a373;
  cursor: pointer;
  transition: all 0.3s ease;
}

.preference-item:hover {
  background: rgba(255, 200, 150, 0.2);
  color: #fed7aa;
}

.preference-item.selected {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: white;
  border-color: transparent;
}

.preferences-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.preference-item-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.15);
  border-radius: 12px;
}

.preference-label {
  font-size: 14px;
  color: #fed7aa;
}

/* 开关样式 */
.switch {
  position: relative;
  display: inline-block;
  width: 48px;
  height: 24px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 200, 150, 0.2);
  transition: .4s;
  border-radius: 24px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: .4s;
  border-radius: 50%;
}

input:checked + .slider {
  background: linear-gradient(135deg, #f59e0b, #f97316);
}

input:checked + .slider:before {
  transform: translateX(24px);
}

/* 优惠券页面 */
.coupons-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 24px;
}

.coupon-card {
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(249, 115, 22, 0.1));
  border: 1px solid rgba(245, 158, 11, 0.3);
  border-radius: 16px;
  padding: 24px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.coupon-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(249, 115, 22, 0.2);
}

.coupon-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(180deg, #f59e0b, #f97316);
}

.coupon-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.coupon-info {
  flex: 1;
}

.coupon-title {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 8px;
}

.coupon-expiry {
  font-size: 14px;
  color: #d4a373;
}

.coupon-value {
  font-size: 24px;
  font-weight: 600;
  color: #fbbf24;
  margin-left: 24px;
}

/* 客服帮助页面 */
.faqs-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 24px;
}

.faq-item {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.15);
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.faq-item:hover {
  border-color: rgba(255, 200, 150, 0.3);
}

.faq-question {
  padding: 16px 24px;
  background: rgba(255, 200, 150, 0.05);
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s ease;
}

.faq-question:hover {
  background: rgba(255, 200, 150, 0.1);
}

.faq-question-text {
  font-size: 14px;
  font-weight: 500;
  color: #fed7aa;
}

.faq-icon {
  color: #d4a373;
  transition: transform 0.3s ease;
}

.faq-item.active .faq-icon {
  transform: rotate(180deg);
}

.faq-answer {
  padding: 0 24px 16px;
  font-size: 14px;
  color: #d4a373;
  line-height: 1.5;
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease, padding 0.3s ease;
}

.faq-item.active .faq-answer {
  max-height: 200px;
  padding: 16px 24px;
}

.contact-section {
  margin-top: 32px;
  padding: 24px;
  background: rgba(255, 200, 150, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.15);
  border-radius: 16px;
  text-align: center;
}

.contact-title {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 16px;
}

.contact-info {
  font-size: 14px;
  color: #d4a373;
  margin-bottom: 16px;
}

/* 密码强度指示器 */
.password-strength {
  margin-top: 8px;
}

.strength-bar {
  display: flex;
  gap: 4px;
  height: 4px;
  margin-bottom: 4px;
}

.strength-segment {
  flex: 1;
  background: rgba(255, 200, 150, 0.2);
  border-radius: 2px;
  transition: all 0.3s ease;
}

.strength-segment.weak {
  background: #ef4444;
}

.strength-segment.medium {
  background: #f59e0b;
}

.strength-segment.strong {
  background: #10b981;
}

.strength-text {
  font-size: 12px;
  color: #d4a373;
}

/* 消息提示 */
.message {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 12px 24px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  z-index: 1000;
  animation: slideInRight 0.3s ease;
}

.message.success {
  background: rgba(16, 185, 129, 0.9);
  color: white;
  border: 1px solid rgba(16, 185, 129, 0.5);
}

.message.error {
  background: rgba(239, 68, 68, 0.9);
  color: white;
  border: 1px solid rgba(239, 68, 68, 0.5);
}

/* 动画 */
@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(50px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 响应式设计 */
@media (max-width: 1023px) {
  .profile-container {
    flex-direction: column;
    gap: 24px;
    padding: 24px;
  }
  
  .profile-left {
    width: 100%;
    min-width: unset;
  }
  
  .profile-right {
    width: 100%;
  }
  
  .profile-form {
    flex-direction: column;
    align-items: center;
  }
  
  .profile-avatar-section {
    flex: 1;
    width: 100%;
  }
  
  .favorites-grid {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  }
  
  .form-row {
    flex-direction: column;
    gap: 24px;
  }
  
  .order-content {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .order-image {
    width: 100%;
    height: 120px;
  }
}

@media (max-width: 767px) {
  .user-profile {
    padding: 40px 0;
  }
  
  .page-header h1 {
    font-size: 28px;
  }
  
  .profile-container {
    padding: 16px;
  }
  
  .nav-card {
    padding: 12px;
  }
  
  .content-card {
    padding: 16px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .profile-avatar-container {
    width: 80px;
    height: 80px;
  }
  
  .form-input,
  .form-select,
  .form-textarea {
    padding: 10px 12px;
  }
  
  .btn {
    padding: 10px 20px;
    font-size: 13px;
  }
  
  .favorites-grid {
    grid-template-columns: 1fr;
  }
  
  .order-tabs {
    gap: 8px;
  }
  
  .order-tab {
    padding: 6px 12px;
    font-size: 12px;
  }
  
  .preferences-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* 移动端底部导航 */
@media (max-width: 767px) {
  .mobile-nav {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: rgba(30, 20, 15, 0.9);
    backdrop-filter: blur(16px);
    border-top: 1px solid rgba(255, 200, 150, 0.25);
    display: flex;
    justify-content: space-around;
    padding: 12px 0;
    z-index: 100;
  }
  
  .mobile-nav-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    color: #d4a373;
    font-size: 12px;
    cursor: pointer;
    transition: all 0.3s ease;
  }
  
  .mobile-nav-item:hover {
    color: #fed7aa;
  }
  
  .mobile-nav-item.active {
    color: #fbbf24;
  }
  
  .mobile-nav-icon {
    font-size: 18px;
  }
  
  .profile-container {
    padding-bottom: 80px;
  }
}

/* 输入包装器 */
.input-wrapper {
  position: relative;
  margin-bottom: 8px;
}

/* 输入图标 */
.input-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 16px;
  color: #d4a373;
}

/* 表单卡片 */
.form-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 200, 150, 0.2);
  border-radius: 28px;
  padding: 24px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
</style>