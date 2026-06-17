<template>
  <div class="itinerary-view">
    <BaseCard class="itinerary-card">
      <div class="card-header">
        <h2 class="card-title">行程规划</h2>
        <button @click="showCreateModal = true" class="create-btn">创建新行程</button>
      </div>
      
      <div v-if="itineraries.length === 0" class="empty-state">
        <div class="empty-icon">🗺️</div>
        <h3 class="empty-title">还没有行程</h3>
        <p class="empty-text">创建您的第一个行程，规划您的旅行路线</p>
        <button @click="showCreateModal = true" class="create-btn">创建行程</button>
      </div>
      
      <div v-else class="itinerary-list">
        <div 
          v-for="itinerary in itineraries" 
          :key="itinerary.id"
          class="itinerary-item"
        >
          <div class="itinerary-info">
            <h3 class="itinerary-title">{{ itinerary.title }}</h3>
            <div class="itinerary-meta">
              <span class="meta-item">{{ itinerary.destination }}</span>
              <span class="meta-item">{{ itinerary.dates }}</span>
              <span class="meta-item">{{ itinerary.days }}天</span>
            </div>
            <p class="itinerary-description">{{ itinerary.description }}</p>
          </div>
          <div class="itinerary-actions">
            <button @click="editItinerary(itinerary)" class="action-btn edit-btn">编辑</button>
            <button @click="deleteItinerary(itinerary.id)" class="action-btn delete-btn">删除</button>
          </div>
        </div>
      </div>
    </BaseCard>
    
    <!-- 创建/编辑行程模态框 -->
    <Modal 
      v-model:visible="showCreateModal" 
      title="创建行程"
      width="600px"
    >
      <form @submit.prevent="saveItinerary" class="itinerary-form">
        <div class="form-group">
          <label for="title" class="form-label">行程名称</label>
          <input 
            type="text" 
            id="title" 
            v-model="formData.title" 
            class="form-input"
            placeholder="请输入行程名称"
            required
          >
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label for="destination" class="form-label">目的地</label>
            <input 
              type="text" 
              id="destination" 
              v-model="formData.destination" 
              class="form-input"
              placeholder="请输入目的地"
              required
            >
          </div>
          
          <div class="form-group">
            <label for="days" class="form-label">天数</label>
            <input 
              type="number" 
              id="days" 
              v-model.number="formData.days" 
              class="form-input"
              placeholder="请输入天数"
              min="1"
              required
            >
          </div>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label for="startDate" class="form-label">开始日期</label>
            <input 
              type="date" 
              id="startDate" 
              v-model="formData.startDate" 
              class="form-input"
              required
            >
          </div>
          
          <div class="form-group">
            <label for="endDate" class="form-label">结束日期</label>
            <input 
              type="date" 
              id="endDate" 
              v-model="formData.endDate" 
              class="form-input"
              required
            >
          </div>
        </div>
        
        <div class="form-group">
          <label for="description" class="form-label">行程描述</label>
          <textarea 
            id="description" 
            v-model="formData.description" 
            class="form-textarea"
            placeholder="请输入行程描述"
            rows="3"
          ></textarea>
        </div>
        
        <div class="form-group">
          <label class="form-label">行程安排</label>
          <div class="day-plans">
            <div 
              v-for="(day, index) in formData.dayPlans" 
              :key="index"
              class="day-plan"
            >
              <h4 class="day-title">第{{ index + 1 }}天</h4>
              <textarea 
                v-model="day.activities" 
                class="form-textarea"
                placeholder="请输入当天活动安排"
                rows="2"
              ></textarea>
            </div>
          </div>
        </div>
        
        <div class="form-actions">
          <button type="button" @click="showCreateModal = false" class="cancel-btn">取消</button>
          <button type="submit" class="save-btn">保存</button>
        </div>
      </form>
    </Modal>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import BaseCard from '@/components/common/BaseCard.vue';
import Modal from '@/components/common/Modal.vue';

const itineraries = ref([]);
const showCreateModal = ref(false);
const editingId = ref(null);

const formData = ref({
  title: '',
  destination: '',
  days: 1,
  startDate: '',
  endDate: '',
  description: '',
  dayPlans: [{ activities: '' }]
});

watch(() => formData.value.days, (newDays) => {
  const currentDays = formData.value.dayPlans.length;
  if (newDays > currentDays) {
    for (let i = currentDays; i < newDays; i++) {
      formData.value.dayPlans.push({ activities: '' });
    }
  } else if (newDays < currentDays) {
    formData.value.dayPlans = formData.value.dayPlans.slice(0, newDays);
  }
});

