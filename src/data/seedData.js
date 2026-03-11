import { nanoid } from 'nanoid' // we'll use Date.now() based IDs since nanoid isn't installed

// ─── Products ───────────────────────────────────────────────────────────────
export const PRODUCTS = {
  pack: {
    id: 'prod_pack',
    name: 'Mr. Chicken Pack',
    description: 'Sandwich + Wings + Drink of choice',
    basePrice: 3000,
    type: 'pack',
    drinkOptions: [
      { id: 'drink_zobo',     name: 'Zobo',      icon: '🍷' },
      { id: 'drink_kunu',     name: 'Kunu',      icon: '🥛' },
      { id: 'drink_soy',      name: 'Soy Milk',  icon: '🥤' },
    ],
    // inventory items consumed per pack
    consumes: { sandwich: 1, wings: 1 }, // drink tracked separately
  },
}

export const EXTRAS = [
  { id: 'extra_sandwich', name: 'Extra Sandwich', price: 800,  inventoryKey: 'sandwich', icon: '🥪' },
  { id: 'extra_wings',    name: 'Extra Wings',    price: 600,  inventoryKey: 'wings',    icon: '🍗' },
  { id: 'extra_zobo',     name: 'Extra Zobo',     price: 400,  inventoryKey: 'zobo',     icon: '🍷' },
  { id: 'extra_kunu',     name: 'Extra Kunu',     price: 400,  inventoryKey: 'kunu',     icon: '🥛' },
  { id: 'extra_soy',      name: 'Extra Soy Milk', price: 400,  inventoryKey: 'soy',      icon: '🥤' },
]

// ─── Inventory Keys ──────────────────────────────────────────────────────────
// Each location tracks these inventory items
export const INVENTORY_KEYS = ['sandwich', 'wings', 'zobo', 'kunu', 'soy']
export const INVENTORY_LABELS = {
  sandwich: 'Sandwiches',
  wings:    'Wings Portions',
  zobo:     'Zobo (cups)',
  kunu:     'Kunu (cups)',
  soy:      'Soy Milk (cups)',
}

// ─── Locations ───────────────────────────────────────────────────────────────
export const seedLocations = [
  { id: 'loc_hub',       name: 'Hub',       type: 'hub', address: 'Makurdi Central', status: 'active' },
  { id: 'loc_highlevel', name: 'Highlevel', type: 'qsr', address: 'Highlevel Junction, Makurdi', status: 'active' },
  { id: 'loc_wurukum',   name: 'Wurukum',   type: 'qsr', address: 'Wurukum Market, Makurdi', status: 'active' },
]

// ─── Inventory (per location) ─────────────────────────────────────────────────
export const seedInventory = {
  loc_hub: {
    sandwich: 300,
    wings:    300,
    zobo:     200,
    kunu:     150,
    soy:      100,
  },
  loc_highlevel: {
    sandwich: 60,
    wings:    60,
    zobo:     40,
    kunu:     30,
    soy:      20,
  },
  loc_wurukum: {
    sandwich: 50,
    wings:    50,
    zobo:     35,
    kunu:     25,
    soy:      15,
  },
}

// ─── Sales Orders ─────────────────────────────────────────────────────────────
const today = new Date()
const fmt = (d) => d.toISOString()
const daysAgo = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return d }

