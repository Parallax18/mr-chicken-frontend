/**
 * Format a number as Nigerian Naira
 */
export const formatNaira = (amount) => {
  if (amount == null || isNaN(amount)) return '₦0'
  return `₦${Math.abs(amount).toLocaleString('en-NG')}`
}

/**
 * Format a date string or Date object
 */
export const formatDate = (dateStr, options = {}) => {
  if (!dateStr) return '—'
  const date = new Date(dateStr)
  if (isNaN(date)) return '—'
  const defaults = { day: '2-digit', month: 'short', year: 'numeric' }
  return date.toLocaleDateString('en-NG', { ...defaults, ...options })
}

/**
 * Format a Date as time string
 */
export const formatTime = (dateStr) => {
  if (!dateStr) return '—'
  const date = new Date(dateStr)
  return date.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })
}

/**
 * Format a percentage value
 */
export const formatPercent = (value, decimals = 1) => {
  if (value == null || isNaN(value)) return '0%'
  return `${value.toFixed(decimals)}%`
}

/**
 * Format kg weight
 */
export const formatKg = (kg) => {
  if (kg == null || isNaN(kg)) return '0 kg'
  return `${kg.toFixed(2)} kg`
}

/**
 * Get today's date as YYYY-MM-DD
 */
export const todayISO = () => new Date().toISOString().split('T')[0]

/**
 * Payment mode display
 */
export const paymentModeLabel = (mode) => {
  const map = { cash: 'Cash', transfer: 'Transfer', pos_terminal: 'POS Terminal' }
  return map[mode] || mode
}

/**
 * Status display
 */
export const statusLabel = (status) => {
  const map = {
    active: 'Active', closed: 'Closed', sold: 'Sold',
    pending: 'Pending', in_transit: 'In Transit', received: 'Received', cancelled: 'Cancelled',
    completed: 'Completed',
  }
  return map[status] || status
}

export const statusColor = (status) => {
  const map = {
    active: 'success', closed: 'muted', sold: 'info',
    pending: 'warning', in_transit: 'info', received: 'success', cancelled: 'danger',
    completed: 'success',
  }
  return map[status] || 'muted'
}