const saveItinerary = () => {
  const newItinerary = {
    id: editingId.value || Date.now(),
    title: formData.value.title,
    destination: formData.value.destination,
    days: formData.value.days,
    dates: `${formData.value.startDate} 至 ${formData.value.endDate}`,
    description: formData.value.description,
    dayPlans: formData.value.dayPlans
  };
  
  if (editingId.value) {
    const index = itineraries.value.findIndex(i => i.id === editingId.value);
    if (index !== -1) {
      itineraries.value[index] = newItinerary;
    }
  } else {
    itineraries.value.push(newItinerary);
  }
  
  showCreateModal.value = false;
  resetForm();
};

const editItinerary = (itinerary) => {
  editingId.value = itinerary.id;
  formData.value = {
    title: itinerary.title,
    destination: itinerary.destination,
    days: itinerary.days,
    startDate: itinerary.dates.split(' 至 ')[0],
    endDate: itinerary.dates.split(' 至 ')[1],
    description: itinerary.description,
    dayPlans: itinerary.dayPlans || []
  };
  showCreateModal.value = true;
};

const deleteItinerary = (id) => {
  if (confirm('确定要删除这个行程吗？')) {
    itineraries.value = itineraries.value.filter(i => i.id !== id);
  }
};

const resetForm = () => {
  editingId.value = null;
  formData.value = {
    title: '',
    destination: '',
    days: 1,
    startDate: '',
    endDate: '',
    description: '',
    dayPlans: [{ activities: '' }]
  };
};

onMounted(() => {
  // 模拟数据
  itineraries.value = [
    {
      id: 1,
      title: '北京5日游',
      destination: '北京',
      days: 5,
      dates: '2024-02-01 至 2024-02-05',
      description: '参观北京主要景点，包括故宫、长城、颐和园等',
      dayPlans: [
        { activities: '上午：故宫，下午：天安门广场，晚上：王府井' },
        { activities: '上午：八达岭长城，下午：明十三陵' },
        { activities: '上午：颐和园，下午：圆明园' },
        { activities: '上午：天坛，下午：雍和宫' },
        { activities: '上午：798艺术区，下午：三里屯' }
      ]
    },
    {
      id: 2,
      title: '上海3日游',
      destination: '上海',
      days: 3,
      dates: '2024-03-10 至 2024-03-12',
      description: '感受上海的现代化和历史文化',
      dayPlans: [
        { activities: '上午：外滩，下午：豫园，晚上：南京路' },
        { activities: '上午：上海博物馆，下午：新天地' },
        { activities: '上午：迪士尼乐园' }
      ]
    }
  ];
});
</script>

<style scoped>
.itinerary-view {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.itinerary-card {
  padding: 2rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.card-title {
  font-size: 1.5rem;
  font-weight: bold;
  color: #fff;
  margin: 0;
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

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-title {
  font-size: 1.2rem;
  font-weight: bold;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 0.5rem;
}

.empty-text {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 2rem;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

.itinerary-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.itinerary-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 200, 150, 0.1);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.itinerary-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(255, 126, 95, 0.2);
  background: rgba(255, 255, 255, 0.08);
}

.itinerary-info {
  flex: 1;
  margin-right: 1.5rem;
}

.itinerary-title {
  font-size: 1.2rem;
  font-weight: bold;
  color: #fff;
  margin-bottom: 0.75rem;
}

.itinerary-meta {
  display: flex;
  gap: 1.5rem;
  margin-bottom: 0.75rem;
}

.meta-item {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
  background: rgba(255, 126, 95, 0.1);
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
}

.itinerary-description {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.4;
}

.itinerary-actions {
  display: flex;
  gap: 1rem;
  flex-shrink: 0;
}

.action-btn {
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.edit-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.25);
  color: #fff;
}

.edit-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

.delete-btn {
  background: rgba(255, 87, 87, 0.2);
  border: 1px solid rgba(255, 87, 87, 0.3);
  color: #ff5757;
}

.delete-btn:hover {
  background: rgba(255, 87, 87, 0.3);
  transform: translateY(-2px);
}

.itinerary-form {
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
  min-height: 80px;
}

.day-plans {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.day-plan {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.day-title {
  font-size: 1rem;
  font-weight: bold;
  color: #fff;
  margin: 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

.cancel-btn, .save-btn {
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

.save-btn {
  background: linear-gradient(45deg, #ff7e5f, #feb47b);
  border: none;
  color: #fff;
}

.save-btn:hover {
  background: linear-gradient(45deg, #feb47b, #ff7e5f);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 126, 95, 0.3);
}

@media (max-width: 768px) {
  .itinerary-card {
    padding: 1.5rem;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .itinerary-item {
    flex-direction: column;
    gap: 1rem;
  }
  
  .itinerary-actions {
    align-self: flex-start;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>