export const seedSalesOrders = [
  {
    id: 'so_001',
    locationId: 'loc_highlevel',
    date: daysAgo(0).toISOString().split('T')[0],
    items: [
      { type: 'pack', productId: 'prod_pack', drinkId: 'drink_zobo', qty: 1, unitPrice: 3000, lineTotal: 3000 },
      { type: 'pack', productId: 'prod_pack', drinkId: 'drink_kunu', qty: 1, unitPrice: 3000, lineTotal: 3000 },
      { type: 'extra', productId: 'extra_wings', qty: 2, unitPrice: 600, lineTotal: 1200 },
    ],
    subtotal: 7200,
    paymentMode: 'cash',
    status: 'completed',
    cashier: 'Amaka',
    createdAt: fmt(daysAgo(0)),
  },
  {
    id: 'so_002',
    locationId: 'loc_highlevel',
    date: daysAgo(0).toISOString().split('T')[0],
    items: [
      { type: 'pack', productId: 'prod_pack', drinkId: 'drink_soy', qty: 3, unitPrice: 3000, lineTotal: 9000 },
      { type: 'extra', productId: 'extra_sandwich', qty: 1, unitPrice: 800, lineTotal: 800 },
    ],
    subtotal: 9800,
    paymentMode: 'transfer',
    status: 'completed',
    cashier: 'Amaka',
    createdAt: fmt(daysAgo(0)),
  },
  {
    id: 'so_003',
    locationId: 'loc_wurukum',
    date: daysAgo(0).toISOString().split('T')[0],
    items: [
      { type: 'pack', productId: 'prod_pack', drinkId: 'drink_zobo', qty: 2, unitPrice: 3000, lineTotal: 6000 },
    ],
    subtotal: 6000,
    paymentMode: 'pos_terminal',
    status: 'completed',
    cashier: 'Blessing',
    createdAt: fmt(daysAgo(0)),
  },
  // yesterday
  {
    id: 'so_004',
    locationId: 'loc_highlevel',
    date: daysAgo(1).toISOString().split('T')[0],
    items: [
      { type: 'pack', productId: 'prod_pack', drinkId: 'drink_kunu', qty: 5, unitPrice: 3000, lineTotal: 15000 },
      { type: 'extra', productId: 'extra_wings', qty: 3, unitPrice: 600, lineTotal: 1800 },
      { type: 'extra', productId: 'extra_zobo',  qty: 2, unitPrice: 400, lineTotal: 800 },
    ],
    subtotal: 17600,
    paymentMode: 'cash',
    status: 'completed',
    cashier: 'Amaka',
    createdAt: fmt(daysAgo(1)),
  },
  {
    id: 'so_005',
    locationId: 'loc_highlevel',
    date: daysAgo(1).toISOString().split('T')[0],
    items: [
      { type: 'pack', productId: 'prod_pack', drinkId: 'drink_zobo', qty: 4, unitPrice: 3000, lineTotal: 12000 },
    ],
    subtotal: 12000,
    paymentMode: 'transfer',
    status: 'completed',
    cashier: 'Amaka',
    createdAt: fmt(daysAgo(1)),
  },
  {
    id: 'so_006',
    locationId: 'loc_wurukum',
    date: daysAgo(1).toISOString().split('T')[0],
    items: [
      { type: 'pack', productId: 'prod_pack', drinkId: 'drink_soy', qty: 3, unitPrice: 3000, lineTotal: 9000 },
      { type: 'extra', productId: 'extra_kunu', qty: 2, unitPrice: 400, lineTotal: 800 },
    ],
    subtotal: 9800,
    paymentMode: 'cash',
    status: 'completed',
    cashier: 'Blessing',
    createdAt: fmt(daysAgo(1)),
  },
  // 3 days ago
  {
    id: 'so_007',
    locationId: 'loc_highlevel',
    date: daysAgo(2).toISOString().split('T')[0],
    items: [
      { type: 'pack', productId: 'prod_pack', drinkId: 'drink_zobo', qty: 7, unitPrice: 3000, lineTotal: 21000 },
      { type: 'extra', productId: 'extra_wings', qty: 4, unitPrice: 600, lineTotal: 2400 },
    ],
    subtotal: 23400,
    paymentMode: 'cash',
    status: 'completed',
    cashier: 'Amaka',
    createdAt: fmt(daysAgo(2)),
  },
  {
    id: 'so_008',
    locationId: 'loc_wurukum',
    date: daysAgo(2).toISOString().split('T')[0],
    items: [
      { type: 'pack', productId: 'prod_pack', drinkId: 'drink_kunu', qty: 4, unitPrice: 3000, lineTotal: 12000 },
      { type: 'extra', productId: 'extra_sandwich', qty: 2, unitPrice: 800, lineTotal: 1600 },
    ],
    subtotal: 13600,
    paymentMode: 'transfer',
    status: 'completed',
    cashier: 'Blessing',
    createdAt: fmt(daysAgo(2)),
  },
]

