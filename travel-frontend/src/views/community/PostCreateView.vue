<template>
  <div class="post-create-container">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title" data-text="撰写游记">撰写游记</h1>
        <p class="page-subtitle">记录你的旅行故事，分享给更多人</p>
      </div>
      
      <div class="post-form-wrapper">
        <form @submit.prevent="submitForm" class="post-form">
          <!-- 标题输入 -->
          <div class="form-group">
            <label class="form-label">
              <span class="label-icon">✎</span>
              游记标题
              <span class="required">*</span>
            </label>
            <input
              v-model="postForm.title"
              type="text"
              class="form-input"
              placeholder="给你的游记起个吸引人的标题..."
              maxlength="100"
            />
            <span class="char-count">{{ postForm.title.length }}/100</span>
          </div>
          
          <!-- 分类选择 -->
          <div class="form-group">
            <label class="form-label">
              <span class="label-icon">☰</span>
              游记分类
              <span class="required">*</span>
            </label>
            <div class="category-options">
              <button
                v-for="cat in categories"
                :key="cat.value"
                type="button"
                class="category-btn"
                :class="{ active: postForm.category === cat.value }"
                @click="postForm.category = cat.value"
              >
                {{ cat.label }}
              </button>
            </div>
          </div>
          
          <!-- 关联景点 -->
          <div class="form-group">
            <label class="form-label">
              <span class="label-icon">📍</span>
              关联景点
              <span class="optional">（可选）</span>
            </label>
            <div class="location-selector">
              <div class="location-search">
                <input
                  v-model="locationSearch"
                  type="text"
                  class="form-input"
                  placeholder="搜索景点名称..."
                  @input="searchLocations"
                />
                <button type="button" class="search-btn" @click="searchLocations">
                  <span class="search-icon">🔍</span>
                </button>
              </div>
              <div v-if="locationResults.length > 0" class="location-results">
                <div
                  v-for="loc in locationResults"
                  :key="loc.id"
                  class="location-item"
                  @click="addLocation(loc)"
                >
                  <span class="loc-name">{{ loc.name }}</span>
                  <span class="loc-type">{{ loc.type }}</span>
                </div>
              </div>
              <div v-if="selectedLocations.length > 0" class="selected-locations">
                <span class="selected-label">已选择：</span>
                <span
                  v-for="loc in selectedLocations"
                  :key="loc.id"
                  class="location-tag"
                >
                  {{ loc.name }}
                  <button type="button" class="remove-tag" @click="removeLocation(loc.id)">×</button>
                </span>
              </div>
            </div>
          </div>
          
          <!-- 图片上传 -->
          <div class="form-group">
            <label class="form-label">
              <span class="label-icon">🖼</span>
              上传图片
              <span class="optional">（最多9张）</span>
            </label>
            <div class="image-uploader">
              <div class="upload-area" @click="triggerUpload" @drop.prevent="handleDrop" @dragover.prevent>
                <input
                  ref="fileInput"
                  type="file"
                  multiple
                  accept="image/*"
                  class="file-input"
                  @change="handleFileSelect"
                />
                <div class="upload-placeholder">
                  <span class="upload-icon">+</span>
                  <span class="upload-text">点击或拖拽上传图片</span>
                  <span class="upload-hint">支持 JPG、PNG 格式，单张不超过 5MB</span>
                </div>
              </div>
              <div v-if="uploadedImages.length > 0" class="image-preview-list">
                <div
                  v-for="(img, index) in uploadedImages"
                  :key="index"
                  class="preview-item"
                >
                  <img :src="img.preview" alt="预览" />
                  <div class="preview-actions">
                    <button type="button" class="action-btn" @click="moveImage(index, -1)" :disabled="index === 0">
                      ←
                    </button>
                    <button type="button" class="action-btn" @click="moveImage(index, 1)" :disabled="index === uploadedImages.length - 1">
                      →
                    </button>
                    <button type="button" class="action-btn delete" @click="removeImage(index)">
                      ✕
                    </button>
                  </div>
                  <span v-if="index === 0" class="cover-badge">封面</span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 内容编辑 -->
          <div class="form-group">
            <label class="form-label">
              <span class="label-icon">📝</span>
              游记内容
              <span class="required">*</span>
            </label>
            <div class="editor-toolbar">
              <button type="button" class="toolbar-btn" @click="insertText('**粗体**')">
                <b>B</b>
              </button>
              <button type="button" class="toolbar-btn" @click="insertText('*斜体*')">
                <i>I</i>
              </button>
              <button type="button" class="toolbar-btn" @click="insertText('# 标题')">
                H
              </button>
              <button type="button" class="toolbar-btn" @click="insertText('\n---\n')">
                —
              </button>
            </div>
            <textarea
              ref="contentTextarea"
              v-model="postForm.content"
              class="content-textarea"
              placeholder="分享你的旅行故事，包括行程安排、美食推荐、住宿体验、注意事项等...&#10;&#10;小贴士：&#10;- 使用上方工具栏添加格式&#10;- 详细的内容更容易获得点赞和评论&#10;- 可以@提及相关景点"
              rows="15"
            ></textarea>
            <span class="char-count">{{ postForm.content.length }} 字</span>
          </div>
          
          <!-- 提交按钮 -->
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" @click="goBack">
              取消
            </button>
            <button type="button" class="btn btn-secondary" @click="saveDraft">
              保存草稿
            </button>
            <button type="submit" class="btn btn-primary" :disabled="submitting">
              <span v-if="submitting" class="loading-spinner"></span>
              {{ submitting ? '发布中...' : '发布游记' }}
            </button>
          </div>
        </form>
      </div>
      
      <!-- 发布提示 -->
      <div class="tips-section">
        <h3 class="tips-title">💡 发布小贴士</h3>
        <ul class="tips-list">
          <li>标题要简洁明了，突出游记亮点</li>
          <li>建议上传3-9张高清图片，第一张将作为封面</li>
          <li>内容详实、图文并茂的游记更容易被推荐</li>
          <li>发布后会进入审核，审核通过后即可展示</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePostStore } from '../../stores/postStore'
