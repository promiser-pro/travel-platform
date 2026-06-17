/**
 * 订单状态常量定义
 */
export const ORDER_STATUS = {
  PENDING: 'pending',
  ACTIVE: 'active',
  ONGOING: 'ongoing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REFUND: 'refund',
  PENDING_CONFIRM: 'pending_confirm',
  CONFIRMED: 'confirmed',
  REFUNDING: 'refunding',
  // 后端中文状态
  待支付: '待支付',
  已支付: '已支付',
  出行中: '出行中',
  已完成: '已完成',
  已取消: '已取消',
  已退款: '已退款'
}

/**
 * 状态文本映射
 */
export const STATUS_TEXT_MAP = {
  [ORDER_STATUS.PENDING]: '待支付',
  [ORDER_STATUS.ACTIVE]: '出行中',
  [ORDER_STATUS.ONGOING]: '出行中',
  [ORDER_STATUS.COMPLETED]: '已完成',
  [ORDER_STATUS.CANCELLED]: '已取消',
  [ORDER_STATUS.REFUND]: '退款/售后',
  [ORDER_STATUS.PENDING_CONFIRM]: '待确认',
  [ORDER_STATUS.CONFIRMED]: '出行中',
  [ORDER_STATUS.REFUNDING]: '退款中',
  // 后端中文状态映射
  [ORDER_STATUS.待支付]: '待支付',
  [ORDER_STATUS.已支付]: '出行中',
  [ORDER_STATUS.出行中]: '出行中',
  [ORDER_STATUS.已完成]: '已完成',
  [ORDER_STATUS.已取消]: '已取消',
  [ORDER_STATUS.已退款]: '已退款'
}

/**
 * 状态样式类映射
 */
export const STATUS_CLASS_MAP = {
  [ORDER_STATUS.PENDING]: 'order-status-pending',
  [ORDER_STATUS.ACTIVE]: 'order-status-ongoing',
  [ORDER_STATUS.ONGOING]: 'order-status-ongoing',
  [ORDER_STATUS.COMPLETED]: 'order-status-completed',
  [ORDER_STATUS.CANCELLED]: 'order-status-cancelled',
  [ORDER_STATUS.REFUND]: 'order-status-refund',
  [ORDER_STATUS.PENDING_CONFIRM]: 'order-status-pending',
  [ORDER_STATUS.CONFIRMED]: 'order-status-ongoing',
  [ORDER_STATUS.REFUNDING]: 'order-status-refund',
  // 后端中文状态映射
  [ORDER_STATUS.待支付]: 'order-status-pending',
  [ORDER_STATUS.已支付]: 'order-status-ongoing',
  [ORDER_STATUS.出行中]: 'order-status-ongoing',
  [ORDER_STATUS.已完成]: 'order-status-completed',
  [ORDER_STATUS.已取消]: 'order-status-cancelled',
  [ORDER_STATUS.已退款]: 'order-status-refund'
}

/**
 * Element UI 标签类型映射
 */
export const STATUS_TAG_TYPE_MAP = {
  [ORDER_STATUS.PENDING]: 'warning',
  [ORDER_STATUS.ACTIVE]: 'primary',
  [ORDER_STATUS.ONGOING]: 'primary',
  [ORDER_STATUS.COMPLETED]: 'success',
  [ORDER_STATUS.CANCELLED]: 'danger',
  [ORDER_STATUS.REFUND]: 'info',
  [ORDER_STATUS.PENDING_CONFIRM]: 'warning',
  [ORDER_STATUS.CONFIRMED]: 'primary',
  [ORDER_STATUS.REFUNDING]: 'warning',
  // 后端中文状态映射
  [ORDER_STATUS.待支付]: 'warning',
  [ORDER_STATUS.已支付]: 'primary',
  [ORDER_STATUS.出行中]: 'primary',
  [ORDER_STATUS.已完成]: 'success',
  [ORDER_STATUS.已取消]: 'danger',
  [ORDER_STATUS.已退款]: 'info'
}

/**
 * 获取状态文本
 * @param {string} status - 状态值
 * @returns {string} 状态文本
 */
export function getStatusText(status) {
  return STATUS_TEXT_MAP[status] || status
}

/**
 * 获取状态样式类
 * @param {string} status - 状态值
 * @returns {string} 状态样式类
 */
export function getStatusClass(status) {
  return STATUS_CLASS_MAP[status] || ''
}

/**
 * 获取Element UI标签类型
 * @param {string} status - 状态值
 * @returns {string} 标签类型
 */
export function getStatusTagType(status) {
  return STATUS_TAG_TYPE_MAP[status] || ''
}

/**
 * 判断是否为待支付状态
 * @param {string} status - 状态值
 * @returns {boolean}
 */
export function isPendingStatus(status) {
  return status === ORDER_STATUS.PENDING || status === ORDER_STATUS.待支付
}

/**
 * 判断是否为进行中状态（已支付、出行中）
 * @param {string} status - 状态值
 * @returns {boolean}
 */
export function isOngoingStatus(status) {
  return [
    ORDER_STATUS.ACTIVE,
    ORDER_STATUS.ONGOING,
    ORDER_STATUS.CONFIRMED,
    ORDER_STATUS.已支付,
    ORDER_STATUS.出行中
  ].includes(status)
}

/**
 * 判断是否为已完成状态
 * @param {string} status - 状态值
 * @returns {boolean}
 */
export function isCompletedStatus(status) {
  return status === ORDER_STATUS.COMPLETED || status === ORDER_STATUS.已完成
}

/**
 * 判断是否为已取消状态
 * @param {string} status - 状态值
 * @returns {boolean}
 */
export function isCancelledStatus(status) {
  return status === ORDER_STATUS.CANCELLED || status === ORDER_STATUS.已取消
}

/**
 * 判断是否为退款相关状态
 * @param {string} status - 状态值
 * @returns {boolean}
 */
export function isRefundStatus(status) {
  return [
    ORDER_STATUS.REFUND,
    ORDER_STATUS.REFUNDING,
    ORDER_STATUS.已退款
  ].includes(status)
}

/**
 * 判断订单是否可以取消
 * @param {string} status - 状态值
 * @returns {boolean}
 */
export function canCancelOrder(status) {
  return isPendingStatus(status)
}

/**
 * 判断订单是否可以支付
 * @param {string} status - 状态值
 * @returns {boolean}
 */
export function canPayOrder(status) {
  return isPendingStatus(status)
}

/**
 * 判断订单是否可以评价
 * @param {string} status - 状态值
 * @returns {boolean}
 */
export function canReviewOrder(status) {
  return isCompletedStatus(status)
}
