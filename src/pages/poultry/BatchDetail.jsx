import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Plus, Bird, AlertTriangle, DollarSign, Scale, Wheat, Calendar } from 'lucide-react'
import { Card, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Input, Select, Textarea } from '../../components/ui/Input'
import { StatBlock } from '../../components/ui/StatBlock'
import { GrowthCurveChart } from '../../components/charts/GrowthCurveChart'
import { MortalityBarChart } from '../../components/charts/MortalityBarChart'
import useAppStore from '../../store/useAppStore'
import { formatNaira, formatDate, formatKg, formatPercent, statusLabel } from '../../utils/formatters'
import { buildGrowthCurveData } from '../../utils/chartHelpers'

function WeightLogForm({ batchId, onClose }) {
  const addWeightLog    = useAppStore((s) => s.addWeightLog)
  const existingLogs    = useAppStore((s) => s.weightLogs.filter((l) => l.batchId === batchId))
  const nextWeek        = Math.max(0, ...existingLogs.map((l) => l.week)) + 1
  const [form, setForm] = useState({
    week: nextWeek, avgWeightKg: '', sampleSize: 30,
    recordedAt: new Date().toISOString().split('T')[0],
  })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const handleSubmit = (e) => {
    e.preventDefault()
    addWeightLog({ ...form, batchId, avgWeightKg: Number(form.avgWeightKg), week: Number(form.week), sampleSize: Number(form.sampleSize) })
    onClose()
  }
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label="Week #" type="number" min={1} max={20} value={form.week} onChange={(e) => set('week', e.target.value)} required />
        <Input label="Avg Weight (kg)" type="number" step="0.01" min="0" value={form.avgWeightKg} onChange={(e) => set('avgWeightKg', e.target.value)} placeholder="e.g. 1.45" required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Sample Size" type="number" min={1} value={form.sampleSize} onChange={(e) => set('sampleSize', e.target.value)} />
        <Input label="Date Recorded" type="date" value={form.recordedAt} onChange={(e) => set('recordedAt', e.target.value)} />
      </div>
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onClose} fullWidth>Cancel</Button>
        <Button type="submit" fullWidth>Log Weight</Button>
      </div>
    </form>
  )
}

function MortalityForm({ batchId, onClose }) {
  const addMortalityLog = useAppStore((s) => s.addMortalityLog)
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], count: 1, reason: '' })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const handleSubmit = (e) => {
    e.preventDefault()
    addMortalityLog({ ...form, batchId, count: Number(form.count) })
    onClose()
  }
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label="Date" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} required />
        <Input label="Number of Birds" type="number" min={1} value={form.count} onChange={(e) => set('count', e.target.value)} required />
      </div>
      <Input label="Reason" value={form.reason} onChange={(e) => set('reason', e.target.value)} placeholder="e.g. Respiratory infection" />
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onClose} fullWidth>Cancel</Button>
        <Button type="submit" variant="danger" fullWidth>Log Mortality</Button>
      </div>
    </form>
  )
}

function FeedCostForm({ batchId, onClose }) {
  const addFeedCostLog = useAppStore((s) => s.addFeedCostLog)
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    feedType: 'Starter', bagsBought: 10, pricePerBag: 8000
  })
  const set      = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const totalCost = Number(form.bagsBought) * Number(form.pricePerBag)
  const handleSubmit = (e) => {
    e.preventDefault()
    addFeedCostLog({ ...form, batchId, bagsBought: Number(form.bagsBought), pricePerBag: Number(form.pricePerBag), totalCost })
    onClose()
  }
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label="Date" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} required />
        <Select label="Feed Type" value={form.feedType} onChange={(e) => set('feedType', e.target.value)}>
          <option>Starter</option><option>Grower</option><option>Finisher</option>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Bags Bought" type="number" min={1} value={form.bagsBought} onChange={(e) => set('bagsBought', e.target.value)} required />
        <Input label="Price / Bag (₦)" type="number" min={1} value={form.pricePerBag} onChange={(e) => set('pricePerBag', e.target.value)} required />
      </div>
      <div className="bg-surface border border-border rounded-lg p-3 flex justify-between items-center">
        <span className="text-sm text-muted">Total Cost</span>
        <span className="font-bold text-accent">{formatNaira(totalCost)}</span>
      </div>
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onClose} fullWidth>Cancel</Button>
        <Button type="submit" fullWidth>Log Feed Purchase</Button>
      </div>
    </form>
  )
}

