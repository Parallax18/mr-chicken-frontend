import { useState } from 'react'
import {
  ShoppingCart, Trash2, Plus, Minus, X, Check,
  ChevronUp, ChevronDown, Utensils, Droplets, Coffee, Milk, Sandwich, Drumstick
} from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import { usePOS } from '../../hooks/usePOS'
import useAppStore from '../../store/useAppStore'
import { PRODUCTS, EXTRAS, INVENTORY_LABELS } from '../../data/seedData'
import { formatNaira } from '../../utils/formatters'

// Drink icon map — Lucide only
const DRINK_ICONS = {
  drink_zobo: Droplets,
  drink_kunu: Coffee,
  drink_soy:  Milk,
}

// Extra icon map
const EXTRA_ICONS = {
  extra_sandwich: Sandwich,
  extra_wings:    Drumstick,
  extra_zobo:     Droplets,
  extra_kunu:     Coffee,
  extra_soy:      Milk,
}

// ─── Drink Picker ─────────────────────────────────────────────────────────────
function DrinkPickerModal({ open, onSelect, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title="Choose a drink" width="max-w-xs">
      <div className="grid grid-cols-3 gap-2">
        {PRODUCTS.pack.drinkOptions.map((drink) => {
          const Icon = DRINK_ICONS[drink.id] || Droplets
          return (
            <button
              key={drink.id}
              onClick={() => onSelect(drink.id)}
              className="flex flex-col items-center gap-2 p-4 rounded-lg border border-border hover:border-white/20 hover:bg-white/5 transition-colors active:scale-95"
            >
              <Icon size={22} className="text-muted" strokeWidth={1.5} />
              <span className="text-xs font-medium text-white">{drink.name}</span>
            </button>
          )
        })}
      </div>
    </Modal>
  )
}

// ─── Payment Modal ─────────────────────────────────────────────────────────────
function PaymentModal({ open, cart, cartTotal, onConfirm, onClose }) {
  const [mode, setMode]       = useState(null)
  const [success, setSuccess] = useState(false)

  const confirm = () => {
    if (!mode) return
    onConfirm(mode)
    setSuccess(true)
    setTimeout(() => { setSuccess(false); setMode(null); onClose() }, 1600)
  }

  if (success) return (
    <Modal open={open} onClose={onClose} title="" width="max-w-xs">
      <div className="flex flex-col items-center py-8 gap-3 text-center">
        <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
          <Check size={22} className="text-success" />
        </div>
        <p className="font-semibold text-white">Order confirmed</p>
        <p className="text-sm text-muted">{formatNaira(cartTotal)}</p>
      </div>
    </Modal>
  )

  const modes = [
    { id: 'cash',         label: 'Cash',         sub: 'Physical cash' },
    { id: 'transfer',     label: 'Transfer',     sub: 'Bank transfer' },
    { id: 'pos_terminal', label: 'POS Terminal', sub: 'Card payment' },
  ]

  return (
    <Modal
      open={open} onClose={onClose} title="Complete payment"
      width="max-w-sm"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={confirm} disabled={!mode}>
            {mode ? `Confirm — ${formatNaira(cartTotal)}` : 'Select method'}
          </Button>
        </>
      }
    >
      {/* Summary */}
      <div className="mb-4 space-y-1">
        {cart.map((item) => (
          <div key={item.id} className="flex justify-between text-sm py-1">
            <span className="text-muted">{item.name} ×{item.qty}</span>
            <span className="text-white">{formatNaira(item.lineTotal)}</span>
          </div>
        ))}
        <div className="flex justify-between pt-2 border-t border-border text-sm font-semibold">
          <span className="text-white">Total</span>
          <span className="text-accent">{formatNaira(cartTotal)}</span>
        </div>
      </div>

      <div className="space-y-1.5">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`w-full flex items-center justify-between px-3 py-3 rounded-lg border transition-colors ${
              mode === m.id
                ? 'border-accent/40 bg-accent/8 text-white'
                : 'border-border hover:bg-white/5 text-muted hover:text-white'
            }`}
          >
            <div className="text-left">
              <p className="text-sm font-medium">{m.label}</p>
              <p className="text-xs opacity-60">{m.sub}</p>
            </div>
            {mode === m.id && <Check size={14} className="text-accent" />}
          </button>
        ))}
      </div>
    </Modal>
  )
}

