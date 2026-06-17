// 本地存储工具函数

/**
 * 存储数据到localStorage
 * @param {string} key - 存储键名
 * @param {any} value - 存储值
 */
export const setLocalStorage = (key, value) => {
  try {
    const serializedValue = JSON.stringify(value);
    localStorage.setItem(key, serializedValue);
  } catch (error) {
    console.error('Error setting localStorage:', error);
  }
};

/**
 * 从localStorage获取数据
 * @param {string} key - 存储键名
 * @param {any} defaultValue - 默认值，当存储不存在时返回
 * @returns {any} 存储的值或默认值
 */
export const getLocalStorage = (key, defaultValue = null) => {
  try {
    const serializedValue = localStorage.getItem(key);
    if (serializedValue === null) {
      return defaultValue;
    }
    return JSON.parse(serializedValue);
  } catch (error) {
    console.error('Error getting localStorage:', error);
    return defaultValue;
  }
};

/**
 * 从localStorage删除数据
 * @param {string} key - 存储键名
 */
export const removeLocalStorage = (key) => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Error removing localStorage:', error);
  }
};

/**
 * 清空localStorage
 */
export const clearLocalStorage = () => {
  try {
    localStorage.clear();
  } catch (error) {
    console.error('Error clearing localStorage:', error);
  }
};

/**
 * 存储数据到sessionStorage
 * @param {string} key - 存储键名
 * @param {any} value - 存储值
 */
export const setSessionStorage = (key, value) => {
  try {
    const serializedValue = JSON.stringify(value);
    sessionStorage.setItem(key, serializedValue);
  } catch (error) {
    console.error('Error setting sessionStorage:', error);
  }
};

/**
 * 从sessionStorage获取数据
 * @param {string} key - 存储键名
 * @param {any} defaultValue - 默认值，当存储不存在时返回
 * @returns {any} 存储的值或默认值
 */
export const getSessionStorage = (key, defaultValue = null) => {
  try {
    const serializedValue = sessionStorage.getItem(key);
    if (serializedValue === null) {
      return defaultValue;
    }
    return JSON.parse(serializedValue);
  } catch (error) {
    console.error('Error getting sessionStorage:', error);
    return defaultValue;
  }
};

/**
 * 从sessionStorage删除数据
 * @param {string} key - 存储键名
 */
export const removeSessionStorage = (key) => {
  try {
    sessionStorage.removeItem(key);
  } catch (error) {
    console.error('Error removing sessionStorage:', error);
  }
};

/**
 * 清空sessionStorage
 */
export const clearSessionStorage = () => {
  try {
    sessionStorage.clear();
  } catch (error) {
    console.error('Error clearing sessionStorage:', error);
  }
};