import { useState, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft, MapPin, ShoppingCart, Package, TrendingUp,
  TrendingDown, Activity, AlertTriangle, CheckCircle
} from 'lucide-react'
import { Card, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { StatBlock } from '../../components/ui/StatBlock'
import { Select } from '../../components/ui/Input'
import { RevenueLineChart } from '../../components/charts/RevenueLineChart'
import { PieBreakdownChart } from '../../components/charts/PieBreakdownChart'
import useAppStore from '../../store/useAppStore'
import { formatNaira, formatDate, paymentModeLabel } from '../../utils/formatters'
import { buildDailyRevenueData, buildPaymentModeBreakdown } from '../../utils/chartHelpers'
import { INVENTORY_KEYS, INVENTORY_LABELS } from '../../data/seedData'

const RANGE_OPTIONS = [
  { value: '7', label: '7 days' },
  { value: '14', label: '14 days' },
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
  { value: '365', label: 'All time' },
]

export function LocationDetail() {
  const { locationId } = useParams()
  const { locations, salesOrders, ledgerEntries, inventory, dispatchOrders, reconciliationLogs } = useAppStore()
  const [tab, setTab]   = useState('overview')
  const [days, setDays] = useState('30')

  const location = locations.find((l) => l.id === locationId)
  if (!location) return (
    <div className="text-center py-20">
      <p className="text-muted">Location not found.</p>
      <Link to="/locations"><button className="mt-4 text-accent hover:underline text-sm">← Back</button></Link>
    </div>
  )

  const daysNum = Number(days)
  const cutoff  = new Date(); cutoff.setDate(cutoff.getDate() - daysNum)
  const inRange = (d) => new Date(d) >= cutoff

  const locationOrders  = salesOrders.filter((o) => o.locationId === locationId)
  const filteredOrders  = locationOrders.filter((o) => inRange(o.date)).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
  const totalRevenue    = filteredOrders.reduce((s, o) => s + o.subtotal, 0)
  const totalPacksSold  = filteredOrders.reduce((s, o) => s + o.items.filter((i) => i.type === 'pack').reduce((ss, i) => ss + i.qty, 0), 0)
  const avgOrderValue   = filteredOrders.length > 0 ? totalRevenue / filteredOrders.length : 0

  const locationExpenses = ledgerEntries.filter((e) => e.type === 'expense' && e.locationId === locationId && inRange(e.date))
  const totalExpenses    = locationExpenses.reduce((s, e) => s + e.amount, 0)
  const netCashflow      = totalRevenue - totalExpenses
  const isProfitable     = netCashflow >= 0

  const revenueChartData = buildDailyRevenueData(ledgerEntries.filter((e) => e.locationId === locationId), daysNum)
  const paymentBreakdown = buildPaymentModeBreakdown(salesOrders, locationId, null)
  const expenseBreakdown = useMemo(() => {
    const map = {}
    locationExpenses.forEach((e) => { map[e.category] = (map[e.category] || 0) + e.amount })
    const labels = { feed: 'Feed', wages: 'Wages', gas: 'Gas', utilities: 'Utilities', other: 'Other' }
    return Object.entries(map).map(([cat, val]) => ({ name: labels[cat] || cat, value: val }))
  }, [locationExpenses])

  const inv        = inventory[locationId] || {}
  const dispatches = dispatchOrders.filter((d) => d.toLocationId === locationId).sort((a, b) => b.date.localeCompare(a.date))
  const locRecs    = reconciliationLogs.filter((r) => r.locationId === locationId).sort((a, b) => b.date.localeCompare(a.date))
  const flaggedRecs = locRecs.filter((r) => r.flagged)

  const TABS = ['overview', 'sales', 'inventory', 'cashflow', 'p&l']
  const pmColors = { cash: 'success', transfer: 'info', pos_terminal: 'accent' }

  return (
    <div className="space-y-4 md:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/locations">
            <button className="w-8 h-8 rounded-lg border border-border hover:bg-white/5 flex items-center justify-center text-muted hover:text-white transition-colors flex-shrink-0">
              <ArrowLeft size={16} />
            </button>
          </Link>
          <div>
            <h2 className="text-base md:text-lg font-bold text-white">{location.name}</h2>
            <p className="text-xs text-muted flex items-center gap-1">
              <MapPin size={11} /> {location.address || 'No address'} · {location.type === 'hub' ? 'Hub' : 'QSR'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Select value={days} onChange={(e) => setDays(e.target.value)} className="w-28">
            {RANGE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
          <Badge variant={location.status === 'active' ? 'success' : 'muted'} dot>{location.status}</Badge>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <Card><StatBlock label="Revenue"    value={formatNaira(totalRevenue)}          icon={TrendingUp}   accentColor="success" size="sm" /></Card>
        <Card><StatBlock label="Packs Sold" value={totalPacksSold}                     icon={ShoppingCart} accentColor="accent"  size="sm" /></Card>
        <Card><StatBlock label="Expenses"   value={formatNaira(totalExpenses)}         icon={TrendingDown} accentColor="danger"  size="sm" /></Card>
        <Card><StatBlock label="Net"        value={formatNaira(Math.abs(netCashflow))} sub={isProfitable ? 'profit' : 'loss'} icon={Activity} accentColor={isProfitable ? 'success' : 'danger'} size="sm" /></Card>
      </div>

      {/* Tabs */}
      <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
        <div className="flex items-center gap-1 bg-surface border border-border rounded-xl p-1 w-fit">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-shrink-0 px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-medium transition-colors uppercase tracking-wide ${
                tab === t ? 'bg-accent text-white' : 'text-muted hover:text-white'
              }`}
            >{t}</button>
          ))}
        </div>
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2" padding={false}>
            <div className="p-4 pb-2"><CardHeader title="Revenue Trend" icon={TrendingUp} /></div>
            <div className="px-2 pb-4"><RevenueLineChart data={revenueChartData} /></div>
          </Card>
          <div className="space-y-3">
            <Card padding={false}>
              <div className="p-4 pb-1"><CardHeader title="Payment Split" icon={Activity} /></div>
              <PieBreakdownChart data={paymentBreakdown} height={160} />
            </Card>
            {flaggedRecs.length > 0 && (
              <Card>
                <CardHeader title="Flagged Recs" icon={AlertTriangle} />
                {flaggedRecs.slice(0, 3).map((r) => (
                  <div key={r.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                    <span className="text-xs text-muted">{formatDate(r.date)}</span>
                    <Badge variant="danger" size="xs">Short {formatNaira(Math.abs(r.discrepancy))}</Badge>
                  </div>
                ))}
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Sales */}
      {tab === 'sales' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            <Card><StatBlock label="Orders"    value={filteredOrders.length}              icon={ShoppingCart} accentColor="accent"  size="sm" /></Card>
            <Card><StatBlock label="Avg Value" value={formatNaira(Math.round(avgOrderValue))} icon={TrendingUp} accentColor="success" size="sm" /></Card>
            <Card><StatBlock label="Packs"     value={totalPacksSold}                     icon={ShoppingCart} accentColor="info"    size="sm" /></Card>
          </div>
          <Card padding={false}>
            <div className="divide-y divide-border">
              {filteredOrders.length === 0 && <div className="py-12 text-center text-muted text-sm">No orders in this period.</div>}
              {filteredOrders.map((order) => {
                const packItems  = order.items.filter((i) => i.type === 'pack')
                const extraItems = order.items.filter((i) => i.type === 'extra')
                return (
                  <div key={order.id} className="p-3 md:p-4">
                    <div className="flex items-start justify-between mb-2 gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white">
                          {packItems.reduce((s, i) => s + i.qty, 0)} pack{packItems.length !== 1 ? 's' : ''}
                          {extraItems.length > 0 && ` + ${extraItems.reduce((s, i) => s + i.qty, 0)} extra${extraItems.length !== 1 ? 's' : ''}`}
                        </p>
                        <p className="text-xs text-muted truncate">{formatDate(order.date)}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge variant={pmColors[order.paymentMode] || 'default'} size="xs">
                          {paymentModeLabel(order.paymentMode)}
                        </Badge>
                        <span className="text-sm font-bold text-white">{formatNaira(order.subtotal)}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {order.items.map((item, idx) => (
                        <span key={idx} className="text-xs bg-bg border border-border rounded px-1.5 py-0.5 text-muted">
                          {item.name || item.productId} ×{item.qty}
                        </span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      )}

      {/* Inventory */}
      {tab === 'inventory' && (
        <div className="space-y-4">
          <Card>
            <CardHeader title="Current Stock" icon={Package} />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {INVENTORY_KEYS.map((key) => {
                const qty = inv[key] || 0
                return (
                  <div key={key} className={`rounded-xl border p-3 md:p-4 text-center ${
                    qty < 5  ? 'border-danger/30 bg-danger/5' :
                    qty < 15 ? 'border-warning/30 bg-warning/5' : 'border-border bg-bg'
                  }`}>
                    <p className="text-xl md:text-2xl font-bold text-white mb-1">{qty}</p>
                    <p className="text-xs text-muted">{INVENTORY_LABELS[key]}</p>
                    {qty < 5  && <Badge variant="danger"  size="xs" className="mt-1">Critical</Badge>}
                    {qty >= 5 && qty < 15 && <Badge variant="warning" size="xs" className="mt-1">Low</Badge>}
                  </div>
                )
              })}
            </div>
          </Card>
          <Card>
            <CardHeader title="Dispatch History" icon={Package} />
            <div className="space-y-2">
              {dispatches.length === 0 && <p className="text-sm text-muted text-center py-6">No dispatches yet.</p>}
              {dispatches.map((d) => (
                <div key={d.id} className="flex items-start justify-between p-3 bg-bg border border-border rounded-xl gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white">{formatDate(d.date)}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {d.items.map((item) => (
                        <span key={item.inventoryKey} className="text-xs text-muted">{item.label}: {item.qty}</span>
                      ))}
                    </div>
                  </div>
                  <Badge variant={d.status === 'received' ? 'success' : d.status === 'in_transit' ? 'info' : 'warning'} size="xs" className="flex-shrink-0">
                    {d.status.replace('_', ' ')}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Cashflow */}
      {tab === 'cashflow' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            <Card><StatBlock label="Cash In"  value={formatNaira(totalRevenue)}  icon={TrendingUp}   accentColor="success" size="sm" /></Card>
            <Card><StatBlock label="Cash Out" value={formatNaira(totalExpenses)} icon={TrendingDown} accentColor="danger"  size="sm" /></Card>
            <Card><StatBlock label="Net"      value={formatNaira(Math.abs(netCashflow))} sub={isProfitable ? 'surplus' : 'deficit'} icon={Activity} accentColor={isProfitable ? 'success' : 'danger'} size="sm" /></Card>
          </div>
          <Card padding={false}>
            <div className="p-4 pb-2"><CardHeader title="Revenue Timeline" icon={TrendingUp} /></div>
            <div className="px-2 pb-4"><RevenueLineChart data={revenueChartData} /></div>
          </Card>
          <Card>
            <CardHeader title="Expense Log" icon={TrendingDown} />
            <div className="space-y-0">
              {locationExpenses.length === 0 && <p className="text-sm text-muted text-center py-6">No expenses for this location.</p>}
              {[...locationExpenses].sort((a, b) => b.date.localeCompare(a.date)).map((e) => (
                <div key={e.id} className="flex justify-between items-center py-2.5 border-b border-border/50 last:border-0 gap-2">
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{e.description}</p>
                    <p className="text-xs text-muted">{formatDate(e.date)} · {e.category}</p>
                  </div>
                  <span className="text-sm font-bold text-danger flex-shrink-0">−{formatNaira(e.amount)}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* P&L */}
      {tab === 'p&l' && (
        <div className="space-y-4">
          <div className={`rounded-xl border p-4 md:p-5 ${isProfitable ? 'bg-success/10 border-success/30' : 'bg-danger/10 border-danger/30'}`}>
            <div className="flex items-center gap-3 mb-3">
              {isProfitable ? <TrendingUp size={20} className="text-success" /> : <TrendingDown size={20} className="text-danger" />}
              <div>
                <p className="font-bold text-white">{location.name} — Last {days} Days</p>
                <p className="text-xs text-muted">Revenue minus direct location expenses</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="text-xs text-muted mb-1">Revenue</p>
                <p className="text-lg md:text-xl font-bold text-success">{formatNaira(totalRevenue)}</p>
              </div>
              <div>
                <p className="text-xs text-muted mb-1">Expenses</p>
                <p className="text-lg md:text-xl font-bold text-danger">{formatNaira(totalExpenses)}</p>
              </div>
              <div>
                <p className="text-xs text-muted mb-1">Net {isProfitable ? 'Profit' : 'Loss'}</p>
                <p className={`text-lg md:text-xl font-bold ${isProfitable ? 'text-success' : 'text-danger'}`}>{formatNaira(Math.abs(netCashflow))}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card padding={false}>
              <div className="p-4 pb-1"><CardHeader title="Payment Modes" icon={Activity} /></div>
              <PieBreakdownChart data={paymentBreakdown} height={180} />
            </Card>
            {expenseBreakdown.length > 0 && (
              <Card padding={false}>
                <div className="p-4 pb-1"><CardHeader title="Expense Categories" icon={TrendingDown} /></div>
                <PieBreakdownChart data={expenseBreakdown} height={180} />
              </Card>
            )}
          </div>

          <Card>
            <CardHeader title="P&L Summary" icon={Activity} />
            <div className="space-y-0">
              <div className="flex justify-between py-2.5 border-b border-border/50">
                <span className="text-sm text-muted">Gross Revenue</span>
                <span className="text-sm font-bold text-success">+{formatNaira(totalRevenue)}</span>
              </div>
              {expenseBreakdown.map((cat) => (
                <div key={cat.name} className="flex justify-between py-2.5 border-b border-border/50">
                  <span className="text-sm text-muted">{cat.name}</span>
                  <span className="text-sm font-bold text-danger">−{formatNaira(cat.value)}</span>
                </div>
              ))}
              <div className="flex justify-between py-3 border-t-2 border-border mt-1">
                <span className="text-base font-bold text-white">Net {isProfitable ? 'Profit' : 'Loss'}</span>
                <span className={`text-base font-bold ${isProfitable ? 'text-success' : 'text-danger'}`}>
                  {isProfitable ? '+' : '−'}{formatNaira(Math.abs(netCashflow))}
                </span>
              </div>
              {totalRevenue > 0 && (
                <div className="flex justify-between py-2">
                  <span className="text-sm text-muted">Margin</span>
                  <span className={`text-sm font-bold ${isProfitable ? 'text-success' : 'text-danger'}`}>
                    {((Math.abs(netCashflow) / totalRevenue) * 100).toFixed(1)}%
                  </span>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
