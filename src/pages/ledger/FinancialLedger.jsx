import { useState, useMemo } from 'react'
import { Plus, TrendingUp, TrendingDown, Activity, Trash2, BookOpen } from 'lucide-react'
import { Card, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Input, Select } from '../../components/ui/Input'
import { StatBlock } from '../../components/ui/StatBlock'
import { EmptyState } from '../../components/ui/EmptyState'
import { RevenueLineChart } from '../../components/charts/RevenueLineChart'
import { PieBreakdownChart } from '../../components/charts/PieBreakdownChart'
import useAppStore from '../../store/useAppStore'
import { formatNaira, formatDate, todayISO } from '../../utils/formatters'
import { buildDailyRevenueData, buildExpenseBreakdown } from '../../utils/chartHelpers'

const CATEGORIES  = ['sales', 'feed', 'wages', 'gas', 'procurement', 'utilities', 'other']
const CAT_LABELS  = { sales: 'Sales', feed: 'Feed', wages: 'Wages', gas: 'Gas', procurement: 'Procurement', utilities: 'Utilities', other: 'Other' }
const CAT_COLORS  = { sales: 'success', feed: 'warning', wages: 'info', gas: 'accent', procurement: 'danger', utilities: 'muted', other: 'muted' }

function LedgerEntryForm({ onClose }) {
  const { locations, addLedgerEntry } = useAppStore()
  const [form, setForm] = useState({
    date: todayISO(), type: 'expense', category: 'feed',
    description: '', amount: '', locationId: '',
  })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const handleSubmit = (e) => {
    e.preventDefault()
    addLedgerEntry({ ...form, amount: Number(form.amount), source: 'manual', locationId: form.locationId || null })
    onClose()
  }
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Select label="Type" value={form.type} onChange={(e) => set('type', e.target.value)}>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </Select>
        <Select label="Category" value={form.category} onChange={(e) => set('category', e.target.value)}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{CAT_LABELS[c]}</option>)}
        </Select>
      </div>
      <Input label="Description" value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="e.g. Grower feed purchase" required />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Amount (₦)" type="number" min={1} value={form.amount} onChange={(e) => set('amount', e.target.value)} required />
        <Input label="Date" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} max={todayISO()} />
      </div>
      <Select label="Location (optional)" value={form.locationId} onChange={(e) => set('locationId', e.target.value)}>
        <option value="">Company-wide</option>
        {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
      </Select>
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onClose} fullWidth>Cancel</Button>
        <Button type="submit" fullWidth>Add Entry</Button>
      </div>
    </form>
  )
}