import { useUserStore } from '../../stores/user'

const router = useRouter()
const route = useRoute()
const postStore = usePostStore()
const userStore = useUserStore()

// 表单数据
const postForm = reactive({
  title: '',
  content: '',
  category: '',
  images: [],
  locationIds: []
})

// 分类选项
const categories = [
  { label: '国内游', value: 'domestic' },
  { label: '国外游', value: 'international' },
  { label: '周边游', value: 'nearby' },
  { label: '亲子游', value: 'family' },
  { label: '蜜月游', value: 'honeymoon' },
  { label: '自驾游', value: 'roadtrip' },
  { label: '美食游', value: 'food' },
  { label: '摄影游', value: 'photography' }
]

// 图片上传
const fileInput = ref(null)
const uploadedImages = ref([])
const contentTextarea = ref(null)

// 地点搜索
const locationSearch = ref('')
const locationResults = ref([])
const selectedLocations = ref([])

// 提交状态
const submitting = ref(false)
const isEdit = ref(false)
const postId = ref(null)

// 检查登录状态
onMounted(() => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录后再发布游记')
    router.push('/login')
    return
  }
  
  // 检查是否是编辑模式
  const id = route.query.id
  if (id) {
    isEdit.value = true
    postId.value = id
    loadPostDetail(id)
  }
})

// 加载游记详情（编辑模式）
const loadPostDetail = async (id) => {
  try {
    const post = await postStore.getPostDetail(id)
    if (post && post.userId === userStore.userInfo?.id) {
      postForm.title = post.title
      postForm.content = post.content
      postForm.category = post.category || ''
      postForm.images = post.images || []
      postForm.locationIds = post.locationIds || []
      
      // 加载图片预览
      if (post.images && post.images.length > 0) {
        uploadedImages.value = post.images.map(url => ({
          preview: url,
          url: url,
          isExisting: true
        }))
      }
    } else {
      ElMessage.error('无权编辑此游记')
      router.push('/posts')
    }
  } catch (error) {
    console.error('加载游记失败:', error)
    ElMessage.error('加载游记失败')
  }
}

// 触发文件选择
const triggerUpload = () => {
  fileInput.value?.click()
}

// 处理文件选择
const handleFileSelect = (event) => {
  const files = Array.from(event.target.files)
  processFiles(files)
  event.target.value = ''
}

// 处理拖拽上传
const handleDrop = (event) => {
  const files = Array.from(event.dataTransfer.files).filter(f => f.type.startsWith('image/'))
  processFiles(files)
}

