import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Plus, Edit2, CheckCircle, Building2, Store, ArrowRight } from 'lucide-react'
import { Card, CardHeader } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Input, Select } from '../../components/ui/Input'
import { StatBlock } from '../../components/ui/StatBlock'
import useAppStore from '../../store/useAppStore'
import { INVENTORY_KEYS, INVENTORY_LABELS } from '../../data/seedData'
import { formatNaira } from '../../utils/formatters'

function LocationForm({ existing, onClose }) {
  const { addLocation, updateLocation } = useAppStore()
  const isEdit = !!existing
  const [form, setForm] = useState({
    name: existing?.name || '', type: existing?.type || 'qsr',
    address: existing?.address || '', status: existing?.status || 'active',
  })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const handleSubmit = (e) => {
    e.preventDefault()
    isEdit ? updateLocation(existing.id, form) : addLocation(form)
    onClose()
  }
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Location Name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. North Gate" required />
      <div className="grid grid-cols-2 gap-3">
        <Select label="Type" value={form.type} onChange={(e) => set('type', e.target.value)}>
          <option value="qsr">QSR (Restaurant)</option>
          <option value="hub">Hub (Warehouse)</option>
        </Select>
        <Select label="Status" value={form.status} onChange={(e) => set('status', e.target.value)}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
      </div>
      <Input label="Address" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Street address" />
      <div className="flex gap-3 pt-2">
        <Button type="button" variant="ghost" onClick={onClose} fullWidth>Cancel</Button>
        <Button type="submit" fullWidth>{isEdit ? 'Update' : 'Add Location'}</Button>
      </div>
    </form>
  )
}

export function LocationManager() {
  const { locations, inventory, salesOrders } = useAppStore()
  const [showForm, setShowForm]           = useState(false)
  const [editLocation, setEditLocation]   = useState(null)
  const activeLocations = locations.filter((l) => l.status === 'active')
  const qsrLocations    = locations.filter((l) => l.type === 'qsr')

  const getRevenue30 = (locId) => {
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 30)
    return salesOrders.filter((o) => o.locationId === locId && new Date(o.date) >= cutoff).reduce((s, o) => s + o.subtotal, 0)
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">Location Manager</h2>
          <p className="text-sm text-muted">Manage all hubs and QSR outlets</p>
        </div>
        <Button icon={Plus} onClick={() => { setEditLocation(null); setShowForm(true) }}>Add Location</Button>
      </div>

      <div className="grid grid-cols-3 gap-3 md:gap-4">
        <Card><StatBlock label="Total"  value={locations.length}       icon={MapPin}      accentColor="accent"  size="sm" /></Card>
        <Card><StatBlock label="QSR"    value={qsrLocations.length}    icon={Store}       accentColor="info"    size="sm" /></Card>
        <Card><StatBlock label="Active" value={activeLocations.length} icon={CheckCircle} accentColor="success" size="sm" /></Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {locations.map((loc) => {
          const Icon         = loc.type === 'hub' ? Building2 : Store
          const inv          = inventory[loc.id] || {}
          const revenue30    = getRevenue30(loc.id)
          const lowStockItems = INVENTORY_KEYS.filter((k) => (inv[k] || 0) < 10)

          return (
            <Card key={loc.id}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <Icon size={18} className="text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{loc.name}</h3>
                    <p className="text-xs text-muted">{loc.type === 'hub' ? 'Hub / Warehouse' : 'QSR Restaurant'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={loc.status === 'active' ? 'success' : 'muted'} dot size="xs">{loc.status}</Badge>
                  <button
                    onClick={() => { setEditLocation(loc); setShowForm(true) }}
                    className="w-7 h-7 rounded-lg border border-border hover:bg-white/5 flex items-center justify-center text-muted hover:text-white transition-colors"
                  >
                    <Edit2 size={12} />
                  </button>
                </div>
              </div>

              {loc.address && (
                <p className="text-xs text-muted mb-3 flex items-center gap-1">
                  <MapPin size={11} /> {loc.address}
                </p>
              )}

              <div className="bg-bg border border-border rounded-xl p-3 mb-3">
                <p className="text-xs text-muted mb-2 font-medium">Current Stock</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                  {INVENTORY_KEYS.map((key) => {
                    const qty = inv[key] || 0
                    return (
                      <div key={key} className="flex justify-between text-xs">
                        <span className="text-muted">{INVENTORY_LABELS[key].split(' ')[0]}</span>
                        <span className={`font-medium ${qty < 10 ? 'text-danger' : qty < 20 ? 'text-warning' : 'text-white'}`}>{qty}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted">30-day Revenue</p>
                  <p className="text-base font-bold text-accent">{formatNaira(revenue30)}</p>
                </div>
                <div className="flex items-center gap-2">
                  {lowStockItems.length > 0 && <Badge variant="danger" size="xs">{lowStockItems.length} low</Badge>}
                  <Link to={`/locations/${loc.id}`} className="flex items-center gap-1 text-xs text-accent hover:underline">
                    Details <ArrowRight size={11} />
                  </Link>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditLocation(null) }} title={editLocation ? `Edit — ${editLocation.name}` : 'Add Location'}>
        <LocationForm existing={editLocation} onClose={() => { setShowForm(false); setEditLocation(null) }} />
      </Modal>
    </div>
  )
}
