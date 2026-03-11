import { useState } from 'react'
import { Plus, Truck, Package, CheckCircle, Clock, X, ArrowRight } from 'lucide-react'
import { Card, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Input, Select, Textarea } from '../../components/ui/Input'
import { StatBlock } from '../../components/ui/StatBlock'
import { EmptyState } from '../../components/ui/EmptyState'
import useAppStore from '../../store/useAppStore'
import { formatDate, todayISO } from '../../utils/formatters'
import { INVENTORY_KEYS, INVENTORY_LABELS } from '../../data/seedData'

const STATUS_META = {
  pending:    { label: 'Pending',     variant: 'warning', icon: Clock },
  in_transit: { label: 'In Transit',  variant: 'info',    icon: Truck },
  received:   { label: 'Received',    variant: 'success', icon: CheckCircle },
  cancelled:  { label: 'Cancelled',   variant: 'muted',   icon: X },
}

function DispatchForm({ onClose }) {
  const { locations, createDispatchOrder, inventory } = useAppStore()
  const hubLocations = locations.filter((l) => l.type === 'hub')
  const qsrLocations = locations.filter((l) => l.type === 'qsr')
  const [form, setForm] = useState({
    fromLocationId: hubLocations[0]?.id || '',
    toLocationId: qsrLocations[0]?.id || '',
    date: todayISO(), notes: '',
    items: INVENTORY_KEYS.reduce((acc, key) => ({ ...acc, [key]: 0 }), {}),
  })
  const setF       = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const setItemQty = (key, qty) => setForm((f) => ({ ...f, items: { ...f.items, [key]: Number(qty) } }))
  const hubStock   = inventory[form.fromLocationId] || {}
  const hasItems   = Object.values(form.items).some((v) => v > 0)

  const handleSubmit = (e) => {
    e.preventDefault()
    const items = INVENTORY_KEYS.filter((key) => form.items[key] > 0).map((key) => ({ inventoryKey: key, qty: form.items[key], label: INVENTORY_LABELS[key] }))
    createDispatchOrder({ fromLocationId: form.fromLocationId, toLocationId: form.toLocationId, date: form.date, items, notes: form.notes })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Select label="From (Hub)" value={form.fromLocationId} onChange={(e) => setF('fromLocationId', e.target.value)}>
          {hubLocations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </Select>
        <Select label="To (Location)" value={form.toLocationId} onChange={(e) => setF('toLocationId', e.target.value)}>
          {qsrLocations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </Select>
      </div>
      <Input label="Date" type="date" value={form.date} onChange={(e) => setF('date', e.target.value)} />
      <div>
        <p className="text-xs font-medium text-muted uppercase tracking-wide mb-2">Items to Dispatch</p>
        <div className="space-y-2">
          {INVENTORY_KEYS.map((key) => (
            <div key={key} className="flex items-center justify-between gap-3 p-2.5 bg-bg border border-border rounded-xl">
              <div>
                <span className="text-sm text-white">{INVENTORY_LABELS[key]}</span>
                <span className="text-xs text-muted ml-2">Stock: {hubStock[key] || 0}</span>
              </div>
              <input
                type="number" min={0} max={hubStock[key] || 0} value={form.items[key] || 0}
                onChange={(e) => setItemQty(key, e.target.value)}
                className="w-20 bg-surface border border-border rounded-lg px-2 py-1.5 text-sm text-white text-right focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
          ))}
        </div>
      </div>
      <Textarea label="Notes" value={form.notes} onChange={(e) => setF('notes', e.target.value)} rows={2} placeholder="e.g. Weekly restock" />
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onClose} fullWidth>Cancel</Button>
        <Button type="submit" disabled={!hasItems} fullWidth>Create Dispatch</Button>
      </div>
    </form>
  )
}

export function HubDispatch() {
  const { dispatchOrders, locations, updateDispatchStatus, inventory } = useAppStore()
  const [showForm, setShowForm]         = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')
  const [tab, setTab]                   = useState('orders')

  const filtered = statusFilter === 'all' ? dispatchOrders : dispatchOrders.filter((d) => d.status === statusFilter)
  const sorted   = [...filtered].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-white">Hub Dispatch</h2>
        <Button icon={Plus} onClick={() => setShowForm(true)}>New Transfer</Button>
      </div>

      <div className="grid grid-cols-3 gap-3 md:gap-4">
        <Card><StatBlock label="Pending"    value={dispatchOrders.filter((d) => d.status === 'pending').length}    icon={Clock}       accentColor="warning" size="sm" /></Card>
        <Card><StatBlock label="In Transit" value={dispatchOrders.filter((d) => d.status === 'in_transit').length} icon={Truck}       accentColor="info"    size="sm" /></Card>
        <Card><StatBlock label="Received"   value={dispatchOrders.filter((d) => d.status === 'received').length}   icon={CheckCircle} accentColor="success" size="sm" /></Card>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-surface border border-border rounded-xl p-1 w-fit">
        {[['orders','Transfer Orders'],['inventory','Inventory']].map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-3 md:px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === t ? 'bg-accent text-white' : 'text-muted hover:text-white'}`}
          >{l}</button>
        ))}
      </div>

      {tab === 'inventory' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {locations.map((loc) => {
            const inv = inventory[loc.id] || {}
            return (
              <Card key={loc.id}>
                <CardHeader title={loc.name} subtitle={loc.type === 'hub' ? 'Warehouse' : 'QSR'} icon={Package} />
                <div className="space-y-2">
                  {INVENTORY_KEYS.map((key) => {
                    const qty = inv[key] || 0
                    return (
                      <div key={key} className="flex justify-between items-center py-1.5 border-b border-border/40 last:border-0">
                        <span className="text-xs text-muted">{INVENTORY_LABELS[key]}</span>
                        <span className={`text-sm font-bold ${qty < 10 ? 'text-danger' : qty < 20 ? 'text-warning' : 'text-success'}`}>{qty}</span>
                      </div>
                    )
                  })}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {tab === 'orders' && (
        <>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {['all', 'pending', 'in_transit', 'received', 'cancelled'].map((s) => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${statusFilter === s ? 'bg-accent text-white' : 'text-muted hover:text-white hover:bg-white/5'}`}
              >
                {s === 'all' ? `All (${dispatchOrders.length})` : STATUS_META[s]?.label || s}
              </button>
            ))}
          </div>

          {sorted.length === 0 ? (
            <EmptyState icon={Truck} title="No dispatch orders" />
          ) : (
            <div className="space-y-3">
              {sorted.map((order) => {
                const from = locations.find((l) => l.id === order.fromLocationId)
                const to   = locations.find((l) => l.id === order.toLocationId)
                const meta = STATUS_META[order.status] || STATUS_META.pending
                return (
                  <Card key={order.id}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                          <Truck size={15} className="text-accent" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-sm font-semibold text-white">{from?.name}</span>
                            <ArrowRight size={11} className="text-muted" />
                            <span className="text-sm font-semibold text-white">{to?.name}</span>
                          </div>
                          <p className="text-xs text-muted">{formatDate(order.date)}</p>
                        </div>
                      </div>
                      <Badge variant={meta.variant} dot>{meta.label}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {order.items.map((item) => (
                        <span key={item.inventoryKey} className="text-xs bg-bg border border-border rounded-md px-2 py-1 text-muted">
                          {item.label}: <strong className="text-white">{item.qty}</strong>
                        </span>
                      ))}
                    </div>
                    {order.notes && <p className="text-xs text-muted italic mb-3">{order.notes}</p>}
                    {order.status === 'pending' && (
                      <div className="flex gap-2 flex-wrap">
                        <Button size="xs" variant="ghost" onClick={() => updateDispatchStatus(order.id, 'in_transit')}>Mark In Transit</Button>
                        <Button size="xs" variant="danger" onClick={() => updateDispatchStatus(order.id, 'cancelled')}>Cancel</Button>
                      </div>
                    )}
                    {order.status === 'in_transit' && (
                      <Button size="xs" variant="success" icon={CheckCircle} onClick={() => updateDispatchStatus(order.id, 'received')}>Mark Received</Button>
                    )}
                    {order.status === 'received' && (
                      <p className="text-xs text-success flex items-center gap-1"><CheckCircle size={11} /> Received {formatDate(order.receivedAt)}</p>
                    )}
                  </Card>
                )
              })}
            </div>
          )}
        </>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="New Transfer Order" width="max-w-lg">
        <DispatchForm onClose={() => setShowForm(false)} />
      </Modal>
    </div>
  )
}
