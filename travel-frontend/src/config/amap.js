const AMAP_CONFIG = {
  key: import.meta.env.VITE_AMAP_KEY || '',
  secret: import.meta.env.VITE_AMAP_SECRET || '',
  securityJsCode: import.meta.env.VITE_AMAP_SECURITY_JS_CODE || '',
  
  validateKey() {
    if (!this.key || this.key === 'your_amap_key_here') {
      console.warn('高德地图API密钥未配置，请检查.env.amap文件');
      return false;
    }
    return true;
  },
  
  isConfigured() {
    return this.key && this.key !== 'your_amap_key_here';
  }
};

export default AMAP_CONFIG;
