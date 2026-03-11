import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  seedLocations,
  seedInventory,
  seedSalesOrders,
  seedReconciliations,
  seedLedgerEntries,
  seedDispatchOrders,
  seedPoultryBatches,
  seedWeightLogs,
  seedMortalityLogs,
  seedFeedCostLogs,
} from '../data/seedData'

const generateId = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`

const useAppStore = create(
  persist(
    (set, get) => ({
      // ── App-level ──────────────────────────────────────────────────────────
      activeLocationId: 'loc_highlevel',
      setActiveLocation: (locationId) => set({ activeLocationId: locationId }),

      // ── Locations ──────────────────────────────────────────────────────────
      locations: seedLocations,

      addLocation: (location) =>
        set((s) => ({
          locations: [...s.locations, { ...location, id: generateId('loc'), status: 'active' }],
        })),

      updateLocation: (id, changes) =>
        set((s) => ({
          locations: s.locations.map((l) => (l.id === id ? { ...l, ...changes } : l)),
        })),

      // ── Inventory ──────────────────────────────────────────────────────────
      inventory: seedInventory,

      getInventory: (locationId) => get().inventory[locationId] || {},

      adjustInventory: (locationId, key, delta) =>
        set((s) => ({
          inventory: {
            ...s.inventory,
            [locationId]: {
              ...s.inventory[locationId],
              [key]: Math.max(0, (s.inventory[locationId]?.[key] ?? 0) + delta),
            },
          },
        })),

      // ── POS / Sales Orders ─────────────────────────────────────────────────
      salesOrders: seedSalesOrders,

      submitOrder: (order) => {
        const id = generateId('so')
        const fullOrder = { ...order, id, status: 'completed', createdAt: new Date().toISOString() }
        const { activeLocationId } = get()
        const locationId = order.locationId || activeLocationId

        // Deduct inventory for each item in the order
        order.items.forEach((item) => {
          if (item.type === 'pack') {
            get().adjustInventory(locationId, 'sandwich', -item.qty)
            get().adjustInventory(locationId, 'wings', -item.qty)
            // deduct the drink type selected
            const drinkKey = item.drinkId.replace('drink_', '')
            get().adjustInventory(locationId, drinkKey, -item.qty)
          } else if (item.type === 'extra') {
            // find inventory key from EXTRAS
            const extraKeys = {
              extra_sandwich: 'sandwich',
              extra_wings: 'wings',
              extra_zobo: 'zobo',
              extra_kunu: 'kunu',
              extra_soy: 'soy',
            }
            const key = extraKeys[item.productId]
            if (key) get().adjustInventory(locationId, key, -item.qty)
          }
        })

        // Auto-generate ledger income entry
        const ledgerEntry = {
          id: generateId('led'),
          date: order.date || new Date().toISOString().split('T')[0],
          type: 'income',
          category: 'sales',
          description: `POS Sale — ${get().locations.find((l) => l.id === locationId)?.name || locationId}`,
          amount: order.subtotal,
          locationId,
          source: 'pos_auto',
          createdAt: new Date().toISOString(),
        }

        set((s) => ({
          salesOrders: [...s.salesOrders, fullOrder],
          ledgerEntries: [...s.ledgerEntries, ledgerEntry],
        }))

        return id
      },

      // ── Reconciliation ─────────────────────────────────────────────────────
      reconciliationLogs: seedReconciliations,

      addReconciliationLog: (log) =>
        set((s) => ({
          reconciliationLogs: [
            ...s.reconciliationLogs,
            { ...log, id: generateId('rec'), submittedAt: new Date().toISOString() },
          ],
        })),

      // ── Financial Ledger ───────────────────────────────────────────────────
      ledgerEntries: seedLedgerEntries,

      addLedgerEntry: (entry) =>
        set((s) => ({
          ledgerEntries: [
            ...s.ledgerEntries,
            { ...entry, id: generateId('led'), createdAt: new Date().toISOString() },
          ],
        })),

      deleteLedgerEntry: (id) =>
        set((s) => ({
          ledgerEntries: s.ledgerEntries.filter((e) => e.id !== id),
        })),

      // ── Dispatch Orders ────────────────────────────────────────────────────
      dispatchOrders: seedDispatchOrders,

      createDispatchOrder: (order) => {
        const id = generateId('dsp')
        const fullOrder = {
          ...order,
          id,
          status: 'pending',
          createdAt: new Date().toISOString(),
          receivedAt: null,
        }
        set((s) => ({ dispatchOrders: [...s.dispatchOrders, fullOrder] }))
        return id
      },

      updateDispatchStatus: (id, status) => {
        const order = get().dispatchOrders.find((d) => d.id === id)
        if (!order) return

        // When received: transfer inventory from source → destination
        if (status === 'received' && order.status !== 'received') {
          order.items.forEach((item) => {
            get().adjustInventory(order.fromLocationId, item.inventoryKey, -item.qty)
            get().adjustInventory(order.toLocationId, item.inventoryKey, item.qty)
          })
        }

        set((s) => ({
          dispatchOrders: s.dispatchOrders.map((d) =>
            d.id === id
              ? { ...d, status, receivedAt: status === 'received' ? new Date().toISOString() : d.receivedAt }
              : d
          ),
        }))
      },

      // ── Poultry ────────────────────────────────────────────────────────────
      poultryBatches: seedPoultryBatches,
      weightLogs: seedWeightLogs,
      mortalityLogs: seedMortalityLogs,
      feedCostLogs: seedFeedCostLogs,

      addPoultryBatch: (batch) =>
        set((s) => ({
          poultryBatches: [
            ...s.poultryBatches,
            { ...batch, id: generateId('batch'), status: 'active' },
          ],
        })),

      updatePoultryBatch: (id, changes) =>
        set((s) => ({
          poultryBatches: s.poultryBatches.map((b) => (b.id === id ? { ...b, ...changes } : b)),
        })),

      addWeightLog: (log) =>
        set((s) => ({
          weightLogs: [...s.weightLogs, { ...log, id: generateId('wl') }],
        })),

      addMortalityLog: (log) =>
        set((s) => ({
          mortalityLogs: [...s.mortalityLogs, { ...log, id: generateId('ml') }],
        })),

      addFeedCostLog: (log) =>
        set((s) => ({
          feedCostLogs: [...s.feedCostLogs, { ...log, id: generateId('fc') }],
        })),

      // ── Derived helpers ────────────────────────────────────────────────────
      getBatchMortality: (batchId) => {
        const logs = get().mortalityLogs.filter((l) => l.batchId === batchId)
        return logs.reduce((sum, l) => sum + l.count, 0)
      },

      getBatchFeedCost: (batchId) => {
        const logs = get().feedCostLogs.filter((l) => l.batchId === batchId)
        return logs.reduce((sum, l) => sum + l.totalCost, 0)
      },

      getBatchCostPerKg: (batchId) => {
        const batch = get().poultryBatches.find((b) => b.id === batchId)
        if (!batch) return 0
        const totalMortality = get().getBatchMortality(batchId)
        const survivingBirds = batch.initialCount - totalMortality
        if (survivingBirds <= 0) return 0

        const latestWeightLog = get()
          .weightLogs.filter((l) => l.batchId === batchId)
          .sort((a, b) => b.week - a.week)[0]
        const avgWeightKg = latestWeightLog?.avgWeightKg || 0
        const totalMeatKg = survivingBirds * avgWeightKg
        if (totalMeatKg <= 0) return 0

        const totalCost =
          (batch.docCost || 0) +
          (batch.vaccinationCost || 0) +
          (batch.miscCost || 0) +
          get().getBatchFeedCost(batchId)

        return Math.round(totalCost / totalMeatKg)
      },

      getTotalIncome: (days) => {
        const cutoff = new Date()
        cutoff.setDate(cutoff.getDate() - (days || 365))
        return get()
          .ledgerEntries.filter(
            (e) => e.type === 'income' && new Date(e.date) >= cutoff
          )
          .reduce((s, e) => s + e.amount, 0)
      },

      getTotalExpenses: (days) => {
        const cutoff = new Date()
        cutoff.setDate(cutoff.getDate() - (days || 365))
        return get()
          .ledgerEntries.filter(
            (e) => e.type === 'expense' && new Date(e.date) >= cutoff
          )
          .reduce((s, e) => s + e.amount, 0)
      },

      getExpectedCashByLocation: (locationId, date, paymentMode) => {
        return get()
          .salesOrders.filter(
            (o) =>
              o.locationId === locationId &&
              o.date === date &&
              o.paymentMode === paymentMode
          )
          .reduce((sum, o) => sum + o.subtotal, 0)
      },
    }),
    {
      name: 'mr-chicken-os-store',
      // Only persist non-seed data (let seed data always be the default)
      // For production you'd selectively persist here
    }
  )
)

export default useAppStore