// ─── Reconciliation Logs ──────────────────────────────────────────────────────
export const seedReconciliations = [
  {
    id: 'rec_001',
    locationId: 'loc_highlevel',
    date: daysAgo(1).toISOString().split('T')[0],
    expectedCash: 17600,
    actualCash: 17100,
    expectedTransfer: 12000,
    actualTransfer: 12000,
    expectedPosTerminal: 0,
    actualPosTerminal: 0,
    discrepancy: -500,
    flagged: true,
    notes: 'Short ₦500 on cash',
    submittedAt: fmt(daysAgo(1)),
  },
  {
    id: 'rec_002',
    locationId: 'loc_wurukum',
    date: daysAgo(1).toISOString().split('T')[0],
    expectedCash: 9800,
    actualCash: 9800,
    expectedTransfer: 0,
    actualTransfer: 0,
    expectedPosTerminal: 0,
    actualPosTerminal: 0,
    discrepancy: 0,
    flagged: false,
    notes: '',
    submittedAt: fmt(daysAgo(1)),
  },
]

// ─── Financial Ledger ─────────────────────────────────────────────────────────
export const seedLedgerEntries = [
  // Auto-generated from POS (last 3 days)
  {
    id: 'led_001',
    date: daysAgo(0).toISOString().split('T')[0],
    type: 'income',
    category: 'sales',
    description: 'Highlevel POS Sales',
    amount: 17000, // so_001 + so_002
    locationId: 'loc_highlevel',
    source: 'pos_auto',
    createdAt: fmt(daysAgo(0)),
  },
  {
    id: 'led_002',
    date: daysAgo(0).toISOString().split('T')[0],
    type: 'income',
    category: 'sales',
    description: 'Wurukum POS Sales',
    amount: 6000,
    locationId: 'loc_wurukum',
    source: 'pos_auto',
    createdAt: fmt(daysAgo(0)),
  },
  {
    id: 'led_003',
    date: daysAgo(1).toISOString().split('T')[0],
    type: 'income',
    category: 'sales',
    description: 'Highlevel POS Sales',
    amount: 29600,
    locationId: 'loc_highlevel',
    source: 'pos_auto',
    createdAt: fmt(daysAgo(1)),
  },
  {
    id: 'led_004',
    date: daysAgo(1).toISOString().split('T')[0],
    type: 'income',
    category: 'sales',
    description: 'Wurukum POS Sales',
    amount: 9800,
    locationId: 'loc_wurukum',
    source: 'pos_auto',
    createdAt: fmt(daysAgo(1)),
  },
  {
    id: 'led_005',
    date: daysAgo(2).toISOString().split('T')[0],
    type: 'income',
    category: 'sales',
    description: 'Highlevel POS Sales',
    amount: 23400,
    locationId: 'loc_highlevel',
    source: 'pos_auto',
    createdAt: fmt(daysAgo(2)),
  },
  {
    id: 'led_006',
    date: daysAgo(2).toISOString().split('T')[0],
    type: 'income',
    category: 'sales',
    description: 'Wurukum POS Sales',
    amount: 13600,
    locationId: 'loc_wurukum',
    source: 'pos_auto',
    createdAt: fmt(daysAgo(2)),
  },
  // Expenses — last 2 weeks
  {
    id: 'led_007',
    date: daysAgo(3).toISOString().split('T')[0],
    type: 'expense',
    category: 'feed',
    description: 'Grower Feed — Batch A (10 bags)',
    amount: 85000,
    locationId: 'loc_hub',
    source: 'manual',
    createdAt: fmt(daysAgo(3)),
  },
  {
    id: 'led_008',
    date: daysAgo(4).toISOString().split('T')[0],
    type: 'expense',
    category: 'gas',
    description: 'Generator gas — Hub',
    amount: 12000,
    locationId: 'loc_hub',
    source: 'manual',
    createdAt: fmt(daysAgo(4)),
  },
  {
    id: 'led_009',
    date: daysAgo(5).toISOString().split('T')[0],
    type: 'expense',
    category: 'wages',
    description: 'Weekly wages — Highlevel staff',
    amount: 35000,
    locationId: 'loc_highlevel',
    source: 'manual',
    createdAt: fmt(daysAgo(5)),
  },
  {
    id: 'led_010',
    date: daysAgo(6).toISOString().split('T')[0],
    type: 'expense',
    category: 'procurement',
    description: 'DOC purchase — Batch B (500 birds)',
    amount: 250000,
    locationId: 'loc_hub',
    source: 'manual',
    createdAt: fmt(daysAgo(6)),
  },
  {
    id: 'led_011',
    date: daysAgo(7).toISOString().split('T')[0],
    type: 'expense',
    category: 'feed',
    description: 'Starter Feed — Batch B (20 bags)',
    amount: 140000,
    locationId: 'loc_hub',
    source: 'manual',
    createdAt: fmt(daysAgo(7)),
  },
  {
    id: 'led_012',
    date: daysAgo(8).toISOString().split('T')[0],
    type: 'income',
    category: 'sales',
    description: 'Highlevel POS Sales',
    amount: 31200,
    locationId: 'loc_highlevel',
    source: 'pos_auto',
    createdAt: fmt(daysAgo(8)),
  },
  {
    id: 'led_013',
    date: daysAgo(8).toISOString().split('T')[0],
    type: 'income',
    category: 'sales',
    description: 'Wurukum POS Sales',
    amount: 18000,
    locationId: 'loc_wurukum',
    source: 'pos_auto',
    createdAt: fmt(daysAgo(8)),
  },
  {
    id: 'led_014',
    date: daysAgo(10).toISOString().split('T')[0],
    type: 'expense',
    category: 'wages',
    description: 'Weekly wages — Wurukum staff',
    amount: 30000,
    locationId: 'loc_wurukum',
    source: 'manual',
    createdAt: fmt(daysAgo(10)),
  },
]

