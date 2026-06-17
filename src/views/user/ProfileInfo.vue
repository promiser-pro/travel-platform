<template>
  <div class="profile-info">
    <BaseCard class="info-card">
      <h2 class="card-title">个人资料</h2>
      <form @submit.prevent="updateProfile" class="profile-form">
        <div class="form-group">
          <label class="form-label">头像</label>
          <div class="avatar-upload">
            <div class="avatar-preview">
              <img v-if="formData.avatar" :src="formData.avatar" alt="用户头像" class="avatar">
              <span v-else class="avatar-placeholder">{{ formData.username?.charAt(0) || '用' }}</span>
            </div>
            <input 
              type="file" 
              id="avatar-upload" 
              accept="image/*" 
              @change="handleAvatarUpload"
              class="avatar-input"
            >
            <label for="avatar-upload" class="upload-btn">更换头像</label>
          </div>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label for="username" class="form-label">用户名</label>
            <input 
              type="text" 
              id="username" 
              v-model="formData.username" 
              class="form-input"
              placeholder="请输入用户名"
            >
          </div>
          
          <div class="form-group">
            <label for="email" class="form-label">邮箱</label>
            <input 
              type="email" 
              id="email" 
              v-model="formData.email" 
              class="form-input"
              placeholder="请输入邮箱"
            >
          </div>
        </div>
        
        <div class="form-group">
          <label for="bio" class="form-label">个人简介</label>
          <textarea 
            id="bio" 
            v-model="formData.bio" 
            class="form-textarea"
            placeholder="请输入个人简介"
            rows="3"
          ></textarea>
        </div>
        
        <div class="form-section">
          <h3 class="section-title">修改密码</h3>
          <div class="form-row">
            <div class="form-group">
              <label for="oldPassword" class="form-label">旧密码</label>
              <input 
                type="password" 
                id="oldPassword" 
                v-model="formData.oldPassword" 
                class="form-input"
                placeholder="请输入旧密码"
              >
            </div>
            
            <div class="form-group">
              <label for="newPassword" class="form-label">新密码</label>
              <input 
                type="password" 
                id="newPassword" 
                v-model="formData.newPassword" 
                class="form-input"
                placeholder="请输入新密码"
              >
            </div>
          </div>
        </div>
        
        <div class="form-actions">
          <button type="submit" class="submit-btn">保存修改</button>
        </div>
      </form>
    </BaseCard>
    
    <BaseCard class="preferences-card">
      <h2 class="card-title">偏好设置</h2>
      <form @submit.prevent="updatePreferences" class="preferences-form">
        <div class="form-group">
          <label class="form-label">喜欢的旅游类型</label>
          <div class="checkbox-group">
            <label class="checkbox-item" v-for="type in travelTypes" :key="type">
              <input 
                type="checkbox" 
                :value="type" 
                v-model="formData.preferences.travelTypes"
              >
              <span class="checkbox-label">{{ type }}</span>
            </label>
          </div>
        </div>
        
        <div class="form-group">
          <label class="form-label">预算范围</label>
          <div class="budget-range">
            <input 
              type="number" 
              v-model.number="formData.preferences.budgetMin" 
              class="form-input"
              placeholder="最低"
            >
            <span class="range-separator">-</span>
            <input 
              type="number" 
              v-model.number="formData.preferences.budgetMax" 
              class="form-input"
              placeholder="最高"
            >
          </div>
        </div>
        
        <div class="form-actions">
          <button type="submit" class="submit-btn">保存偏好</button>
        </div>
      </form>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useAuth } from '@/composables/useAuth';
import BaseCard from '@/components/common/BaseCard.vue';

const { userInfo, updateProfile, updatePreferences } = useAuth();

const formData = ref({
  username: '',
  email: '',
  bio: '',
  avatar: '',
  oldPassword: '',
  newPassword: '',
  preferences: {
    travelTypes: [],
    budgetMin: null,
    budgetMax: null
  }
});

const travelTypes = ['自然风光', '历史文化', '美食之旅', '探险活动', '休闲度假', '城市观光'];

onMounted(() => {
  if (userInfo.value) {
    formData.value = {
      username: userInfo.value.username || '',
      email: userInfo.value.email || '',
      bio: userInfo.value.bio || '',
      avatar: userInfo.value.avatar || '',
      oldPassword: '',
      newPassword: '',
      preferences: {
        travelTypes: userInfo.value.preferences?.travelTypes || [],
        budgetMin: userInfo.value.preferences?.budgetMin || null,
        budgetMax: userInfo.value.preferences?.budgetMax || null
      }
    };
  }
});

const handleAvatarUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      formData.value.avatar = e.target.result;
    };
    reader.readAsDataURL(file);
  }
};
</script>

<style scoped>
.profile-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 2rem;
}

.info-card, .preferences-card {
  padding: 2rem;
}

.card-title {
  font-size: 1.5rem;
  font-weight: bold;
  color: #fff;
  margin-bottom: 1.5rem;
}

.profile-form, .preferences-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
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

.avatar-upload {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.avatar-preview {
  position: relative;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 200, 150, 0.5);
}

.avatar-placeholder {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: bold;
  color: #fff;
  border: 2px solid rgba(255, 200, 150, 0.5);
}

.avatar-input {
  display: none;
}

.upload-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 8px;
  padding: 0.5rem 1rem;
  color: #fff;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.upload-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

.form-section {
  border-top: 1px solid rgba(255, 200, 150, 0.25);
  padding-top: 1.5rem;
  margin-top: 0.5rem;
}

.section-title {
  font-size: 1.2rem;
  font-weight: bold;
  color: #fff;
  margin-bottom: 1rem;
}

.checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9rem;
  cursor: pointer;
}

.checkbox-item input[type="checkbox"] {
  accent-color: #ff7e5f;
}

.budget-range {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.range-separator {
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.2rem;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 1rem;
}

.submit-btn {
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

.submit-btn:hover {
  background: linear-gradient(45deg, #feb47b, #ff7e5f);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

@media (max-width: 768px) {
  .profile-info {
    grid-template-columns: 1fr;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .info-card, .preferences-card {
    padding: 1.5rem;
  }
}
</style>