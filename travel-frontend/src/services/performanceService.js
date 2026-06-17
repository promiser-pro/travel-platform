// 性能监控服务
class PerformanceService {
  constructor() {
    this.performanceData = {
      navigation: null,
      resources: [],
      userTiming: [],
      firstPaint: null,
      firstContentfulPaint: null,
      largestContentfulPaint: null,
      cumulativeLayoutShift: null,
      timeToFirstByte: null,
      domContentLoaded: null,
      load: null
    };
    this.init();
  }

  // 初始化性能监控
  init() {
    // 监听性能指标
    this.setupPerformanceObservers();
    // 监听页面加载事件
    this.setupNavigationTiming();
  }

  // 设置性能观察器
  setupPerformanceObservers() {
    // 监听LCP（最大内容绘制）
    if ('PerformanceObserver' in window) {
      // 监听最大内容绘制
      const lcpObserver = new PerformanceObserver((entries) => {
        if (Array.isArray(entries)) {
          entries.forEach((entry) => {
            if (!this.performanceData.largestContentfulPaint) {
              this.performanceData.largestContentfulPaint = entry.startTime;
              this.logPerformanceData('LCP', entry.startTime);
            }
          });
        }
      });
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });

      // 监听布局偏移
      const clsObserver = new PerformanceObserver((entries) => {
        if (Array.isArray(entries)) {
          entries.forEach((entry) => {
            if (!entry.hadRecentInput) {
              this.performanceData.cumulativeLayoutShift = 
                (this.performanceData.cumulativeLayoutShift || 0) + entry.value;
            }
          });
        }
      });
      clsObserver.observe({ type: 'layout-shift', buffered: true });

      // 监听资源加载
      const resourceObserver = new PerformanceObserver((entries) => {
        if (Array.isArray(entries)) {
          entries.forEach((entry) => {
            this.performanceData.resources.push({
              name: entry.name,
              type: entry.initiatorType,
              duration: entry.duration,
              startTime: entry.startTime,
              transferSize: entry.transferSize
            });
          });
        }
      });
      resourceObserver.observe({ type: 'resource', buffered: true });
    }
  }

  // 设置导航计时
  setupNavigationTiming() {
    window.addEventListener('load', () => {
      this.collectNavigationTiming();
      this.collectPaintMetrics();
      this.reportPerformanceData();
    });

    window.addEventListener('DOMContentLoaded', () => {
      this.performanceData.domContentLoaded = performance.now();
    });
  }

  // 收集导航计时数据
  collectNavigationTiming() {
    const navigation = performance.getEntriesByType('navigation')[0];
    if (navigation) {
      this.performanceData.navigation = navigation;
      this.performanceData.timeToFirstByte = navigation.requestStart;
      this.performanceData.load = performance.now();
    }
  }

  // 收集绘制指标
  collectPaintMetrics() {
    const paintEntries = performance.getEntriesByType('paint');
    paintEntries.forEach((entry) => {
      if (entry.name === 'first-paint') {
        this.performanceData.firstPaint = entry.startTime;
      } else if (entry.name === 'first-contentful-paint') {
        this.performanceData.firstContentfulPaint = entry.startTime;
      }
    });
  }

  // 记录性能数据
  logPerformanceData(metric, value) {
    console.log(`Performance ${metric}: ${value.toFixed(2)}ms`);
  }

  // 报告性能数据
  reportPerformanceData() {
    // 这里可以将性能数据发送到后端进行分析
    // 目前只是在控制台输出
    console.log('=== 性能监控报告 ===');
    console.log(`首屏加载时间: ${this.performanceData.load ? this.performanceData.load.toFixed(2) : 'N/A'}ms`);
    console.log(`首次绘制 (FP): ${this.performanceData.firstPaint ? this.performanceData.firstPaint.toFixed(2) : 'N/A'}ms`);
    console.log(`首次内容绘制 (FCP): ${this.performanceData.firstContentfulPaint ? this.performanceData.firstContentfulPaint.toFixed(2) : 'N/A'}ms`);
    console.log(`最大内容绘制 (LCP): ${this.performanceData.largestContentfulPaint ? this.performanceData.largestContentfulPaint.toFixed(2) : 'N/A'}ms`);
    console.log(`累积布局偏移 (CLS): ${this.performanceData.cumulativeLayoutShift ? this.performanceData.cumulativeLayoutShift.toFixed(4) : 'N/A'}`);
    console.log(`首字节时间 (TTFB): ${this.performanceData.timeToFirstByte ? this.performanceData.timeToFirstByte.toFixed(2) : 'N/A'}ms`);
    console.log(`DOM加载完成: ${this.performanceData.domContentLoaded ? this.performanceData.domContentLoaded.toFixed(2) : 'N/A'}ms`);
    console.log(`资源加载数量: ${this.performanceData.resources.length}`);
    
    // 分析资源加载情况
    const resourceTypes = {};
    this.performanceData.resources.forEach(resource => {
      resourceTypes[resource.type] = (resourceTypes[resource.type] || 0) + 1;
    });
    console.log('资源类型分布:', resourceTypes);
  }

  // 获取当前性能数据
  getPerformanceData() {
    return this.performanceData;
  }

  // 手动触发性能数据收集
  collectData() {
    this.collectNavigationTiming();
    this.collectPaintMetrics();
    this.reportPerformanceData();
  }

  // 测量特定操作的执行时间
  measureOperation(name, callback) {
    const start = performance.now();
    const result = callback();
    const end = performance.now();
    const duration = end - start;
    this.logPerformanceData(name, duration);
    return result;
  }
}

const performanceService = new PerformanceService();
export default performanceService;