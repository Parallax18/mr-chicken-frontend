import { ROSS_308_TARGETS } from '../data/seedData'

/**
 * Build data array for GrowthCurveChart
 * Returns: [{ week: 1, actual: 0.19, target: 0.18 }, ...]
 */
export const buildGrowthCurveData = (batch, weightLogs) => {
  const batchLogs = weightLogs
    .filter((l) => l.batchId === batch.id)
    .reduce((map, l) => { map[l.week] = l.avgWeightKg; return map }, {})

  const maxWeek = Math.max(6, ...Object.keys(batchLogs).map(Number))
  const targets = batch.targetWeightByWeek || ROSS_308_TARGETS

  return Array.from({ length: maxWeek }, (_, i) => {
    const week = i + 1
    return {
      week: `Wk ${week}`,
      actual: batchLogs[week] ?? null,
      target: targets[week] ?? null,
    }
  })
}

/**
 * Build daily revenue data for RevenueLineChart
 * Returns: [{ date: '10 Mar', revenue: 52400 }, ...]
 */
export const buildDailyRevenueData = (ledgerEntries, days = 14) => {
  const map = {}
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - days)

  ledgerEntries
    .filter((e) => e.type === 'income' && new Date(e.date) >= cutoff)
    .forEach((e) => {
      map[e.date] = (map[e.date] || 0) + e.amount
    })

  return Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, revenue]) => ({
      date: new Date(date).toLocaleDateString('en-NG', { day: '2-digit', month: 'short' }),
      revenue,
    }))
}

/**
 * Build expense breakdown for PieChart
 */
export const buildExpenseBreakdown = (ledgerEntries, days = 30) => {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - days)
  const categoryMap = {}

  ledgerEntries
    .filter((e) => e.type === 'expense' && new Date(e.date) >= cutoff)
    .forEach((e) => {
      categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount
    })

  const labels = { feed: 'Feed', wages: 'Wages', procurement: 'DOC Purchase', gas: 'Gas', utilities: 'Utilities', other: 'Other' }
  return Object.entries(categoryMap).map(([cat, val]) => ({
    name: labels[cat] || cat,
    value: val,
  }))
}

/**
 * Build payment mode breakdown for pie
 */
export const buildPaymentModeBreakdown = (salesOrders, locationId, date) => {
  const filtered = salesOrders.filter(
    (o) => (!locationId || o.locationId === locationId) && (!date || o.date === date)
  )
  const map = { cash: 0, transfer: 0, pos_terminal: 0 }
  filtered.forEach((o) => { map[o.paymentMode] = (map[o.paymentMode] || 0) + o.subtotal })
  const labels = { cash: 'Cash', transfer: 'Transfer', pos_terminal: 'POS Terminal' }
  return Object.entries(map)
    .filter(([, v]) => v > 0)
    .map(([key, value]) => ({ name: labels[key], value }))
}
