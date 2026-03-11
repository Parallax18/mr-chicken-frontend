import { useState } from 'react'
import { ClipboardCheck, AlertTriangle, CheckCircle, Plus } from 'lucide-react'
import { Card, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Input, Select, Textarea } from '../../components/ui/Input'
import { EmptyState } from '../../components/ui/EmptyState'
import useAppStore from '../../store/useAppStore'
import { formatNaira, formatDate } from '../../utils/formatters'
import { calculateDiscrepancy, isFlagged, formatDiscrepancy } from '../../utils/reconciliation'

function ReconciliationForm({ onClose }) {
  const { locations, addReconciliationLog, getExpectedCashByLocation } = useAppStore()
  const qsrLocations = locations.filter((l) => l.type === 'qsr')
  const today = new Date().toISOString().split('T')[0]
  const [form, setForm] = useState({
    locationId: qsrLocations[0]?.id || '',
    date: today,
    actualCash: '', actualTransfer: '', actualPosTerminal: '',
    notes: '',
  })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const expectedCash        = getExpectedCashByLocation(form.locationId, form.date, 'cash')
  const expectedTransfer    = getExpectedCashByLocation(form.locationId, form.date, 'transfer')
  const expectedPosTerminal = getExpectedCashByLocation(form.locationId, form.date, 'pos_terminal')
  const actualCash          = Number(form.actualCash)        || 0
  const actualTransfer      = Number(form.actualTransfer)    || 0
  const actualPosTerminal   = Number(form.actualPosTerminal) || 0
  const totalExpected       = expectedCash + expectedTransfer + expectedPosTerminal
  const totalActual         = actualCash + actualTransfer + actualPosTerminal
  const discrepancy         = calculateDiscrepancy(totalExpected, totalActual)
  const flagged             = isFlagged(discrepancy)
  const { label: discLabel, color: discColor } = formatDiscrepancy(discrepancy)

  const handleSubmit = (e) => {
    e.preventDefault()
    addReconciliationLog({
      locationId: form.locationId, date: form.date,
      expectedCash, actualCash, expectedTransfer, actualTransfer,
      expectedPosTerminal, actualPosTerminal, discrepancy, flagged, notes: form.notes,
    })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Select label="Location" value={form.locationId} onChange={(e) => set('locationId', e.target.value)}>
          {qsrLocations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </Select>
        <Input label="Date" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} max={today} />
      </div>

      <div className="bg-bg border border-border rounded-xl overflow-hidden">
        <div className="grid grid-cols-3 text-xs text-muted font-medium uppercase px-3 py-2.5 border-b border-border bg-surface">
          <span>Mode</span><span className="text-center">Expected</span><span className="text-right">Actual</span>
        </div>
        {[
          { mode: 'Cash',     key: 'actualCash',        expected: expectedCash },
          { mode: 'Transfer', key: 'actualTransfer',    expected: expectedTransfer },
          { mode: 'POS',      key: 'actualPosTerminal', expected: expectedPosTerminal },
        ].map(({ mode, key, expected }) => (
          <div key={key} className="grid grid-cols-3 items-center px-3 py-3 border-b border-border/50 last:border-0">
            <span className="text-sm text-white">{mode}</span>
            <span className="text-sm text-muted text-center">{formatNaira(expected)}</span>
            <input
              type="number" min={0} value={form[key]}
              onChange={(e) => set(key, e.target.value)} placeholder="0"
              className="bg-surface border border-border rounded-lg px-2 py-1.5 text-sm text-white text-right focus:outline-none focus:ring-1 focus:ring-accent w-full"
            />
          </div>
        ))}
        <div className={`grid grid-cols-3 items-center px-3 py-3 font-bold text-sm ${flagged ? 'bg-danger/10' : 'bg-success/10'}`}>
          <span className="text-white">Total</span>
          <span className="text-muted text-center">{formatNaira(totalExpected)}</span>
          <span className={`text-right text-${discColor}`}>{discLabel}</span>
        </div>
      </div>

      {flagged && (
        <div className="flex items-center gap-2 p-3 bg-danger/10 border border-danger/20 rounded-xl">
          <AlertTriangle size={14} className="text-danger flex-shrink-0" />
          <p className="text-xs text-danger">Discrepancy of {formatNaira(Math.abs(discrepancy))} will be flagged.</p>
        </div>
      )}
      <Textarea label="Notes" value={form.notes} onChange={(e) => set('notes', e.target.value)} rows={2} />
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onClose} fullWidth>Cancel</Button>
        <Button type="submit" fullWidth>Submit</Button>
      </div>
    </form>
  )
}

