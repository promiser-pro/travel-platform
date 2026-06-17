<template>
  <el-dialog
    v-model="dialogVisible"
    title="发布游记"
    width="800px"
    :close-on-click-modal="false"
    custom-class="post-create-dialog"
  >
    <div class="post-create-form">
      <el-form :model="postForm" :rules="rules" ref="postFormRef" label-width="80px">
        <el-form-item label="标题" prop="title">
          <el-input
            v-model="postForm.title"
            placeholder="请输入游记标题"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="分类" prop="category">
          <el-select v-model="postForm.category" placeholder="请选择游记分类">
            <el-option label="国内游" value="国内游" />
            <el-option label="国外游" value="国外游" />
            <el-option label="周边游" value="周边游" />
            <el-option label="亲子游" value="亲子游" />
            <el-option label="蜜月游" value="蜜月游" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="内容" prop="content">
          <div class="editor-container">
            <el-input
              v-model="postForm.content"
              type="textarea"
              :rows="8"
              placeholder="分享你的旅行故事..."
              maxlength="5000"
              show-word-limit
            />
            <div class="editor-toolbar">
              <el-button size="small" @click="insertImage">
                <el-icon><Picture /></el-icon> 插入图片
              </el-button>
              <el-button size="small" @click="insertLine">
                <el-icon><Operation /></el-icon> 分割线
              </el-button>
            </div>
          </div>
        </el-form-item>
        
        <el-form-item label="图片">
          <div class="image-uploader">
            <el-upload
              v-model:file-list="fileList"
              :auto-upload="false"
              :on-change="handleFileChange"
              :on-remove="handleFileRemove"
              list-type="picture-card"
              :limit="9"
              accept="image/*"
            >
              <template #default>
                <el-icon class="avatar-uploader-icon"><Plus /></el-icon>
              </template>
              <template #file="{ file }">
                <div class="image-item">
                  <img :src="file.url" class="image-preview" />
                  <div class="image-actions">
                    <el-button size="small" @click.stop="removeImage(file)" type="danger">
                      <el-icon><Delete /></el-icon>
                    </el-button>
                  </div>
                </div>
              </template>
            </el-upload>
            <div class="upload-tip">最多上传9张图片</div>
          </div>
        </el-form-item>
      </el-form>
    </div>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitting">
          发布
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'
import { Picture, Operation, Plus, Delete } from '@element-plus/icons-vue'
import { useCommunityStore } from '../../stores/communityStore'
import { ElMessage } from 'element-plus'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:visible', 'post-created'])

const dialogVisible = ref(props.visible)
const postFormRef = ref(null)
const submitting = ref(false)
const communityStore = useCommunityStore()

const postForm = ref({
  title: '',
  content: '',
  category: '',
  images: []
})

const fileList = ref([])

const rules = {
  title: [
    { required: true, message: '请输入游记标题', trigger: 'blur' },
    { min: 5, max: 100, message: '标题长度在5-100之间', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入游记内容', trigger: 'blur' },
    { min: 10, message: '内容至少10个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择游记分类', trigger: 'change' }
  ]
}

const handleFileChange = (file, fileList) => {
  // 模拟图片上传，实际项目中应该调用上传接口
  file.url = URL.createObjectURL(file.raw)
  postForm.value.images = fileList.map(f => f.url)
}

const handleFileRemove = (file, fileList) => {
  postForm.value.images = fileList.map(f => f.url)
}

const removeImage = (file) => {
  const index = fileList.value.findIndex(f => f.uid === file.uid)
  if (index > -1) {
    fileList.value.splice(index, 1)
    postForm.value.images = fileList.value.map(f => f.url)
  }
}

const insertImage = () => {
  // 这里简化处理，实际项目中应该调用图片选择器
  postForm.value.content += ' [图片] '
}

const insertLine = () => {
  postForm.value.content += '\n---\n'
}

const submitForm = async () => {
  if (!postFormRef.value) return
  
  await postFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await communityStore.createPost({
          title: postForm.value.title,
          content: postForm.value.content,
          category: postForm.value.category,
          images: postForm.value.images
        })
        
        // 显示成功提示
        ElMessage.success('发布成功，等待审核')
        
        // 重置表单
        resetForm()
        
        // 关闭弹窗
        dialogVisible.value = false
        emit('update:visible', false)
        
        // 通知父组件
        emit('post-created')
      } catch (error) {
        ElMessage.error('发布失败，请重试')
        console.error('发布游记失败:', error)
      } finally {
        submitting.value = false
      }
    }
  })
}

const resetForm = () => {
  postForm.value = {
    title: '',
    content: '',
    category: '',
    images: []
  }
  fileList.value = []
  if (postFormRef.value) {
    postFormRef.value.resetFields()
  }
}

// 监听visible属性变化
import { watch } from 'vue'
watch(() => props.visible, (newVal) => {
  dialogVisible.value = newVal
})

</script>

<style scoped>
.post-create-dialog {
  background: rgba(30, 20, 15, 0.9);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 200, 150, 0.25);
  border-radius: 24px;
}

.post-create-dialog .el-dialog__title {
  color: #fff;
  font-size: 20px;
  font-weight: 600;
}

.post-create-form {
  max-height: 600px;
  overflow-y: auto;
}

.editor-container {
  position: relative;
}

.editor-container textarea {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 200, 150, 0.3);
  border-radius: 12px;
  color: #fff;
  padding: 15px;
  resize: vertical;
}

.editor-container textarea::placeholder {
  color: rgba(255, 255, 255, 0.5);
}

.editor-toolbar {
  display: flex;
  gap: 10px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 200, 150, 0.2);
}

.image-uploader {
  margin-top: 10px;
}

.image-item {
  position: relative;
  width: 100%;
  height: 100px;
  border-radius: 8px;
  overflow: hidden;
}

.image-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-actions {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: flex-end;
  padding: 5px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.image-item:hover .image-actions {
  opacity: 1;
}

.upload-tip {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 10px;
  text-align: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 200, 150, 0.2);
}

/* 自定义滚动条 */
.post-create-form::-webkit-scrollbar {
  width: 8px;
}

.post-create-form::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
}

.post-create-form::-webkit-scrollbar-thumb {
  background: rgba(255, 200, 150, 0.5);
  border-radius: 4px;
}

.post-create-form::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 200, 150, 0.8);
}
</style>