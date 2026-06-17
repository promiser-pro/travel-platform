<template>
  <div class="api-fetch-container">
    <h1>API 获取</h1>
    
    <!-- API 连接信息 -->
    <div class="api-info-card">
      <h2>API 连接状态</h2>
      <div class="api-status" :class="connectionInfo.status">
        <span class="status-indicator"></span>
        <span>{{ connectionInfo.status === 'connected' ? '已连接' : connectionInfo.status === 'disconnected' ? '未连接' : '错误' }}</span>
      </div>
      <div class="api-details">
        <p><strong>后端端口:</strong> {{ connectionInfo.port }}</p>
        <p><strong>API 基础 URL:</strong> {{ connectionInfo.apiBaseUrl }}</p>
        <p><strong>最后更新时间:</strong> {{ formatTime(connectionInfo.lastUpdated) }}</p>
        <p v-if="connectionInfo.error" class="error-message"><strong>错误信息:</strong> {{ connectionInfo.error }}</p>
      </div>
      <el-button type="primary" @click="refreshConnectionInfo" :loading="loading">
        刷新连接信息
      </el-button>
    </div>

    <!-- API 测试 -->
    <div class="api-test-card">
      <h2>API 测试</h2>
      <el-form :model="testForm" label-width="100px">
        <el-form-item label="API 路径">
          <el-input v-model="testForm.apiPath" placeholder="例如: /scenic-spot/list"></el-input>
        </el-form-item>
        <el-form-item label="请求方法">
          <el-select v-model="testForm.method" placeholder="选择请求方法">
            <el-option label="GET" value="GET"></el-option>
            <el-option label="POST" value="POST"></el-option>
            <el-option label="PUT" value="PUT"></el-option>
            <el-option label="DELETE" value="DELETE"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="请求参数">
          <el-input type="textarea" v-model="testForm.params" placeholder="JSON 格式，例如: {page: 1, size: 10}"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="testApi" :loading="testLoading">
            测试 API
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 测试结果 -->
      <div v-if="testResult" class="test-result">
        <h3>测试结果</h3>
        <div class="result-header">
          <span><strong>状态码:</strong> {{ testResult.status }}</span>
          <span><strong>响应时间:</strong> {{ testResult.responseTime }}ms</span>
          <span :class="['status-badge', testResult.success ? 'success' : 'error']">
            {{ testResult.success ? '成功' : '失败' }}
          </span>
        </div>
        <div class="result-body">
          <h4>响应数据:</h4>
          <pre>{{ formattedResponse }}</pre>
        </div>
      </div>
    </div>

    <!-- 动态配置 -->
    <div class="api-config-card">
      <h2>动态配置</h2>
      <el-form :model="configForm" label-width="100px">
        <el-form-item label="后端端口">
          <el-input-number v-model="configForm.port" :min="1" :max="65535"></el-input-number>
        </el-form-item>
        <el-form-item label="API 基础 URL">
          <el-input v-model="configForm.apiBaseUrl" placeholder="例如: http://localhost:8080/api"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="updateConfig">
            更新配置
          </el-button>
          <el-button @click="resetConfig">
            重置为默认配置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 配置历史 -->
    <div class="config-history-card">
      <h2>配置历史</h2>
      <el-table :data="configHistory" style="width: 100%">
        <el-table-column prop="time" label="时间" width="200"></el-table-column>
        <el-table-column prop="port" label="端口"></el-table-column>
        <el-table-column prop="apiBaseUrl" label="API URL" width="300"></el-table-column>
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <span :class="['status-badge', scope.row.status === 'success' ? 'success' : 'error']">
              {{ scope.row.status === 'success' ? '成功' : '失败' }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import apiConfigService from '../services/apiConfig.js';

export default {
  name: 'ApiFetch',
  data() {
    return {
      connectionInfo: {
        health: false,
        port: 8080,
        apiBaseUrl: 'http://localhost:8080/api',
        lastUpdated: new Date().toISOString(),
        status: 'disconnected'
      },
      loading: false,
      testForm: {
        apiPath: '/scenic-spot/list',
        method: 'GET',
        params: '{}'
      },
      testResult: null,
      testLoading: false,
      configForm: {
        port: 8080,
        apiBaseUrl: 'http://localhost:8080/api'
      },
      configHistory: []
    };
  },
  computed: {
    formattedResponse() {
      if (!this.testResult || !this.testResult.data) return '';
      try {
        return JSON.stringify(this.testResult.data, null, 2);
      } catch (e) {
        return String(this.testResult.data);
      }
    }
  },
  mounted() {
    this.fetchConnectionInfo();
    this.loadConfigHistory();
  },
  methods: {
    async fetchConnectionInfo() {
      this.loading = true;
      try {
        const info = await apiConfigService.getApiConnectionInfo();
        this.connectionInfo = info;
        this.configForm.port = info.port;
        this.configForm.apiBaseUrl = info.apiBaseUrl;
      } catch (error) {
        console.error('获取连接信息失败:', error);
      } finally {
        this.loading = false;
      }
    },

    refreshConnectionInfo() {
      this.fetchConnectionInfo();
    },

    async testApi() {
      this.testLoading = true;
      this.testResult = null;
      
      try {
        const apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
        let fullUrl = apiBaseUrl + this.testForm.apiPath;
        const startTime = Date.now();
        
        let params = {};
        try {
          params = JSON.parse(this.testForm.params);
        } catch (e) {
          params = {};
        }

        const options = {
          method: this.testForm.method,
          headers: {
            'Content-Type': 'application/json'
          }
        };

        if (this.testForm.method !== 'GET' && Object.keys(params).length > 0) {
          options.body = JSON.stringify(params);
        } else if (this.testForm.method === 'GET' && Object.keys(params).length > 0) {
          const queryString = new URLSearchParams(params).toString();
          const separator = fullUrl.includes('?') ? '&' : '?';
          fullUrl += separator + queryString;
        }

        // 添加超时处理
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);
        options.signal = controller.signal;

        const response = await fetch(fullUrl, options);
        clearTimeout(timeoutId);
        
        const endTime = Date.now();
        const responseTime = endTime - startTime;

        let data;
        try {
          data = await response.json();
        } catch (e) {
          data = await response.text();
        }

        this.testResult = {
          status: response.status,
          success: response.ok,
          data: data,
          responseTime: responseTime
        };
      } catch (error) {
        this.testResult = {
          status: 0,
          success: false,
          data: { error: error.message },
          responseTime: 0
        };
      } finally {
        this.testLoading = false;
      }
    },

    async updateConfig() {
      try {
        const success = await apiConfigService.updateBackendConfig({
          port: this.configForm.port
        });
        
        if (success) {
          this.$message.success('配置更新成功');
          this.addToConfigHistory('success');
          await this.fetchConnectionInfo();
        } else {
          this.$message.error('配置更新失败');
          this.addToConfigHistory('error');
        }
      } catch (error) {
        this.$message.error('配置更新失败: ' + error.message);
        this.addToConfigHistory('error');
      }
    },

    async resetConfig() {
      try {
        const success = apiConfigService.resetToDefault();
        if (success) {
          this.$message.success('配置已重置为默认值');
          this.addToConfigHistory('success');
          await this.fetchConnectionInfo();
        } else {
          this.$message.error('重置配置失败');
        }
      } catch (error) {
        this.$message.error('重置配置失败: ' + error.message);
      }
    },

    addToConfigHistory(status) {
      const historyItem = {
        time: this.formatTime(new Date().toISOString()),
        port: this.configForm.port,
        apiBaseUrl: this.configForm.apiBaseUrl,
        status: status
      };
      this.configHistory.unshift(historyItem);
      // 只保留最近10条历史记录
      if (this.configHistory.length > 10) {
        this.configHistory = this.configHistory.slice(0, 10);
      }
      // 保存到localStorage
      localStorage.setItem('apiConfigHistory', JSON.stringify(this.configHistory));
    },

    loadConfigHistory() {
      try {
        const history = localStorage.getItem('apiConfigHistory');
        if (history) {
          this.configHistory = JSON.parse(history);
        }
      } catch (error) {
        console.error('加载配置历史失败:', error);
      }
    },

    formatTime(timeString) {
      try {
        const date = new Date(timeString);
        return date.toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
      } catch (e) {
        return timeString;
      }
    }
  }
};
</script>

