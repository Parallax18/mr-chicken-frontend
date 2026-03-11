import { Link } from 'react-router-dom'
import {
  Bird, ShoppingCart, Truck, BookOpen,
  TrendingUp, TrendingDown, AlertTriangle, Package,
  ArrowRight, Activity
} from 'lucide-react'
import { Card, CardHeader } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { StatBlock } from '../components/ui/StatBlock'
import { RevenueLineChart } from '../components/charts/RevenueLineChart'
import useAppStore from '../store/useAppStore'
import { formatNaira, formatDate } from '../utils/formatters'
import { buildDailyRevenueData } from '../utils/chartHelpers'

export function Dashboard() {
  const {
    locations, salesOrders, ledgerEntries, poultryBatches,
    dispatchOrders, inventory, reconciliationLogs,
    getTotalIncome, getTotalExpenses, getBatchMortality,
  } = useAppStore()

  const totalIncome   = getTotalIncome(30)
  const totalExpenses = getTotalExpenses(30)
  const netProfit     = totalIncome - totalExpenses
  const profitMargin  = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : 0
  const isProfitable  = netProfit >= 0

  const activeBatches     = poultryBatches.filter((b) => b.status === 'active')
  const pendingDispatches = dispatchOrders.filter((d) => d.status === 'pending' || d.status === 'in_transit')
  const todayStr          = new Date().toISOString().split('T')[0]
  const todayOrders       = salesOrders.filter((o) => o.date === todayStr)
  const todayRevenue      = todayOrders.reduce((sum, o) => sum + o.subtotal, 0)
  const flaggedRecs       = reconciliationLogs.filter((r) => r.flagged)
  const revenueData       = buildDailyRevenueData(ledgerEntries, 14)

  const qsrLocations = locations.filter((l) => l.type === 'qsr')
  const lowStockAlerts = []
  qsrLocations.forEach((loc) => {
    const inv = inventory[loc.id] || {}
    Object.entries(inv).forEach(([key, qty]) => {
      if (qty < 10) lowStockAlerts.push({ location: loc.name, item: key, qty })
    })
  })

  const recentOrders = [...salesOrders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  return (
    <div className="space-y-4 md:space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Card>
          <StatBlock label="Today's Revenue" value={formatNaira(todayRevenue)} sub={`${todayOrders.length} orders`} icon={ShoppingCart} accentColor="accent" />
        </Card>
        <Card>
          <StatBlock label="30-Day P&L" value={formatNaira(netProfit)} sub={`${profitMargin}% margin`} icon={isProfitable ? TrendingUp : TrendingDown} accentColor={isProfitable ? 'success' : 'danger'} />
        </Card>
        <Card>
          <StatBlock label="Active Batches" value={activeBatches.length} sub={`of ${poultryBatches.length} total`} icon={Bird} accentColor="info" />
        </Card>
        <Card>
          <StatBlock label="Dispatches" value={pendingDispatches.length} sub="pending / in transit" icon={Truck} accentColor="warning" />
        </Card>
      </div>

      {/* P&L Banner */}
      <div className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        isProfitable ? 'bg-success/10 border-success/30' : 'bg-danger/10 border-danger/30'
      }`}>
        <div className="flex items-center gap-3">
          <Activity size={18} className={isProfitable ? 'text-success' : 'text-danger'} />
          <div>
            <p className="text-sm font-semibold text-white">
              {isProfitable ? '✅ Operating Profitably' : '⚠️ Operating at a Loss'}
            </p>
            <p className="text-xs text-muted mt-0.5">
              {formatNaira(totalIncome)} in — {formatNaira(totalExpenses)} out = {' '}
              <span className={isProfitable ? 'text-success' : 'text-danger'}>
                {formatNaira(Math.abs(netProfit))} {isProfitable ? 'profit' : 'loss'}
              </span>
            </p>
          </div>
        </div>
        <Link to="/ledger" className="flex items-center gap-1 text-xs text-accent hover:underline flex-shrink-0">
          View Ledger <ArrowRight size={12} />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2" padding={false}>
          <div className="p-4 md:p-5 pb-2">
            <CardHeader title="14-Day Revenue" subtitle="All locations" icon={TrendingUp} />
          </div>
          <div className="px-2 pb-4">
            <RevenueLineChart data={revenueData} />
          </div>
        </Card>

        {/* Alerts + Quick Access */}
        <div className="space-y-3">
          {(flaggedRecs.length > 0 || lowStockAlerts.length > 0) && (
            <Card>
              <CardHeader title="Alerts" icon={AlertTriangle} />
              <div className="space-y-2">
                {flaggedRecs.slice(0, 2).map((r) => (
                  <Link key={r.id} to="/pos/reconciliation">
                    <div className="flex items-start gap-2 p-2 rounded-lg bg-danger/10 border border-danger/20 hover:bg-danger/15 transition-colors">
                      <AlertTriangle size={13} className="text-danger flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-medium text-white">Reconciliation Discrepancy</p>
                        <p className="text-xs text-muted">{locations.find((l) => l.id === r.locationId)?.name} — {formatDate(r.date)}</p>
                      </div>
                    </div>
                  </Link>
                ))}
                {lowStockAlerts.slice(0, 2).map((a, i) => (
                  <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-warning/10 border border-warning/20">
                    <Package size={13} className="text-warning flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-white">Low Stock — {a.location}</p>
                      <p className="text-xs text-muted">{a.item}: {a.qty} left</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card>
            <CardHeader title="Quick Access" icon={Activity} />
            <div className="grid grid-cols-2 gap-2">
              {[
                { to: '/pos',      icon: ShoppingCart, label: 'POS Terminal', color: 'accent' },
                { to: '/poultry',  icon: Bird,         label: 'Poultry',      color: 'info' },
                { to: '/dispatch', icon: Truck,        label: 'Dispatch',     color: 'warning' },
                { to: '/ledger',   icon: BookOpen,     label: 'Ledger',       color: 'success' },
              ].map(({ to, icon: Icon, label, color }) => (
                <Link key={to} to={to}>
                  <div className="flex flex-col items-center gap-2 p-3 rounded-xl border border-border hover:border-mid hover:bg-white/5 transition-all text-center">
                    <Icon size={18} className={`text-${color}`} />
                    <span className="text-xs text-muted">{label}</span>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader
          title="Recent Orders"
          subtitle="Latest transactions"
          icon={ShoppingCart}
          action={
            <Link to="/pos" className="text-xs text-accent hover:underline flex items-center gap-1">
              POS <ArrowRight size={12} />
            </Link>
          }
        />
        <div className="space-y-1">
          {recentOrders.length === 0 && <p className="text-sm text-muted text-center py-6">No orders yet</p>}
          {recentOrders.map((order) => {
            const loc = locations.find((l) => l.id === order.locationId)
            const pmColors  = { cash: 'success', transfer: 'info', pos_terminal: 'accent' }
            const pmLabels  = { cash: 'Cash', transfer: 'Transfer', pos_terminal: 'POS' }
            return (
              <div key={order.id} className="flex items-center justify-between py-2.5 border-b border-border/50 last:border-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-surface border border-border flex items-center justify-center flex-shrink-0">
                    <ShoppingCart size={13} className="text-muted" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {order.items.reduce((sum, i) => sum + i.qty, 0)} item(s)
                    </p>
                    <p className="text-xs text-muted truncate">{loc?.name} · {formatDate(order.date)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant={pmColors[order.paymentMode] || 'default'} size="xs">
                    {pmLabels[order.paymentMode]}
                  </Badge>
                  <span className="text-sm font-bold text-white">{formatNaira(order.subtotal)}</span>
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