// ─── Dispatch Orders ──────────────────────────────────────────────────────────
export const seedDispatchOrders = [
  {
    id: 'dsp_001',
    fromLocationId: 'loc_hub',
    toLocationId: 'loc_highlevel',
    date: daysAgo(2).toISOString().split('T')[0],
    items: [
      { inventoryKey: 'sandwich', qty: 80, label: 'Sandwiches' },
      { inventoryKey: 'wings',    qty: 80, label: 'Wings Portions' },
      { inventoryKey: 'zobo',     qty: 50, label: 'Zobo (cups)' },
      { inventoryKey: 'kunu',     qty: 40, label: 'Kunu (cups)' },
      { inventoryKey: 'soy',      qty: 30, label: 'Soy Milk (cups)' },
    ],
    status: 'received',
    notes: 'Weekly restock',
    createdAt: fmt(daysAgo(2)),
    receivedAt: fmt(daysAgo(2)),
  },
  {
    id: 'dsp_002',
    fromLocationId: 'loc_hub',
    toLocationId: 'loc_wurukum',
    date: daysAgo(2).toISOString().split('T')[0],
    items: [
      { inventoryKey: 'sandwich', qty: 60, label: 'Sandwiches' },
      { inventoryKey: 'wings',    qty: 60, label: 'Wings Portions' },
      { inventoryKey: 'zobo',     qty: 40, label: 'Zobo (cups)' },
      { inventoryKey: 'kunu',     qty: 30, label: 'Kunu (cups)' },
      { inventoryKey: 'soy',      qty: 20, label: 'Soy Milk (cups)' },
    ],
    status: 'received',
    notes: 'Weekly restock',
    createdAt: fmt(daysAgo(2)),
    receivedAt: fmt(daysAgo(2)),
  },
  {
    id: 'dsp_003',
    fromLocationId: 'loc_hub',
    toLocationId: 'loc_highlevel',
    date: daysAgo(0).toISOString().split('T')[0],
    items: [
      { inventoryKey: 'sandwich', qty: 40, label: 'Sandwiches' },
      { inventoryKey: 'wings',    qty: 40, label: 'Wings Portions' },
      { inventoryKey: 'zobo',     qty: 20, label: 'Zobo (cups)' },
    ],
    status: 'in_transit',
    notes: 'Mid-week top-up',
    createdAt: fmt(daysAgo(0)),
    receivedAt: null,
  },
]

// ─── Poultry Batches ──────────────────────────────────────────────────────────
// Ross 308 broiler standard targets (kg per bird by week)
export const ROSS_308_TARGETS = {
  1: 0.18,
  2: 0.43,
  3: 0.86,
  4: 1.40,
  5: 1.95,
  6: 2.50,
}

