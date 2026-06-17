// 服务注册文件
// 集中注册所有服务到服务管理器

import serviceManager from './serviceManager.js';

// 导入服务
import loggerService from './loggerService.js';
import errorService from './errorService.js';
import storageService from './storageService.js';
import apiConfigService from './apiConfig.js';
import apiHealthService from './apiHealthService.js';
import apiRateLimitService from './apiRateLimitService.js';
import requestQueueService from './requestQueueService.js';
import urlBuilderService from './urlBuilderService.js';
import dataTransformService from './dataTransformService.js';
import validationService from './validationService.js';
import authService from './authService.js';
import apiService from './api.js';
import dataClassificationService from './dataClassificationService.js';
import dataServiceFactory from './dataServiceFactory.js';
import mockDataService from './mockDataService.js';

// 注册服务
serviceManager.register('logger', loggerService);
serviceManager.register('error', errorService);
serviceManager.register('storage', storageService);
serviceManager.register('apiConfig', apiConfigService);
serviceManager.register('apiHealth', apiHealthService);
serviceManager.register('apiRateLimit', apiRateLimitService);
serviceManager.register('requestQueue', requestQueueService);
serviceManager.register('urlBuilder', urlBuilderService);
serviceManager.register('dataTransform', dataTransformService);
serviceManager.register('validation', validationService);
serviceManager.register('auth', authService);
serviceManager.register('api', apiService);
serviceManager.register('dataClassification', dataClassificationService);
serviceManager.register('dataServiceFactory', dataServiceFactory);
serviceManager.register('mockData', mockDataService);

// 导出服务管理器
export default serviceManager;

// 导出所有服务（方便直接导入）
export {
  serviceManager,
  loggerService,
  errorService,
  storageService,
  apiConfigService,
  apiHealthService,
  apiRateLimitService,
  requestQueueService,
  urlBuilderService,
  dataTransformService,
  validationService,
  authService,
  apiService,
  dataClassificationService,
  dataServiceFactory,
  mockDataService
};