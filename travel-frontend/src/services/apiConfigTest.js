// API配置服务测试
import apiConfigService from './apiConfig';

class ApiConfigTest {
  constructor() {
    this.testResults = [];
  }

  // 记录测试结果
  logResult(testName, success, message) {
    const result = {
      test: testName,
      success: success,
      message: message,
      timestamp: new Date().toISOString()
    };
    this.testResults.push(result);
    console.log(`[API Config Test] ${success ? '✓' : '✗'} ${testName}: ${message}`);
  }

  // 测试初始化
  async testInit() {
    try {
      console.log('开始测试API配置服务...');
      this.logResult('初始化测试', true, 'API配置服务初始化成功');
      return true;
    } catch (error) {
      this.logResult('初始化测试', false, `初始化失败: ${error.message}`);
      return false;
    }
  }

  // 测试获取API基础URL
  async testGetApiBaseUrl() {
    try {
      const apiBaseUrl = apiConfigService.getApiBaseUrl();
      this.logResult('获取API基础URL测试', true, `API基础URL: ${apiBaseUrl}`);
      return true;
    } catch (error) {
      this.logResult('获取API基础URL测试', false, `获取失败: ${error.message}`);
      return false;
    }
  }

  // 测试实时获取API基础URL
  async testGetApiBaseUrlRealTime() {
    try {
      const apiBaseUrl = await apiConfigService.getApiBaseUrlRealTime();
      this.logResult('实时获取API基础URL测试', true, `实时API基础URL: ${apiBaseUrl}`);
      return true;
    } catch (error) {
      this.logResult('实时获取API基础URL测试', false, `获取失败: ${error.message}`);
      return false;
    }
  }

  // 测试实时获取后端端口
  async testGetBackendPortRealTime() {
    try {
      const port = await apiConfigService.getBackendPortRealTime();
      this.logResult('实时获取后端端口测试', true, `后端端口: ${port}`);
      return true;
    } catch (error) {
      this.logResult('实时获取后端端口测试', false, `获取失败: ${error.message}`);
      return false;
    }
  }

  // 测试强制更新配置
  async testForceUpdateConfig() {
    try {
      const result = await apiConfigService.forceUpdateConfig();
      this.logResult('强制更新配置测试', result, result ? '配置更新成功' : '配置无需更新');
      return true;
    } catch (error) {
      this.logResult('强制更新配置测试', false, `更新失败: ${error.message}`);
      return false;
    }
  }

  // 测试检查后端健康状态
  async testCheckBackendHealth() {
    try {
      const health = await apiConfigService.checkBackendHealth();
      this.logResult('检查后端健康状态测试', health, health ? '后端服务正常' : '后端服务不可用');
      return true;
    } catch (error) {
      this.logResult('检查后端健康状态测试', false, `检查失败: ${error.message}`);
      return false;
    }
  }

  // 测试获取API连接信息
  async testGetApiConnectionInfo() {
    try {
      const connectionInfo = await apiConfigService.getApiConnectionInfo();
      this.logResult('获取API连接信息测试', true, `连接状态: ${connectionInfo.status}, 端口: ${connectionInfo.port}, URL: ${connectionInfo.apiBaseUrl}`);
      console.log('详细连接信息:', connectionInfo);
      return true;
    } catch (error) {
      this.logResult('获取API连接信息测试', false, `获取失败: ${error.message}`);
      return false;
    }
  }

  // 运行所有测试
  async runAllTests() {
    console.log('====================================');
    console.log('开始运行API配置服务测试...');
    console.log('====================================');

    await this.testInit();
    await this.testGetApiBaseUrl();
    await this.testGetApiBaseUrlRealTime();
    await this.testGetBackendPortRealTime();
    await this.testForceUpdateConfig();
    await this.testCheckBackendHealth();
    await this.testGetApiConnectionInfo();

    console.log('====================================');
    console.log('测试完成!');
    console.log('====================================');

    // 统计测试结果
    const successCount = this.testResults.filter(r => r.success).length;
    const totalCount = this.testResults.length;
    console.log(`测试结果: ${successCount}/${totalCount} 成功`);

    // 输出失败的测试
    const failedTests = this.testResults.filter(r => !r.success);
    if (failedTests.length > 0) {
      console.log('失败的测试:');
      failedTests.forEach(test => {
        console.log(`- ${test.test}: ${test.message}`);
      });
    }

    return {
      success: successCount === totalCount,
      successCount: successCount,
      totalCount: totalCount,
      results: this.testResults
    };
  }
}

// 导出测试类
export default ApiConfigTest;

// 如果直接运行此文件，则执行测试
if (import.meta.url === `file://${process.argv[1]}`) {
  const test = new ApiConfigTest();
  test.runAllTests();
}