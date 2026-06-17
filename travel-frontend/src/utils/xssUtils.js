/**
 * XSS防护工具类
 * 用于过滤和清理用户输入，防止XSS攻击
 */

// 定义危险的HTML标签模式
const XSS_PATTERNS = [
  // 脚本标签
  /<script[^>]*>[\s\S]*?<\/script>/gi,
  // 事件处理器
  /on\w+\s*=\s*['"]?[^'"\s>]*/gi,
  // JavaScript伪协议
  /javascript:/gi,
  // VBScript伪协议
  /vbscript:/gi,
  // 数据URI
  /data:[^;]*;base64,/gi,
  // iframe标签
  /<iframe[^>]*>[\s\S]*?<\/iframe>/gi,
  // object标签
  /<object[^>]*>[\s\S]*?<\/object>/gi,
  // embed标签
  /<embed[^>]*>[\s\S]*?<\/embed>/gi,
  // form标签
  /<form[^>]*>[\s\S]*?<\/form>/gi,
  // input标签
  /<input[^>]*>/gi,
  // style标签
  /<style[^>]*>[\s\S]*?<\/style>/gi,
  // 表达式
  /expression\s*\([^)]*\)/gi,
  // 背景属性
  /background-image:/gi,
  // 行为属性
  /behavior:/gi,
  // 绑定属性
  /binding:/gi
]

/**
 * 清理HTML内容，移除危险的标签和属性
 * @param {string} content - 原始内容
 * @returns {string} 清理后的安全内容
 */
export function cleanHtml(content) {
  if (!content || typeof content !== 'string') {
    return content
  }

  let cleaned = content

  // 应用所有XSS过滤模式
  XSS_PATTERNS.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '')
  })

  // 转义特殊字符
  cleaned = escapeHtml(cleaned)

  return cleaned
}

/**
 * 转义HTML特殊字符
 * @param {string} content - 原始内容
 * @returns {string} 转义后的内容
 */
export function escapeHtml(content) {
  if (!content || typeof content !== 'string') {
    return content
  }

  const htmlEscapes = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;'
  }

  return content.replace(/[&<>"'\/]/g, char => htmlEscapes[char] || char)
}

/**
 * 检查内容是否包含XSS攻击
 * @param {string} content - 待检查的内容
 * @returns {boolean} true表示包含XSS攻击，false表示安全
 */
export function containsXss(content) {
  if (!content || typeof content !== 'string') {
    return false
  }

  return XSS_PATTERNS.some(pattern => pattern.test(content))
}

/**
 * 清理评论内容
 * @param {string} content - 原始评论内容
 * @returns {string} 清理后的安全内容
 */
export function cleanCommentContent(content) {
  if (!content || typeof content !== 'string') {
    return content
  }

  // 首先进行HTML转义
  let cleaned = escapeHtml(content)

  // 移除多余的空白字符
  cleaned = cleaned.replace(/\s+/g, ' ').trim()

  // 限制长度（防止DoS攻击）
  if (cleaned.length > 2000) {
    cleaned = cleaned.substring(0, 2000)
  }

  return cleaned
}

/**
 * 验证评论内容
 * @param {string} content - 评论内容
 * @returns {Object} 验证结果 {valid: boolean, message: string}
 */
export function validateCommentContent(content) {
  if (!content || content.trim() === '') {
    return { valid: false, message: '评论内容不能为空' }
  }

  if (content.length > 2000) {
    return { valid: false, message: '评论内容不能超过2000个字符' }
  }

  if (containsXss(content)) {
    return { valid: false, message: '评论内容包含非法字符，请重新输入' }
  }

  return { valid: true, message: '' }
}

/**
 * 安全地显示HTML内容（用于评论展示）
 * @param {string} content - 原始内容
 * @returns {string} 安全的内容
 */
export function safeHtml(content) {
  if (!content || typeof content !== 'string') {
    return content
  }

  // 对于展示的内容，我们只进行HTML转义，不进行过滤
  // 这样可以保留用户输入的格式，同时防止XSS攻击
  return escapeHtml(content)
}

export default {
  cleanHtml,
  escapeHtml,
  containsXss,
  cleanCommentContent,
  validateCommentContent,
  safeHtml
}