// 处理文件
const processFiles = (files) => {
  const remainingSlots = 9 - uploadedImages.value.length
  const filesToProcess = files.slice(0, remainingSlots)
  
  filesToProcess.forEach(file => {
    if (file.size > 5 * 1024 * 1024) {
      ElMessage.warning(`${file.name} 超过5MB限制，已跳过`)
      return
    }
    
    const reader = new FileReader()
    reader.onload = (e) => {
      uploadedImages.value.push({
        file: file,
        preview: e.target.result,
        isNew: true
      })
    }
    reader.readAsDataURL(file)
  })
  
  if (files.length > remainingSlots) {
    ElMessage.warning(`最多只能上传9张图片，已自动截取前${remainingSlots}张`)
  }
}

// 移动图片顺序
const moveImage = (index, direction) => {
  const newIndex = index + direction
  if (newIndex < 0 || newIndex >= uploadedImages.value.length) return
  
  const temp = uploadedImages.value[index]
  uploadedImages.value[index] = uploadedImages.value[newIndex]
  uploadedImages.value[newIndex] = temp
}

// 删除图片
const removeImage = (index) => {
  uploadedImages.value.splice(index, 1)
}

// 搜索地点
const searchLocations = async () => {
  if (!locationSearch.value.trim()) {
    locationResults.value = []
    return
  }
  
  // 模拟搜索结果，实际项目中调用API
  locationResults.value = [
    { id: 1, name: '故宫博物院', type: '景点' },
    { id: 2, name: '长城', type: '景点' },
    { id: 3, name: '颐和园', type: '景点' }
  ].filter(loc => loc.name.includes(locationSearch.value))
}

// 添加地点
const addLocation = (loc) => {
  if (!selectedLocations.value.find(l => l.id === loc.id)) {
    selectedLocations.value.push(loc)
    postForm.locationIds.push(loc.id)
  }
  locationSearch.value = ''
  locationResults.value = []
}

// 移除地点
const removeLocation = (id) => {
  selectedLocations.value = selectedLocations.value.filter(l => l.id !== id)
  postForm.locationIds = postForm.locationIds.filter(lid => lid !== id)
}

// 插入文本到编辑器
const insertText = (text) => {
  const textarea = contentTextarea.value
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const content = postForm.content
  
  postForm.content = content.substring(0, start) + text + content.substring(end)
  
  setTimeout(() => {
    textarea.focus()
    textarea.setSelectionRange(start + text.length, start + text.length)
  }, 0)
}

// 验证表单
const validateForm = () => {
  if (!postForm.title.trim()) {
    ElMessage.warning('请输入游记标题')
    return false
  }
  if (postForm.title.length < 5) {
    ElMessage.warning('标题至少需要5个字符')
    return false
  }
  if (!postForm.category) {
    ElMessage.warning('请选择游记分类')
    return false
  }
  if (!postForm.content.trim()) {
    ElMessage.warning('请输入游记内容')
    return false
  }
  if (postForm.content.length < 50) {
    ElMessage.warning('内容至少需要50个字符')
    return false
  }
  return true
}

// 提交表单
const submitForm = async () => {
  if (!validateForm()) return
  
  submitting.value = true
  
  try {
    // 准备图片数据
    const newImages = uploadedImages.value
      .filter(img => img.isNew)
      .map(img => img.file)
    
    const existingImages = uploadedImages.value
      .filter(img => img.isExisting)
      .map(img => img.url)
    
    const formData = {
      title: postForm.title,
      content: postForm.content,
      category: postForm.category,
      locationIds: postForm.locationIds,
      images: existingImages,
      newImages: newImages
    }
    
    if (isEdit.value) {
      await postStore.updatePost(postId.value, formData)
      ElMessage.success('游记更新成功')
    } else {
      await postStore.createPost(formData)
      ElMessage.success('游记发布成功，等待审核')
    }
    
    router.push('/posts')
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error(isEdit.value ? '更新失败，请重试' : '发布失败，请重试')
  } finally {
    submitting.value = false
  }
}

// 保存草稿
const saveDraft = () => {
  const draft = {
    ...postForm,
    images: uploadedImages.value,
    savedAt: new Date().toISOString()
  }
  localStorage.setItem('postDraft', JSON.stringify(draft))
  ElMessage.success('草稿已保存')
}

// 返回
const goBack = () => {
  router.back()
}

// 加载草稿
const loadDraft = () => {
  const draft = localStorage.getItem('postDraft')
  if (draft) {
    const data = JSON.parse(draft)
    postForm.title = data.title || ''
    postForm.content = data.content || ''
    postForm.category = data.category || ''
    postForm.locationIds = data.locationIds || []
    uploadedImages.value = data.images || []
    ElMessage.success('已恢复上次草稿')
  }
}