export const seedPoultryBatches = [
  {
    id: 'batch_001',
    name: 'Batch A — January 2026',
    startDate: daysAgo(42).toISOString().split('T')[0],
    initialCount: 500,
    breed: 'Ross 308',
    status: 'closed',
    docCost: 250000,
    vaccinationCost: 45000,
    miscCost: 20000,
    targetWeightByWeek: ROSS_308_TARGETS,
    notes: 'First batch of the year. Good performance overall.',
  },
  {
    id: 'batch_002',
    name: 'Batch B — March 2026',
    startDate: daysAgo(14).toISOString().split('T')[0],
    initialCount: 500,
    breed: 'Ross 308',
    status: 'active',
    docCost: 270000,
    vaccinationCost: 50000,
    miscCost: 15000,
    targetWeightByWeek: ROSS_308_TARGETS,
    notes: 'Current active batch.',
  },
]

export const seedWeightLogs = [
  // Batch A — full 6 weeks
  { id: 'wl_001', batchId: 'batch_001', week: 1, avgWeightKg: 0.19, sampleSize: 30, recordedAt: daysAgo(35).toISOString().split('T')[0] },
  { id: 'wl_002', batchId: 'batch_001', week: 2, avgWeightKg: 0.44, sampleSize: 30, recordedAt: daysAgo(28).toISOString().split('T')[0] },
  { id: 'wl_003', batchId: 'batch_001', week: 3, avgWeightKg: 0.82, sampleSize: 30, recordedAt: daysAgo(21).toISOString().split('T')[0] },
  { id: 'wl_004', batchId: 'batch_001', week: 4, avgWeightKg: 1.35, sampleSize: 30, recordedAt: daysAgo(14).toISOString().split('T')[0] },
  { id: 'wl_005', batchId: 'batch_001', week: 5, avgWeightKg: 1.88, sampleSize: 30, recordedAt: daysAgo(7).toISOString().split('T')[0] },
  { id: 'wl_006', batchId: 'batch_001', week: 6, avgWeightKg: 2.41, sampleSize: 30, recordedAt: daysAgo(0).toISOString().split('T')[0] },
  // Batch B — 2 weeks in
  { id: 'wl_007', batchId: 'batch_002', week: 1, avgWeightKg: 0.20, sampleSize: 30, recordedAt: daysAgo(7).toISOString().split('T')[0] },
  { id: 'wl_008', batchId: 'batch_002', week: 2, avgWeightKg: 0.46, sampleSize: 30, recordedAt: daysAgo(0).toISOString().split('T')[0] },
]

export const seedMortalityLogs = [
  { id: 'ml_001', batchId: 'batch_001', date: daysAgo(40).toISOString().split('T')[0], count: 4, reason: 'Early chick mortality' },
  { id: 'ml_002', batchId: 'batch_001', date: daysAgo(33).toISOString().split('T')[0], count: 2, reason: 'Respiratory infection' },
  { id: 'ml_003', batchId: 'batch_001', date: daysAgo(25).toISOString().split('T')[0], count: 3, reason: 'Culled — poor growth' },
  { id: 'ml_004', batchId: 'batch_001', date: daysAgo(18).toISOString().split('T')[0], count: 1, reason: 'Injury' },
  { id: 'ml_005', batchId: 'batch_002', date: daysAgo(10).toISOString().split('T')[0], count: 3, reason: 'Early chick mortality' },
  { id: 'ml_006', batchId: 'batch_002', date: daysAgo(5).toISOString().split('T')[0],  count: 1, reason: 'Unknown' },
]

export const seedFeedCostLogs = [
  // Batch A
  { id: 'fc_001', batchId: 'batch_001', date: daysAgo(42).toISOString().split('T')[0], feedType: 'Starter',  bagsBought: 20, pricePerBag: 7000,  totalCost: 140000 },
  { id: 'fc_002', batchId: 'batch_001', date: daysAgo(28).toISOString().split('T')[0], feedType: 'Grower',   bagsBought: 25, pricePerBag: 8000,  totalCost: 200000 },
  { id: 'fc_003', batchId: 'batch_001', date: daysAgo(14).toISOString().split('T')[0], feedType: 'Finisher', bagsBought: 30, pricePerBag: 8500,  totalCost: 255000 },
  // Batch B
  { id: 'fc_004', batchId: 'batch_002', date: daysAgo(14).toISOString().split('T')[0], feedType: 'Starter',  bagsBought: 20, pricePerBag: 7500,  totalCost: 150000 },
  { id: 'fc_005', batchId: 'batch_002', date: daysAgo(7).toISOString().split('T')[0],  feedType: 'Grower',   bagsBought: 10, pricePerBag: 8500,  totalCost: 85000  },
]
