// 用户实体类
class User {
  constructor(id, username, email, phone, avatar = '', vip = false) {
    this.id = id;
    this.username = username;
    this.email = email;
    this.phone = phone;
    this.avatar = avatar;
    this.vip = vip;
    this.nickname = '';
    this.bio = '';
    this.gender = '';
    this.birthday = '';
    this.notification = true;
    this.emailSubscribe = false;
    this.darkMode = false;
    this.language = 'zh-CN';
    this.currency = 'CNY';
    this.stats = {
      orders: 0,
      favorites: 0,
      reviews: 0,
      points: 0
    };
  }

  // Getter方法
  getId() {
    return this.id;
  }

  getUsername() {
    return this.username;
  }

  getEmail() {
    return this.email;
  }

  getPhone() {
    return this.phone;
  }

  getAvatar() {
    return this.avatar;
  }

  isVip() {
    return this.vip;
  }

  getNickname() {
    return this.nickname;
  }

  getBio() {
    return this.bio;
  }

  getGender() {
    return this.gender;
  }

  getBirthday() {
    return this.birthday;
  }

  getNotification() {
    return this.notification;
  }

  getEmailSubscribe() {
    return this.emailSubscribe;
  }

  getDarkMode() {
    return this.darkMode;
  }

  getLanguage() {
    return this.language;
  }

  getCurrency() {
    return this.currency;
  }

  getStats() {
    return this.stats;
  }

  // Setter方法
  setUsername(username) {
    this.username = username;
  }

  setEmail(email) {
    this.email = email;
  }

  setPhone(phone) {
    this.phone = phone;
  }

  setAvatar(avatar) {
    this.avatar = avatar;
  }

  setVip(vip) {
    this.vip = vip;
  }

  setNickname(nickname) {
    this.nickname = nickname;
  }

  setBio(bio) {
    this.bio = bio;
  }

  setGender(gender) {
    this.gender = gender;
  }

  setBirthday(birthday) {
    this.birthday = birthday;
  }

  setNotification(notification) {
    this.notification = notification;
  }

  setEmailSubscribe(emailSubscribe) {
    this.emailSubscribe = emailSubscribe;
  }

  setDarkMode(darkMode) {
    this.darkMode = darkMode;
  }

  setLanguage(language) {
    this.language = language;
  }

  setCurrency(currency) {
    this.currency = currency;
  }

  setStats(stats) {
    this.stats = stats;
  }

  // 更新统计信息
  updateStats(stats) {
    this.stats = { ...this.stats, ...stats };
  }

  // 保存用户数据到localStorage
  save() {
    try {
      localStorage.setItem('user', JSON.stringify(this.toJSON()));
      return true;
    } catch (error) {
      console.error('保存用户数据失败:', error);
      return false;
    }
  }

  // 从localStorage加载用户数据
  static load() {
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        const parsedData = JSON.parse(userData);
        return User.fromJSON(parsedData);
      }
      return null;
    } catch (error) {
      console.error('加载用户数据失败:', error);
      return null;
    }
  }

  // 从JSON创建用户实例
  static fromJSON(json) {
    const user = new User(
      json.id || 1,
      json.username || 'user',
      json.email || 'user@example.com',
      json.phone || '',
      json.avatar || '',
      json.vip || false
    );
    
    user.nickname = json.nickname || '';
    user.bio = json.bio || '';
    user.gender = json.gender || '';
    user.birthday = json.birthday || '';
    user.notification = json.notification !== undefined ? json.notification : true;
    user.emailSubscribe = json.emailSubscribe || false;
    user.darkMode = json.darkMode || false;
    user.language = json.language || 'zh-CN';
    user.currency = json.currency || 'CNY';
    user.stats = json.stats || {
      orders: 0,
      favorites: 0,
      reviews: 0,
      points: 0
    };
    
    return user;
  }

  // 转换为JSON对象
  toJSON() {
    return {
      id: this.id,
      username: this.username,
      email: this.email,
      phone: this.phone,
      avatar: this.avatar,
      vip: this.vip,
      nickname: this.nickname,
      bio: this.bio,
      gender: this.gender,
      birthday: this.birthday,
      notification: this.notification,
      emailSubscribe: this.emailSubscribe,
      darkMode: this.darkMode,
      language: this.language,
      currency: this.currency,
      stats: this.stats
    };
  }

  // 更新用户信息
  update(info) {
    Object.assign(this, info);
    return this.save();
  }

  // 验证用户数据
  validate() {
    const errors = {};
    
    if (!this.username) {
      errors.username = '请输入用户名';
    }
    
    if (!this.email) {
      errors.email = '请输入邮箱';
    } else if (!/^[^@]+@[^@]+\.[^@]+$/.test(this.email)) {
      errors.email = '请输入有效的邮箱地址';
    }
    
    if (!this.phone) {
      errors.phone = '请输入手机号';
    } else if (!/^1[3-9]\d{9}$/.test(this.phone)) {
      errors.phone = '请输入有效的11位手机号码';
    }
    
    return { valid: Object.keys(errors).length === 0, errors };
  }
  
  // 验证手机号码格式
  static validatePhone(phone) {
    if (!phone) {
      return { valid: false, error: '请输入手机号码' };
    } else if (!/^1[3-9]\d{9}$/.test(phone)) {
      return { valid: false, error: '请输入有效的11位手机号码' };
    }
    return { valid: true, error: null };
  }
  
  // 加密手机号码
  static encryptPhone(phone) {
    // 简单的加密实现，实际项目中应使用更安全的加密算法
    return btoa(phone);
  }
  
  // 解密手机号码
  static decryptPhone(encryptedPhone) {
    // 简单的解密实现，实际项目中应使用更安全的加密算法
    return atob(encryptedPhone);
  }
  
  // 检查手机号码唯一性
  static isPhoneUnique(phone) {
    // 模拟唯一性检查，实际项目中应调用后端API
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        return user.phone !== phone;
      }
      return true;
    } catch (error) {
      console.error('检查手机号码唯一性失败:', error);
      return true;
    }
  }
  
  // 设置手机号码
  setPhone(phone) {
    // 只有当phone不为空时才进行验证
    if (phone) {
      const validation = User.validatePhone(phone);
      if (!validation.valid) {
        throw new Error(validation.error);
      }
      
      if (!User.isPhoneUnique(phone)) {
        throw new Error('该手机号码已被使用');
      }
    }
    
    this.phone = phone;
  }
  
  // 更新手机号码
  updatePhone(phone) {
    this.setPhone(phone);
    return this.save();
  }
}

export default User;