export function BatchDetail() {
  const { batchId } = useParams()
  const { poultryBatches, weightLogs, mortalityLogs, feedCostLogs, getBatchMortality, getBatchFeedCost, getBatchCostPerKg } = useAppStore()
  const [tab, setTab]   = useState('overview')
  const [modal, setModal] = useState(null)

  const batch = poultryBatches.find((b) => b.id === batchId)
  if (!batch) return (
    <div className="text-center py-20">
      <p className="text-muted">Batch not found.</p>
      <Link to="/poultry"><Button variant="ghost" size="sm" className="mt-4">← Back</Button></Link>
    </div>
  )

  const batchWeightLogs    = weightLogs.filter((l)    => l.batchId === batchId).sort((a, b) => a.week - b.week)
  const batchMortalityLogs = mortalityLogs.filter((l) => l.batchId === batchId).sort((a, b) => new Date(a.date) - new Date(b.date))
  const batchFeedLogs      = feedCostLogs.filter((l)  => l.batchId === batchId).sort((a, b) => new Date(b.date) - new Date(a.date))

  const totalMortality  = getBatchMortality(batchId)
  const mortalityRate   = (totalMortality / batch.initialCount) * 100
  const feedCost        = getBatchFeedCost(batchId)
  const costPerKg       = getBatchCostPerKg(batchId)
  const surviving       = batch.initialCount - totalMortality
  const totalInvestment = (batch.docCost || 0) + (batch.vaccinationCost || 0) + (batch.miscCost || 0) + feedCost

  const growthData         = buildGrowthCurveData(batch, weightLogs)
  const mortalityChartData = batchMortalityLogs.map((l) => ({
    date: new Date(l.date).toLocaleDateString('en-NG', { day: '2-digit', month: 'short' }),
    count: l.count,
  }))

  const TABS = ['overview', 'growth', 'mortality', 'feed']

  return (
    <div className="space-y-4 md:space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/poultry">
            <button className="w-8 h-8 rounded-lg border border-border hover:bg-white/5 flex items-center justify-center text-muted hover:text-white transition-colors flex-shrink-0">
              <ArrowLeft size={16} />
            </button>
          </Link>
          <div>
            <h2 className="text-base md:text-lg font-bold text-white leading-tight">{batch.name}</h2>
            <p className="text-xs text-muted">{batch.breed} · Started {formatDate(batch.startDate)}</p>
          </div>
        </div>
        <Badge variant={batch.status === 'active' ? 'success' : 'muted'} dot size="sm" className="flex-shrink-0">
          {statusLabel(batch.status)}
        </Badge>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <Card><StatBlock label="Surviving"    value={surviving.toLocaleString()}          sub={`of ${batch.initialCount}`}       icon={Bird}         accentColor="success" size="sm" /></Card>
        <Card><StatBlock label="Mortality"    value={formatPercent(mortalityRate)}         sub={`${totalMortality} birds`}        icon={AlertTriangle} accentColor={mortalityRate > 5 ? 'danger' : 'success'} size="sm" /></Card>
        <Card><StatBlock label="Feed Cost"    value={formatNaira(feedCost)}               sub={`${batchFeedLogs.length} buys`}   icon={Wheat}        accentColor="warning" size="sm" /></Card>
        <Card><StatBlock label="Cost / kg"    value={costPerKg > 0 ? formatNaira(costPerKg) : '—'} sub="live weight"             icon={Scale}        accentColor="accent"  size="sm" /></Card>
      </div>

      {/* Tabs — horizontal scroll on mobile */}
      <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
        <div className="flex items-center gap-1 bg-surface border border-border rounded-xl p-1 w-fit min-w-full sm:min-w-0">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-shrink-0 px-3 md:px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                tab === t ? 'bg-accent text-white' : 'text-muted hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Tab: Overview */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card padding={false}>
            <div className="p-4 pb-2"><CardHeader title="Growth Curve" subtitle="Actual vs Ross 308 Target" icon={Scale} /></div>
            <div className="px-2 pb-4"><GrowthCurveChart data={growthData} /></div>
          </Card>
          <Card>
            <CardHeader title="Batch Summary" icon={Bird} />
            <div className="space-y-0">
              {[
                ['Initial Count',    batch.initialCount + ' birds'],
                ['Start Date',       formatDate(batch.startDate)],
                ['Breed',            batch.breed],
                ['DOC Cost',         formatNaira(batch.docCost)],
                ['Vaccination',      formatNaira(batch.vaccinationCost)],
                ['Misc',             formatNaira(batch.miscCost)],
                ['Total Feed Cost',  formatNaira(feedCost)],
                ['Total Investment', formatNaira(totalInvestment)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0">
                  <span className="text-xs text-muted">{k}</span>
                  <span className="text-sm font-medium text-white">{v}</span>
                </div>
              ))}
            </div>
            {batch.notes && <p className="text-xs text-muted italic mt-3 p-3 bg-bg/50 rounded-lg">{batch.notes}</p>}
          </Card>
        </div>
      )}

      {/* Tab: Growth */}
      {tab === 'growth' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button icon={Plus} size="sm" onClick={() => setModal('weight')}>Log Weight</Button>
          </div>
          <Card padding={false}>
            <div className="p-4 pb-2"><CardHeader title="Weekly Weight Chart" subtitle="kg per bird" icon={Scale} /></div>
            <div className="px-2 pb-4"><GrowthCurveChart data={growthData} /></div>
          </Card>
          <Card>
            <CardHeader title="Weight Log" icon={Calendar} />
            <div className="space-y-0">
              {batchWeightLogs.length === 0 && <p className="text-sm text-muted text-center py-6">No weight logs yet.</p>}
              {batchWeightLogs.map((log) => {
                const target = batch.targetWeightByWeek?.[log.week]
                const diff   = target ? ((log.avgWeightKg - target) / target * 100).toFixed(1) : null
                return (
                  <div key={log.id} className="flex items-center justify-between py-2.5 border-b border-border/50 last:border-0 gap-2">
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-white">Week {log.week}</span>
                      <span className="text-xs text-muted ml-2 hidden sm:inline">· {log.sampleSize} birds · {formatDate(log.recordedAt)}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {diff !== null && (
                        <span className={`text-xs hidden sm:inline ${parseFloat(diff) >= 0 ? 'text-success' : 'text-danger'}`}>
                          {parseFloat(diff) >= 0 ? '+' : ''}{diff}%
                        </span>
                      )}
                      <span className="text-sm font-bold text-accent">{formatKg(log.avgWeightKg)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      )}

      {/* Tab: Mortality */}
      {tab === 'mortality' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button icon={Plus} size="sm" variant="danger" onClick={() => setModal('mortality')}>Log Mortality</Button>
          </div>
          {mortalityChartData.length > 0 && (
            <Card padding={false}>
              <div className="p-4 pb-2"><CardHeader title="Mortality Timeline" icon={AlertTriangle} /></div>
              <div className="px-2 pb-4"><MortalityBarChart data={mortalityChartData} /></div>
            </Card>
          )}
          <Card>
            <CardHeader title="Mortality Log" icon={AlertTriangle} />
            <div className="space-y-0">
              {batchMortalityLogs.length === 0 && <p className="text-sm text-muted text-center py-6">No mortality recorded.</p>}
              {[...batchMortalityLogs].reverse().map((log) => (
                <div key={log.id} className="flex items-center justify-between py-2.5 border-b border-border/50 last:border-0">
                  <div>
                    <span className="text-sm font-medium text-white">{log.count} bird{log.count !== 1 ? 's' : ''}</span>
                    <span className="text-xs text-muted ml-2">· {formatDate(log.date)}</span>
                  </div>
                  <span className="text-xs text-muted italic">{log.reason || 'No reason'}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Tab: Feed */}
      {tab === 'feed' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button icon={Plus} size="sm" onClick={() => setModal('feed')}>Log Feed Purchase</Button>
          </div>
          <Card>
            <CardHeader title="Feed Purchase Log" icon={Wheat} />
            <div className="space-y-0">
              {batchFeedLogs.length === 0 && <p className="text-sm text-muted text-center py-6">No feed purchases logged.</p>}
              {batchFeedLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between py-2.5 border-b border-border/50 last:border-0 gap-2">
                  <div className="min-w-0">
                    <span className="text-sm font-medium text-white">{log.feedType}</span>
                    <span className="text-xs text-muted ml-2 hidden sm:inline">· {log.bagsBought} bags @ {formatNaira(log.pricePerBag)}/bag · {formatDate(log.date)}</span>
                  </div>
                  <span className="text-sm font-bold text-accent flex-shrink-0">{formatNaira(log.totalCost)}</span>
                </div>
              ))}
            </div>
            {batchFeedLogs.length > 0 && (
              <div className="flex justify-between items-center pt-3 mt-3 border-t border-border">
                <span className="text-sm font-medium text-muted">Total Feed Cost</span>
                <span className="text-base font-bold text-accent">{formatNaira(feedCost)}</span>
              </div>
            )}
          </Card>
        </div>
      )}

      <Modal open={modal === 'weight'}    onClose={() => setModal(null)} title="Log Weekly Weight">
        <WeightLogForm batchId={batchId} onClose={() => setModal(null)} />
      </Modal>
      <Modal open={modal === 'mortality'} onClose={() => setModal(null)} title="Log Mortality">
        <MortalityForm batchId={batchId} onClose={() => setModal(null)} />
      </Modal>
      <Modal open={modal === 'feed'}      onClose={() => setModal(null)} title="Log Feed Purchase">
        <FeedCostForm batchId={batchId} onClose={() => setModal(null)} />
      </Modal>
    </div>
  )
}
