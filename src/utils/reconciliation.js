/**
 * Calculate discrepancy: actual - expected
 * Negative = short (missing money), Positive = over
 */
export const calculateDiscrepancy = (expected, actual) => {
  const e = Number(expected) || 0
  const a = Number(actual) || 0
  return a - e
}

/**
 * Determine if a discrepancy should be flagged
 * Flag if absolute discrepancy > threshold (default ₦200)
 */
export const isFlagged = (discrepancy, threshold = 200) => {
  return Math.abs(discrepancy) > threshold
}

/**
 * Format discrepancy for display
 */
export const formatDiscrepancy = (discrepancy) => {
  if (discrepancy === 0) return { label: 'Balanced', color: 'success' }
  if (discrepancy < 0) return { label: `Short ₦${Math.abs(discrepancy).toLocaleString()}`, color: 'danger' }
  return { label: `Over ₦${discrepancy.toLocaleString()}`, color: 'warning' }
}
