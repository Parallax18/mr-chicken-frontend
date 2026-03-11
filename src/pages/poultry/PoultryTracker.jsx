import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Bird, TrendingUp, AlertTriangle, DollarSign, ArrowRight } from 'lucide-react'
import { Card, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Input, Select, Textarea } from '../../components/ui/Input'
import { StatBlock } from '../../components/ui/StatBlock'
import { EmptyState } from '../../components/ui/EmptyState'
import useAppStore from '../../store/useAppStore'
import { formatNaira, formatDate, formatPercent, statusLabel } from '../../utils/formatters'
import { ROSS_308_TARGETS } from '../../data/seedData'

function BatchForm({ onClose }) {
  const addPoultryBatch = useAppStore((s) => s.addPoultryBatch)
  const [form, setForm] = useState({
    name: '', startDate: new Date().toISOString().split('T')[0],
    initialCount: 500, breed: 'Ross 308',
    docPricePerBird: 600,
    vaccinationCost: 0, miscCost: 0, notes: ''
  })

  const docCost = Number(form.docPricePerBird) * Number(form.initialCount)

  const handleSubmit = (e) => {
    e.preventDefault()
    addPoultryBatch({
      ...form,
      initialCount: Number(form.initialCount),
      docPricePerBird: Number(form.docPricePerBird),
      docCost,
      vaccinationCost: Number(form.vaccinationCost),
      miscCost: Number(form.miscCost),
      targetWeightByWeek: ROSS_308_TARGETS,
    })
    onClose()
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Batch Name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Batch C — April 2026" required />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input label="Start Date" type="date" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} required />
        <Input label="Initial Bird Count" type="number" value={form.initialCount} onChange={(e) => set('initialCount', e.target.value)} min={1} required />
      </div>
      <Input label="Breed" value={form.breed} onChange={(e) => set('breed', e.target.value)} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input label="Price per DOC (₦)" type="number" value={form.docPricePerBird} onChange={(e) => set('docPricePerBird', e.target.value)} placeholder="e.g. 600" required />
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-muted uppercase tracking-wide">Total DOC Cost</label>
          <div className="flex items-center px-3 py-2.5 bg-bg border border-border rounded-lg">
            <span className="text-sm font-bold text-accent">₦{docCost.toLocaleString()}</span>
            <span className="text-xs text-muted ml-2">({Number(form.initialCount).toLocaleString()} birds)</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input label="Vaccination Cost (₦)" type="number" value={form.vaccinationCost} onChange={(e) => set('vaccinationCost', e.target.value)} />
        <Input label="Misc Cost (₦)" type="number" value={form.miscCost} onChange={(e) => set('miscCost', e.target.value)} />
      </div>
      <Textarea label="Notes" value={form.notes} onChange={(e) => set('notes', e.target.value)} rows={2} />
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onClose} fullWidth>Cancel</Button>
        <Button type="submit" fullWidth>Create Batch</Button>
      </div>
    </form>
  )
}

export function PoultryTracker() {
  const { poultryBatches, getBatchMortality, getBatchFeedCost, getBatchCostPerKg } = useAppStore()
  const [showForm, setShowForm]     = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')

  const filtered = statusFilter === 'all' ? poultryBatches : poultryBatches.filter((b) => b.status === statusFilter)

  const totalBirds = poultryBatches
    .filter((b) => b.status === 'active')
    .reduce((sum, b) => sum + b.initialCount - getBatchMortality(b.id), 0)

  const avgMortalityRate = poultryBatches.length > 0
    ? poultryBatches.reduce((sum, b) => sum + (getBatchMortality(b.id) / b.initialCount) * 100, 0) / poultryBatches.length
    : 0

  const totalFeedSpend = poultryBatches.reduce((sum, b) => sum + getBatchFeedCost(b.id), 0)

  const statusColors = { active: 'success', closed: 'muted', sold: 'info' }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <Card><StatBlock label="Active Batches"  value={poultryBatches.filter((b) => b.status === 'active').length} icon={Bird}          accentColor="accent"  size="sm" /></Card>
        <Card><StatBlock label="Live Birds"       value={totalBirds.toLocaleString()}                                icon={TrendingUp}    accentColor="success" size="sm" /></Card>
        <Card><StatBlock label="Avg Mortality"    value={formatPercent(avgMortalityRate)}                            icon={AlertTriangle}  accentColor="danger"  size="sm" /></Card>
        <Card><StatBlock label="Feed Spend"       value={formatNaira(totalFeedSpend)}                                icon={DollarSign}    accentColor="warning" size="sm" /></Card>
      </div>

      {/* Filter + New button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {['all', 'active', 'closed', 'sold'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${
                statusFilter === s ? 'bg-accent text-white' : 'text-muted hover:text-white hover:bg-white/5'
              }`}
            >
              {s === 'all' ? `All (${poultryBatches.length})` : statusLabel(s)}
            </button>
          ))}
        </div>
        <Button icon={Plus} onClick={() => setShowForm(true)} size="sm">New Batch</Button>
      </div>

      {/* Batch grid */}
      {filtered.length === 0 ? (
        <EmptyState icon={Bird} title="No batches found" description="Create your first poultry batch to start tracking." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((batch) => {
            const mortality     = getBatchMortality(batch.id)
            const mortalityRate = (mortality / batch.initialCount) * 100
            const costPerKg     = getBatchCostPerKg(batch.id)
            const surviving     = batch.initialCount - mortality

            return (
              <Link key={batch.id} to={`/poultry/${batch.id}`}>
                <Card hover>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-white text-sm">{batch.name}</h3>
                      <p className="text-xs text-muted mt-0.5">Started {formatDate(batch.startDate)}</p>
                    </div>
                    <Badge variant={statusColors[batch.status] || 'default'} dot>{statusLabel(batch.status)}</Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-2 py-3 border-y border-border">
                    <div className="text-center">
                      <p className="text-lg font-bold text-white">{surviving.toLocaleString()}</p>
                      <p className="text-xs text-muted">Birds</p>
                    </div>
                    <div className="text-center">
                      <p className={`text-lg font-bold ${mortalityRate > 5 ? 'text-danger' : 'text-success'}`}>
                        {formatPercent(mortalityRate)}
                      </p>
                      <p className="text-xs text-muted">Mortality</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-accent">
                        {costPerKg > 0 ? `₦${costPerKg.toLocaleString()}` : '—'}
                      </p>
                      <p className="text-xs text-muted">Cost/kg</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <p className="text-xs text-muted">{batch.breed} · {batch.initialCount} initial</p>
                    <ArrowRight size={14} className="text-muted" />
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="New Poultry Batch">
        <BatchForm onClose={() => setShowForm(false)} />
      </Modal>
    </div>
  )
}