// 页面加载时尝试恢复草稿
onMounted(() => {
  const draft = localStorage.getItem('postDraft')
  if (draft && !isEdit.value) {
    ElMessageBox.confirm('检测到有未发布的草稿，是否恢复？', '恢复草稿', {
      confirmButtonText: '恢复',
      cancelButtonText: '不需要',
      type: 'info'
    }).then(() => {
      loadDraft()
    }).catch(() => {
      localStorage.removeItem('postDraft')
    })
  }
})
</script>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
export { ElMessage, ElMessageBox }
</script>

<style scoped>
.post-create-container {
  min-height: 100vh;
  padding: 40px 0 80px;
  background: linear-gradient(135deg, #faf8f5 0%, #f5f0e8 100%);
}

.container {
  max-width: 900px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 页面标题 */
.page-header {
  text-align: center;
  margin-bottom: 50px;
}

.page-title {
  font-size: 42px;
  font-weight: 700;
  color: #2c1810;
  margin-bottom: 12px;
  position: relative;
  display: inline-block;
  letter-spacing: 4px;
}

.page-title::before {
  content: attr(data-text);
  position: absolute;
  left: 0;
  top: 0;
  -webkit-text-stroke: 3px #d35400;
  z-index: -1;
}

.page-subtitle {
  font-size: 16px;
  color: #8b6f47;
  font-weight: 400;
}

/* 表单容器 */
.post-form-wrapper {
  background: #fff;
  border: 3px solid #2c1810;
  border-radius: 20px;
  padding: 50px;
  margin-bottom: 40px;
  box-shadow: 8px 8px 0 rgba(211, 84, 0, 0.15);
}

/* 表单组 */
.form-group {
  margin-bottom: 35px;
  position: relative;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #2c1810;
  margin-bottom: 12px;
}

.label-icon {
  font-size: 18px;
}

.required {
  color: #e74c3c;
}

.optional {
  font-size: 13px;
  color: #999;
  font-weight: 400;
}

/* 输入框 */
.form-input {
  width: 100%;
  padding: 14px 18px;
  font-size: 15px;
  border: 2px solid #2c1810;
  border-radius: 10px;
  background: #fff;
  color: #2c1810;
  transition: all 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: #e67e22;
  box-shadow: 0 0 0 4px rgba(230, 126, 34, 0.1);
}

.form-input::placeholder {
  color: #aaa;
}

.char-count {
  position: absolute;
  right: 15px;
  bottom: -22px;
  font-size: 12px;
  color: #999;
}

/* 分类选项 */
.category-options {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.category-btn {
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 500;
  color: #2c1810;
  background: #fff;
  border: 2px solid #2c1810;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.category-btn:hover {
  background: #fef5ed;
  transform: translateY(-2px);
}

.category-btn.active {
  background: #e67e22;
  color: #fff;
  border-color: #e67e22;
}

/* 地点选择器 */
.location-selector {
  position: relative;
}

.location-search {
  display: flex;
  gap: 10px;
}

.location-search .form-input {
  flex: 1;
}

.search-btn {
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 2px solid #2c1810;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.search-btn:hover {
  background: #e67e22;
  border-color: #e67e22;
}

.search-btn:hover .search-icon {
  filter: brightness(0) invert(1);
}

.search-icon {
  font-size: 18px;
}

.location-results {
  position: absolute;
  top: 100%;
  left: 0;
  right: 60px;
  margin-top: 8px;
  background: #fff;
  border: 2px solid #2c1810;
  border-radius: 10px;
  overflow: hidden;
  z-index: 10;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.location-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.location-item:hover {
  background: #fef5ed;
}

.loc-name {
  font-weight: 500;
  color: #2c1810;
}

.loc-type {
  font-size: 12px;
  color: #e67e22;
  padding: 2px 8px;
  border: 1px solid #e67e22;
  border-radius: 4px;
}

.selected-locations {
  margin-top: 15px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.selected-label {
  font-size: 14px;
  color: #666;
}

.location-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  background: #fef5ed;
  border: 2px solid #e67e22;
  border-radius: 20px;
  font-size: 14px;
  color: #e67e22;
}

.remove-tag {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: #e67e22;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  transition: color 0.2s ease;
}

.remove-tag:hover {
  color: #d35400;
}

/* 图片上传 */
.image-uploader {
  width: 100%;
}

.upload-area {
  width: 100%;
  min-height: 160px;
  border: 2px dashed #2c1810;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fafafa;
}

.upload-area:hover {
  border-color: #e67e22;
  background: #fef5ed;
}

.file-input {
  display: none;
}

.upload-placeholder {
  text-align: center;
  padding: 30px;
}

.upload-icon {
  display: block;
  width: 60px;
  height: 60px;
  margin: 0 auto 15px;
  line-height: 56px;
  font-size: 32px;
  color: #e67e22;
  border: 3px solid #e67e22;
  border-radius: 50%;
}

.upload-text {
  display: block;
  font-size: 16px;
  font-weight: 500;
  color: #2c1810;
  margin-bottom: 8px;
}

.upload-hint {
  display: block;
  font-size: 13px;
  color: #999;
}

.image-preview-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 15px;
  margin-top: 20px;
}

.preview-item {
  position: relative;
  aspect-ratio: 1;
  border: 2px solid #2c1810;
  border-radius: 10px;
  overflow: hidden;
}

.preview-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-actions {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 8px;
  background: rgba(0,0,0,0.7);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.preview-item:hover .preview-actions {
  opacity: 1;
}

.action-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s ease;
}

.action-btn:hover:not(:disabled) {
  background: #e67e22;
  color: #fff;
}

.action-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.action-btn.delete:hover {
  background: #e74c3c;
}

.cover-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 4px 10px;
  background: #e67e22;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  border-radius: 4px;
}

/* 编辑器工具栏 */
.editor-toolbar {
  display: flex;
  gap: 8px;
  padding: 10px 15px;
  background: #fafafa;
  border: 2px solid #2c1810;
  border-bottom: none;
  border-radius: 10px 10px 0 0;
}

.toolbar-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 2px solid #2c1810;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  color: #2c1810;
  transition: all 0.2s ease;
}

.toolbar-btn:hover {
  background: #e67e22;
  border-color: #e67e22;
  color: #fff;
}

.content-textarea {
  width: 100%;
  padding: 20px;
  font-size: 15px;
  line-height: 1.8;
  border: 2px solid #2c1810;
  border-radius: 0 0 10px 10px;
  background: #fff;
  color: #2c1810;
  resize: vertical;
  min-height: 300px;
  font-family: inherit;
}

.content-textarea:focus {
  outline: none;
  border-color: #e67e22;
}

.content-textarea::placeholder {
  color: #aaa;
}

/* 表单按钮 */
.form-actions {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 50px;
  padding-top: 30px;
  border-top: 2px dashed #ddd;
}

.btn {
  padding: 14px 36px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 30px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-primary {
  background: #e67e22;
  color: #fff;
  border: 3px solid #2c1810;
  box-shadow: 4px 4px 0 #2c1810;
}

.btn-primary:hover:not(:disabled) {
  background: #d35400;
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0 #2c1810;
}

.btn-primary:active:not(:disabled) {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0 #2c1810;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background: #fff;
  color: #2c1810;
  border: 3px solid #2c1810;
  box-shadow: 4px 4px 0 rgba(44, 24, 16, 0.2);
}

.btn-secondary:hover {
  background: #f5f5f5;
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0 rgba(44, 24, 16, 0.2);
}

.loading-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid #fff;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 提示区域 */
.tips-section {
  background: #fff;
  border: 2px solid #2c1810;
  border-radius: 16px;
  padding: 30px 35px;
}

.tips-title {
  font-size: 18px;
  font-weight: 600;
  color: #2c1810;
  margin-bottom: 15px;
}

.tips-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.tips-list li {
  position: relative;
  padding-left: 20px;
  margin-bottom: 10px;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.tips-list li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: #e67e22;
  font-weight: bold;
  font-size: 18px;
  line-height: 1.3;
}

/* 响应式 */
@media (max-width: 768px) {
  .post-create-container {
    padding: 20px 0 60px;
  }
  
  .page-title {
    font-size: 28px;
  }
  
  .post-form-wrapper {
    padding: 25px;
  }
  
  .category-options {
    gap: 8px;
  }
  
  .category-btn {
    padding: 8px 16px;
    font-size: 13px;
  }
  
  .form-actions {
    flex-direction: column;
    gap: 12px;
  }
  
  .btn {
    width: 100%;
    justify-content: center;
  }
  
  .image-preview-list {
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
  }
}
</style>