export function Reconciliation() {
  const { reconciliationLogs, locations } = useAppStore()
  const [showForm, setShowForm]           = useState(false)
  const [filterLocation, setFilterLocation] = useState('all')

  const qsrLocations = locations.filter((l) => l.type === 'qsr')
  const filtered = (filterLocation === 'all' ? reconciliationLogs : reconciliationLogs.filter((r) => r.locationId === filterLocation))
  const sorted   = [...filtered].sort((a, b) => b.date.localeCompare(a.date))
  const flaggedCount = reconciliationLogs.filter((r) => r.flagged).length

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Daily Reconciliation</h2>
          <p className="text-sm text-muted">System expected vs physical cash</p>
        </div>
        <Button icon={Plus} onClick={() => setShowForm(true)}>New Reconciliation</Button>
      </div>

      <div className="grid grid-cols-3 gap-3 md:gap-4">
        <Card>
          <div className="flex items-center gap-2 mb-1"><ClipboardCheck size={14} className="text-accent" /><span className="text-xs text-muted uppercase">Total</span></div>
          <p className="text-xl md:text-2xl font-bold text-white">{reconciliationLogs.length}</p>
        </Card>
        <Card>
          <div className="flex items-center gap-2 mb-1"><AlertTriangle size={14} className="text-danger" /><span className="text-xs text-muted uppercase">Flagged</span></div>
          <p className="text-xl md:text-2xl font-bold text-danger">{flaggedCount}</p>
        </Card>
        <Card>
          <div className="flex items-center gap-2 mb-1"><CheckCircle size={14} className="text-success" /><span className="text-xs text-muted uppercase">Clean</span></div>
          <p className="text-xl md:text-2xl font-bold text-success">{reconciliationLogs.length - flaggedCount}</p>
        </Card>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {['all', ...qsrLocations.map((l) => l.id)].map((id) => (
          <button key={id} onClick={() => setFilterLocation(id)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filterLocation === id ? 'bg-accent text-white' : 'text-muted hover:text-white hover:bg-white/5'
            }`}
          >
            {id === 'all' ? 'All' : locations.find((l) => l.id === id)?.name}
          </button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="No reconciliations yet" />
      ) : (
        <Card padding={false}>
          <div className="divide-y divide-border">
            {sorted.map((rec) => {
              const loc = locations.find((l) => l.id === rec.locationId)
              const totalExpected = rec.expectedCash + rec.expectedTransfer + rec.expectedPosTerminal
              const totalActual   = rec.actualCash + rec.actualTransfer + rec.actualPosTerminal
              const { label, color } = formatDiscrepancy(rec.discrepancy)
              return (
                <div key={rec.id} className={`p-4 ${rec.flagged ? 'bg-danger/5' : ''}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {rec.flagged ? <AlertTriangle size={15} className="text-danger" /> : <CheckCircle size={15} className="text-success" />}
                      <div>
                        <p className="text-sm font-semibold text-white">{loc?.name}</p>
                        <p className="text-xs text-muted">{formatDate(rec.date)}</p>
                      </div>
                    </div>
                    <Badge variant={color === 'success' ? 'success' : color === 'danger' ? 'danger' : 'warning'}>{label}</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                    {[
                      { label: 'Cash',     expected: rec.expectedCash,        actual: rec.actualCash },
                      { label: 'Transfer', expected: rec.expectedTransfer,    actual: rec.actualTransfer },
                      { label: 'POS',      expected: rec.expectedPosTerminal, actual: rec.actualPosTerminal },
                    ].map(({ label: l, expected, actual }) => {
                      const diff = actual - expected
                      return (
                        <div key={l} className="bg-bg/60 rounded-lg p-2">
                          <p className="text-muted mb-1">{l}</p>
                          <p className="text-white">Exp: {formatNaira(expected)}</p>
                          <p className={diff < 0 ? 'text-danger' : diff > 0 ? 'text-warning' : 'text-success'}>
                            Act: {formatNaira(actual)}
                          </p>
                        </div>
                      )
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs pt-2 border-t border-border/50">
                    <span className="text-muted">Expected: <strong className="text-white">{formatNaira(totalExpected)}</strong></span>
                    <span className="text-muted">Actual: <strong className="text-white">{formatNaira(totalActual)}</strong></span>
                    {rec.notes && <p className="text-muted italic">{rec.notes}</p>}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="New Reconciliation" width="max-w-xl">
        <ReconciliationForm onClose={() => setShowForm(false)} />
      </Modal>
    </div>
  )
}
