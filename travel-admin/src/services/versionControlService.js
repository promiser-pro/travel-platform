// 版本控制服务
import { storage } from '../utils';

class VersionControlService {
  constructor() {
    this.versionHistory = [];
    this.currentVersion = null;
    this.maxHistorySize = 50;
    this.versionPrefix = 'sync-system-v';
  }

  // 初始化版本控制服务
  init() {
    this.loadVersionHistory();
    this.getCurrentVersion();
  }

  // 加载版本历史
  loadVersionHistory() {
    try {
      const history = storage.get('versionHistory');
      if (history) {
        this.versionHistory = history;
      }
    } catch (error) {
      console.error('加载版本历史失败:', error);
      this.versionHistory = [];
    }
  }

  // 保存版本历史
  saveVersionHistory() {
    try {
      storage.set('versionHistory', this.versionHistory);
    } catch (error) {
      console.error('保存版本历史失败:', error);
    }
  }

  // 获取当前版本
  getCurrentVersion() {
    try {
      const version = storage.get('currentVersion');
      if (version) {
        this.currentVersion = version;
      } else {
        // 如果没有当前版本，创建初始版本
        this.createVersion('初始版本');
      }
    } catch (error) {
      console.error('获取当前版本失败:', error);
      this.createVersion('初始版本');
    }
  }

  // 保存当前版本
  saveCurrentVersion(version) {
    try {
      storage.set('currentVersion', version);
      this.currentVersion = version;
    } catch (error) {
      console.error('保存当前版本失败:', error);
    }
  }

  // 创建新版本
  createVersion(description) {
    const version = {
      id: this.generateVersionId(),
      version: this.generateVersionNumber(),
      description: description,
      timestamp: new Date().toISOString(),
      changes: [],
      dataSnapshot: this.createDataSnapshot()
    };

    this.versionHistory.push(version);
    // 限制历史记录大小
    if (this.versionHistory.length > this.maxHistorySize) {
      this.versionHistory.shift();
    }

    this.saveVersionHistory();
    this.saveCurrentVersion(version);

    console.log(`创建新版本: ${version.version} - ${description}`);
    return version;
  }

  // 生成版本ID
  generateVersionId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // 生成版本号
  generateVersionNumber() {
    const lastVersion = this.versionHistory[this.versionHistory.length - 1];
    if (lastVersion) {
      const parts = lastVersion.version.split('.');
      let major = parseInt(parts[0]) || 1;
      let minor = parseInt(parts[1]) || 0;
      let patch = parseInt(parts[2]) || 0;

      patch++;
      if (patch > 9) {
        patch = 0;
        minor++;
        if (minor > 9) {
          minor = 0;
          major++;
        }
      }

      return `${major}.${minor}.${patch}`;
    } else {
      return '1.0.0';
    }
  }

  // 创建数据快照
  createDataSnapshot() {
    try {
      return {
        userInfo: storage.get('userInfo'),
        scenicList: storage.get('scenicList'),
        orderList: storage.get('orderList'),
        hotelList: storage.get('hotelList'),
        routeList: storage.get('routeList'),
        commentList: storage.get('commentList'),
        lastSyncTime: storage.get('lastSyncTime'),
        monitoringData: storage.get('monitoringData'),
        errorHistory: storage.get('errorHistory')
      };
    } catch (error) {
      console.error('创建数据快照失败:', error);
      return {};
    }
  }

  // 记录版本变更
  recordChange(changeType, description, details = {}) {
    if (this.currentVersion) {
      const change = {
        id: this.generateVersionId(),
        type: changeType,
        description: description,
        details: details,
        timestamp: new Date().toISOString()
      };

      const versionIndex = this.versionHistory.findIndex(v => v.id === this.currentVersion.id);
      if (versionIndex !== -1) {
        this.versionHistory[versionIndex].changes.push(change);
        this.saveVersionHistory();
        this.saveCurrentVersion(this.versionHistory[versionIndex]);
      }
    }
  }

  // 获取版本历史
  getVersionHistory() {
    return this.versionHistory;
  }

  // 获取版本详情
  getVersionById(versionId) {
    return this.versionHistory.find(version => version.id === versionId);
  }

  // 回滚到指定版本
  async rollbackToVersion(versionId) {
    const version = this.getVersionById(versionId);
    if (!version) {
      throw new Error('版本不存在');
    }

    try {
      console.log(`开始回滚到版本: ${version.version} - ${version.description}`);

      // 恢复数据快照
      if (version.dataSnapshot) {
        Object.entries(version.dataSnapshot).forEach(([key, value]) => {
          if (value !== undefined) {
            storage.set(key, value);
          }
        });
      }

      // 更新当前版本
      this.saveCurrentVersion(version);

      console.log(`回滚完成: ${version.version} - ${version.description}`);
      return version;
    } catch (error) {
      console.error('回滚版本失败:', error);
      throw error;
    }
  }

  // 比较版本差异
  compareVersions(versionId1, versionId2) {
    const version1 = this.getVersionById(versionId1);
    const version2 = this.getVersionById(versionId2);

    if (!version1 || !version2) {
      throw new Error('版本不存在');
    }

    // 这里可以实现更复杂的差异比较逻辑
    return {
      version1: version1.version,
      version2: version2.version,
      changesInVersion1: version1.changes.length,
      changesInVersion2: version2.changes.length,
      timestampDiff: new Date(version2.timestamp) - new Date(version1.timestamp)
    };
  }

  // 导出版本历史
  exportVersionHistory() {
    const data = {
      versionHistory: this.versionHistory,
      currentVersion: this.currentVersion,
      exportTime: new Date().toISOString()
    };
    return JSON.stringify(data, null, 2);
  }

  // 导入版本历史
  importVersionHistory(jsonData) {
    try {
      const data = JSON.parse(jsonData);
      if (data.versionHistory) {
        this.versionHistory = data.versionHistory;
        this.saveVersionHistory();
      }
      if (data.currentVersion) {
        this.saveCurrentVersion(data.currentVersion);
      }
      console.log('版本历史导入成功');
    } catch (error) {
      console.error('版本历史导入失败:', error);
      throw error;
    }
  }

  // 清理旧版本
  cleanupOldVersions(keepCount = 10) {
    if (this.versionHistory.length > keepCount) {
      const removedVersions = this.versionHistory.splice(0, this.versionHistory.length - keepCount);
      this.saveVersionHistory();
      console.log(`清理了 ${removedVersions.length} 个旧版本，保留 ${keepCount} 个版本`);
      return removedVersions;
    }
    return [];
  }

  // 生成版本报告
  generateVersionReport() {
    const report = {
      summary: {
        totalVersions: this.versionHistory.length,
        currentVersion: this.currentVersion ? this.currentVersion.version : '无',
        oldestVersion: this.versionHistory[0] ? this.versionHistory[0].version : '无',
        newestVersion: this.versionHistory[this.versionHistory.length - 1] ? this.versionHistory[this.versionHistory.length - 1].version : '无',
        exportTime: new Date().toISOString()
      },
      versions: this.versionHistory.map(version => ({
        version: version.version,
        description: version.description,
        timestamp: version.timestamp,
        changeCount: version.changes.length
      }))
    };
    return report;
  }
}

// 导出单例
export const versionControlService = new VersionControlService();
export default versionControlService;