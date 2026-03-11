import { useState, useCallback } from 'react'
import { PRODUCTS, EXTRAS } from '../data/seedData'
import useAppStore from '../store/useAppStore'
import { todayISO } from '../utils/formatters'

/**
 * POS cart hook — ephemeral state, does NOT persist to store until submitOrder
 */
export const usePOS = () => {
  const [cart, setCart] = useState([])
  const [selectedDrink, setSelectedDrink] = useState(null) // for pending pack
  const [showDrinkModal, setShowDrinkModal] = useState(false)
  const submitOrder = useAppStore((s) => s.submitOrder)
  const activeLocationId = useAppStore((s) => s.activeLocationId)

  const cartTotal = cart.reduce((sum, item) => sum + item.lineTotal, 0)

  const addPack = useCallback((drinkId) => {
    const drink = PRODUCTS.pack.drinkOptions.find((d) => d.id === drinkId)
    setCart((prev) => {
      const existing = prev.find((i) => i.type === 'pack' && i.drinkId === drinkId)
      if (existing) {
        return prev.map((i) =>
          i.type === 'pack' && i.drinkId === drinkId
            ? { ...i, qty: i.qty + 1, lineTotal: (i.qty + 1) * i.unitPrice }
            : i
        )
      }
      return [
        ...prev,
        {
          id: `cart_pack_${drinkId}`,
          type: 'pack',
          productId: 'prod_pack',
          name: `Mr. Chicken Pack (${drink?.name || drinkId})`,
          drinkId,
          qty: 1,
          unitPrice: PRODUCTS.pack.basePrice,
          lineTotal: PRODUCTS.pack.basePrice,
        },
      ]
    })
    setShowDrinkModal(false)
    setSelectedDrink(null)
  }, [])

  const addExtra = useCallback((extraId) => {
    const extra = EXTRAS.find((e) => e.id === extraId)
    if (!extra) return
    setCart((prev) => {
      const existing = prev.find((i) => i.type === 'extra' && i.productId === extraId)
      if (existing) {
        return prev.map((i) =>
          i.type === 'extra' && i.productId === extraId
            ? { ...i, qty: i.qty + 1, lineTotal: (i.qty + 1) * i.unitPrice }
            : i
        )
      }
      return [
        ...prev,
        {
          id: `cart_extra_${extraId}`,
          type: 'extra',
          productId: extraId,
          name: extra.name,
          qty: 1,
          unitPrice: extra.price,
          lineTotal: extra.price,
        },
      ]
    })
  }, [])

  const updateQty = useCallback((cartId, qty) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== cartId))
    } else {
      setCart((prev) =>
        prev.map((i) => (i.id === cartId ? { ...i, qty, lineTotal: qty * i.unitPrice } : i))
      )
    }
  }, [])

  const removeItem = useCallback((cartId) => {
    setCart((prev) => prev.filter((i) => i.id !== cartId))
  }, [])

  const clearCart = useCallback(() => {
    setCart([])
  }, [])

  const confirmOrder = useCallback(
    (paymentMode) => {
      if (cart.length === 0) return null
      const orderId = submitOrder({
        locationId: activeLocationId,
        date: todayISO(),
        items: cart.map((i) => ({
          type: i.type,
          productId: i.productId,
          drinkId: i.drinkId,
          qty: i.qty,
          unitPrice: i.unitPrice,
          lineTotal: i.lineTotal,
        })),
        subtotal: cartTotal,
        paymentMode,
        cashier: 'Attendant',
      })
      clearCart()
      return orderId
    },
    [cart, cartTotal, submitOrder, activeLocationId, clearCart]
  )

  return {
    cart,
    cartTotal,
    addPack,
    addExtra,
    updateQty,
    removeItem,
    clearCart,
    confirmOrder,
    showDrinkModal,
    setShowDrinkModal,
    selectedDrink,
    setSelectedDrink,
  }
}