<style scoped>
.api-fetch-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

h1 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.api-info-card,
.api-test-card,
.api-config-card,
.config-history-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 20px;
}

h2 {
  margin-bottom: 20px;
  color: #333;
  font-size: 18px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 10px;
}

.api-status {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: bold;
}

.status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-right: 10px;
}

.api-status.connected .status-indicator {
  background-color: #67c23a;
}

.api-status.disconnected .status-indicator {
  background-color: #e6a23c;
}

.api-status.error .status-indicator {
  background-color: #f56c6c;
}

.api-status.connected {
  color: #67c23a;
}

.api-status.disconnected {
  color: #e6a23c;
}

.api-status.error {
  color: #f56c6c;
}

.api-details {
  margin-bottom: 20px;
}

.api-details p {
  margin: 10px 0;
  line-height: 1.5;
}

.error-message {
  color: #f56c6c;
  background-color: #fef0f0;
  padding: 10px;
  border-radius: 4px;
  margin-top: 10px;
}

.test-result {
  margin-top: 20px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e4e7ed;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: bold;
}

.status-badge.success {
  background-color: #f0f9eb;
  color: #67c23a;
}

.status-badge.error {
  background-color: #fef0f0;
  color: #f56c6c;
}

.result-body pre {
  background-color: #fff;
  padding: 15px;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
  overflow-x: auto;
  white-space: pre-wrap;
  font-family: 'Courier New', Courier, monospace;
  font-size: 14px;
  line-height: 1.5;
}

.config-history-card {
  margin-top: 30px;
}

.el-table {
  margin-top: 20px;
}
</style>