// ─── Cart Content ──────────────────────────────────────────────────────────────
function CartContent({ cart, cartTotal, updateQty, removeItem, clearCart, onCheckout }) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-white">Order</span>
          {cart.length > 0 && (
            <Badge variant="default" size="xs">{cart.reduce((s, i) => s + i.qty, 0)}</Badge>
          )}
        </div>
        {cart.length > 0 && (
          <button onClick={clearCart} className="text-xs text-muted hover:text-danger transition-colors flex items-center gap-1">
            <Trash2 size={11} /> Clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 min-h-0">
        {cart.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full py-12 text-center">
            <ShoppingCart size={24} className="text-muted/30 mb-2" strokeWidth={1.5} />
            <p className="text-sm text-muted">Cart is empty</p>
          </div>
        )}
        {cart.map((item) => (
          <div key={item.id} className="bg-surfaceAlt rounded-lg p-3 border border-border/50">
            <div className="flex items-start justify-between gap-2 mb-2">
              <p className="text-xs font-medium text-white leading-tight">{item.name}</p>
              <button onClick={() => removeItem(item.id)} className="text-muted hover:text-danger transition-colors flex-shrink-0">
                <X size={12} />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <button onClick={() => updateQty(item.id, item.qty - 1)} className="w-5 h-5 rounded border border-border hover:bg-white/8 flex items-center justify-center text-muted hover:text-white transition-colors">
                  <Minus size={9} />
                </button>
                <span className="text-sm font-semibold text-white w-4 text-center">{item.qty}</span>
                <button onClick={() => updateQty(item.id, item.qty + 1)} className="w-5 h-5 rounded border border-border hover:bg-white/8 flex items-center justify-center text-muted hover:text-white transition-colors">
                  <Plus size={9} />
                </button>
              </div>
              <span className="text-sm font-semibold text-white">{formatNaira(item.lineTotal)}</span>
            </div>
          </div>
        ))}
      </div>

      {cart.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border">
          <div className="flex justify-between items-baseline mb-3">
            <span className="text-xs text-muted">Total</span>
            <span className="text-lg font-semibold text-white">{formatNaira(cartTotal)}</span>
          </div>
          <Button fullWidth onClick={onCheckout}>Checkout</Button>
        </div>
      )}
    </div>
  )
}