export function FinancialLedger() {
  const { ledgerEntries, locations, deleteLedgerEntry, getTotalIncome, getTotalExpenses } = useAppStore()
  const [showForm, setShowForm] = useState(false)
  const [filters, setFilters] = useState({ type: 'all', category: 'all', locationId: 'all', days: '30' })
  const setFilter = (k, v) => setFilters((f) => ({ ...f, [k]: v }))

  const days   = Number(filters.days)
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - days)

  const filtered = useMemo(() => {
    return ledgerEntries
      .filter((e) => {
        if (filters.type !== 'all' && e.type !== filters.type) return false
        if (filters.category !== 'all' && e.category !== filters.category) return false
        if (filters.locationId !== 'all' && e.locationId !== filters.locationId) return false
        if (new Date(e.date) < cutoff) return false
        return true
      })
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [ledgerEntries, filters, days])

  const totalIncome   = getTotalIncome(days)
  const totalExpenses = getTotalExpenses(days)
  const netProfit     = totalIncome - totalExpenses
  const isProfitable  = netProfit >= 0

  const revenueData     = buildDailyRevenueData(ledgerEntries, days)
  const expenseBreakdown = buildExpenseBreakdown(ledgerEntries, days)

  return (
    <div className="space-y-4 md:space-y-6">
      {/* P&L Banner */}
      <div className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        isProfitable ? 'bg-success/10 border-success/30' : 'bg-danger/10 border-danger/30'
      }`}>
        <div className="flex items-center gap-3">
          {isProfitable ? <TrendingUp size={20} className="text-success" /> : <TrendingDown size={20} className="text-danger" />}
          <div>
            <p className="font-semibold text-white">{isProfitable ? 'Profitable' : 'Operating at a Loss'} — Last {days} Days</p>
            <p className="text-xs text-muted mt-0.5">
              {formatNaira(totalIncome)} income — {formatNaira(totalExpenses)} expenses = {' '}
              <span className={`font-semibold ${isProfitable ? 'text-success' : 'text-danger'}`}>
                {formatNaira(Math.abs(netProfit))} {isProfitable ? 'profit' : 'loss'}
              </span>
            </p>
          </div>
        </div>
        <Button icon={Plus} size="sm" onClick={() => setShowForm(true)}>Add Entry</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 md:gap-4">
        <Card><StatBlock label="Income"   value={formatNaira(totalIncome)}   icon={TrendingUp}   accentColor="success" size="sm" /></Card>
        <Card><StatBlock label="Expenses" value={formatNaira(totalExpenses)} icon={TrendingDown} accentColor="danger"  size="sm" /></Card>
        <Card><StatBlock label="Net"      value={formatNaira(Math.abs(netProfit))} sub={isProfitable ? 'profit' : 'loss'} icon={Activity} accentColor={isProfitable ? 'success' : 'danger'} size="sm" /></Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2" padding={false}>
          <div className="p-4 md:p-5 pb-2"><CardHeader title="Revenue Trend" icon={TrendingUp} /></div>
          <div className="px-2 pb-4"><RevenueLineChart data={revenueData} /></div>
        </Card>
        <Card padding={false}>
          <div className="p-4 md:p-5 pb-2"><CardHeader title="Expense Breakdown" icon={TrendingDown} /></div>
          <PieBreakdownChart data={expenseBreakdown} height={180} />
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        {[
          { key: 'days',       width: 'w-32', opts: [['7','7 days'],['14','14 days'],['30','30 days'],['90','90 days']] },
          { key: 'type',       width: 'w-32', opts: [['all','All Types'],['income','Income'],['expense','Expense']] },
          { key: 'category',   width: 'w-36', opts: [['all','All Categories'], ...CATEGORIES.map((c) => [c, CAT_LABELS[c]])] },
          { key: 'locationId', width: 'w-36', opts: [['all','All Locations'], ...locations.map((l) => [l.id, l.name])] },
        ].map(({ key, width, opts }) => (
          <Select key={key} value={filters[key]} onChange={(e) => setFilter(key, e.target.value)} className={width}>
            {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        ))}
        <span className="text-xs text-muted ml-auto">{filtered.length} entries</span>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState icon={BookOpen} title="No entries found" description="Adjust filters or add an entry." />
      ) : (
        <Card padding={false}>
          <div className="divide-y divide-border">
            {filtered.map((entry) => {
              const loc = entry.locationId ? locations.find((l) => l.id === entry.locationId) : null
              return (
                <div key={entry.id} className="flex items-center justify-between p-3 md:p-4 hover:bg-white/[0.02] transition-colors group">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${entry.type === 'income' ? 'bg-success' : 'bg-danger'}`} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{entry.description}</p>
                      <p className="text-xs text-muted">
                        {formatDate(entry.date)}{loc && ` · ${loc.name}`}
                        {entry.source === 'pos_auto' && <span className="ml-1 text-accent">· auto</span>}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant={CAT_COLORS[entry.category] || 'muted'} size="xs" className="hidden sm:inline-flex">
                      {CAT_LABELS[entry.category] || entry.category}
                    </Badge>
                    <span className={`text-sm font-bold ${entry.type === 'income' ? 'text-success' : 'text-danger'}`}>
                      {entry.type === 'income' ? '+' : '−'}{formatNaira(entry.amount)}
                    </span>
                    {entry.source === 'manual' && (
                      <button onClick={() => deleteLedgerEntry(entry.id)} className="opacity-0 group-hover:opacity-100 text-muted hover:text-danger transition-all">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Add Ledger Entry">
        <LedgerEntryForm onClose={() => setShowForm(false)} />
      </Modal>
    </div>
  )
}