// ─── POS Terminal ──────────────────────────────────────────────────────────────
export function POSTerminal() {
  const { activeLocationId, locations, inventory } = useAppStore()
  const { cart, cartTotal, addPack, addExtra, updateQty, removeItem, clearCart, confirmOrder, showDrinkModal, setShowDrinkModal } = usePOS()
  const [showPayment, setShowPayment]         = useState(false)
  const [cartDrawerOpen, setCartDrawerOpen]   = useState(false)

  const loc           = locations.find((l) => l.id === activeLocationId)
  const inv           = inventory[activeLocationId] || {}
  const totalItems    = cart.reduce((s, i) => s + i.qty, 0)
  const canAddPack    = (inv.sandwich || 0) > 0 && (inv.wings || 0) > 0

  const getStock = (key) => inv[key] || 0

  return (
    <>
      <div className="flex gap-4 h-[calc(100vh-7rem)] md:h-[calc(100vh-8rem)]">
        {/* Products */}
        <div className="flex-1 flex flex-col gap-4 overflow-y-auto pb-24 lg:pb-0">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs text-muted">Location</p>
              <p className="text-base font-semibold text-white">{loc?.name}</p>
            </div>
            {/* Stock indicators */}
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(INVENTORY_LABELS).map(([key, label]) => {
                const qty = getStock(key)
                return (
                  <span key={key} className={`text-xs px-2 py-1 rounded border ${
                    qty < 5  ? 'border-danger/20 text-danger' :
                    qty < 15 ? 'border-warning/20 text-warning' :
                               'border-border text-muted'
                  }`}>
                    {label.split(' ')[0]} <strong className="text-white">{qty}</strong>
                  </span>
                )
              })}
            </div>
          </div>

          {/* The Pack */}
          <div>
            <p className="text-xs text-muted mb-2">Main product</p>
            <button
              onClick={() => canAddPack && setShowDrinkModal(true)}
              disabled={!canAddPack}
              className={`w-full rounded-xl border p-6 flex flex-col items-center gap-3 transition-colors ${
                canAddPack
                  ? 'border-border hover:border-white/15 hover:bg-surface cursor-pointer'
                  : 'border-border opacity-40 cursor-not-allowed'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                <Utensils size={22} className="text-accent" strokeWidth={1.5} />
              </div>
              <div className="text-center">
                <p className="font-semibold text-white">Mr. Chicken Pack</p>
                <p className="text-xs text-muted mt-0.5">Sandwich + Wings + Drink of choice</p>
              </div>
              <p className="text-xl font-semibold text-white">{formatNaira(PRODUCTS.pack.basePrice)}</p>
              {!canAddPack && <Badge variant="danger" size="xs">Out of stock</Badge>}
            </button>
          </div>

          {/* Extras */}
          <div>
            <p className="text-xs text-muted mb-2">Extras</p>
            <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-3 xl:grid-cols-5 gap-2">
              {EXTRAS.map((extra) => {
                const stock   = getStock(extra.inventoryKey)
                const inStock = stock > 0
                const Icon    = EXTRA_ICONS[extra.id] || Plus
                return (
                  <button
                    key={extra.id}
                    onClick={() => inStock && addExtra(extra.id)}
                    disabled={!inStock}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border transition-colors ${
                      inStock
                        ? 'border-border hover:border-white/15 hover:bg-surface cursor-pointer'
                        : 'border-border opacity-30 cursor-not-allowed'
                    }`}
                  >
                    <Icon size={18} className={inStock ? 'text-muted' : 'text-muted'} strokeWidth={1.5} />
                    <span className="text-xs font-medium text-white text-center leading-tight">{extra.name}</span>
                    <span className="text-xs text-muted">{formatNaira(extra.price)}</span>
                    <span className="text-[10px] text-muted">{stock} left</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Desktop cart */}
        <div className="hidden lg:flex w-64 bg-surface rounded-lg p-4 flex-shrink-0 flex-col border border-border/50">
          <CartContent cart={cart} cartTotal={cartTotal} updateQty={updateQty} removeItem={removeItem} clearCart={clearCart} onCheckout={() => setShowPayment(true)} />
        </div>
      </div>

      {/* Mobile cart button */}
      {!cartDrawerOpen && (
        <div className="fixed bottom-20 left-4 right-4 z-30 lg:hidden">
          <button
            onClick={() => setCartDrawerOpen(true)}
            className="w-full flex items-center justify-between bg-accent text-white rounded-xl px-4 py-3.5 shadow-lg shadow-accent/20 active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-2.5">
              <ShoppingCart size={16} />
              <span className="font-medium text-sm">
                {totalItems > 0 ? `${totalItems} item${totalItems !== 1 ? 's' : ''}` : 'View cart'}
              </span>
            </div>
            {totalItems > 0 && (
              <div className="flex items-center gap-2">
                <span className="font-semibold">{formatNaira(cartTotal)}</span>
                <ChevronUp size={15} />
              </div>
            )}
          </button>
        </div>
      )}

      {/* Mobile cart drawer */}
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/50" onClick={() => setCartDrawerOpen(false)} />
          <div className="relative bg-surfaceAlt border-t border-border rounded-t-xl px-4 pt-3 pb-6 max-h-[70vh] flex flex-col">
            <div className="w-8 h-0.5 bg-border rounded-full mx-auto mb-3" />
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-white">Your order</span>
              <button onClick={() => setCartDrawerOpen(false)}><ChevronDown size={18} className="text-muted" /></button>
            </div>
            <div className="flex-1 overflow-y-auto min-h-0">
              <CartContent cart={cart} cartTotal={cartTotal} updateQty={updateQty} removeItem={removeItem} clearCart={clearCart}
                onCheckout={() => { setCartDrawerOpen(false); setShowPayment(true) }} />
            </div>
          </div>
        </div>
      )}

      <DrinkPickerModal
        open={showDrinkModal}
        onSelect={(id) => { addPack(id); setShowDrinkModal(false) }}
        onClose={() => setShowDrinkModal(false)}
      />
      <PaymentModal
        open={showPayment} cart={cart} cartTotal={cartTotal}
        onConfirm={(m) => { confirmOrder(m); setCartDrawerOpen(false) }}
        onClose={() => setShowPayment(false)}
      />
    </>
  )
}
