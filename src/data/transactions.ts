import type { Expense, Invoice } from './types'

/** Line-item totals, GST-inclusive, matching the Indian retail invoice format. */
export function invoiceSubtotal(inv: Invoice) {
  return inv.items.reduce((a, i) => a + i.qty * i.rate, 0)
}
export function invoiceGst(inv: Invoice) {
  return inv.items.reduce((a, i) => a + (i.qty * i.rate * i.gst) / 100, 0)
}
export function invoiceTotal(inv: Invoice) {
  return Math.round(invoiceSubtotal(inv) + invoiceGst(inv))
}
export function invoiceBalance(inv: Invoice) {
  return Math.max(0, invoiceTotal(inv) - inv.paidAmount)
}

export const invoices: Invoice[] = [
  {
    id: 'INV-2026-0842', customerId: 'CUS-002', customerName: 'Hotel Sri Balaji Mess',
    date: '2026-08-07', dueDate: '2026-08-22', status: 'unpaid', paidAmount: 0,
    mode: 'Credit', channel: 'Phone Order',
    items: [
      { productId: 'SKU-1001', name: 'Ponni Boiled Rice 25kg', qty: 4, rate: 1_480, gst: 5 },
      { productId: 'SKU-1006', name: 'Sunflower Oil 1L Pouch', qty: 12, rate: 165, gst: 5 },
      { productId: 'SKU-1003', name: 'Toor Dal 1kg', qty: 10, rate: 172, gst: 0 },
    ],
  },
  {
    id: 'INV-2026-0841', customerId: 'CUS-012', customerName: 'Walk-in Counter',
    date: '2026-08-07', dueDate: '2026-08-07', status: 'paid', paidAmount: 1_284,
    mode: 'UPI', channel: 'Counter',
    items: [
      { productId: 'SKU-1009', name: 'Aavin Milk 500ml', qty: 4, rate: 28, gst: 0 },
      { productId: 'SKU-1012', name: 'Biscuits Family Pack', qty: 3, rate: 80, gst: 18 },
      { productId: 'SKU-1026', name: 'Wheat Atta 5kg', qty: 3, rate: 258, gst: 5 },
    ],
  },
  {
    id: 'INV-2026-0840', customerId: 'CUS-005', customerName: 'Anand Bhavan Tiffin',
    date: '2026-08-07', dueDate: '2026-08-17', status: 'partial', paidAmount: 5_000,
    mode: 'Credit', channel: 'Home Delivery',
    items: [
      { productId: 'SKU-1027', name: 'Idli Rice 10kg', qty: 6, rate: 585, gst: 5 },
      { productId: 'SKU-1004', name: 'Urad Dal 1kg', qty: 14, rate: 158, gst: 0 },
      { productId: 'SKU-1007', name: 'Gingelly Oil 500ml', qty: 5, rate: 198, gst: 5 },
    ],
  },
  {
    id: 'INV-2026-0839', customerId: 'CUS-012', customerName: 'Walk-in Counter',
    date: '2026-08-07', dueDate: '2026-08-07', status: 'paid', paidAmount: 486,
    mode: 'Cash', channel: 'Counter',
    items: [
      { productId: 'SKU-1023', name: 'Onion 1kg', qty: 3, rate: 46, gst: 0 },
      { productId: 'SKU-1024', name: 'Tomato 1kg', qty: 2, rate: 42, gst: 0 },
      { productId: 'SKU-1013', name: 'Tea Powder 500g', qty: 1, rate: 255, gst: 5 },
    ],
  },
  {
    id: 'INV-2026-0838', customerId: 'CUS-009', customerName: 'Lakshmi Stores',
    date: '2026-08-06', dueDate: '2026-08-21', status: 'unpaid', paidAmount: 0,
    mode: 'Credit', channel: 'WhatsApp',
    items: [
      { productId: 'SKU-1018', name: 'Detergent Powder 1kg', qty: 18, rate: 148, gst: 18 },
      { productId: 'SKU-1016', name: 'Bath Soap 4-pack', qty: 12, rate: 182, gst: 18 },
      { productId: 'SKU-1019', name: 'Dishwash Bar 5-pack', qty: 10, rate: 110, gst: 18 },
    ],
  },
  {
    id: 'INV-2026-0837', customerId: 'CUS-012', customerName: 'Walk-in Counter',
    date: '2026-08-06', dueDate: '2026-08-06', status: 'paid', paidAmount: 928,
    mode: 'UPI', channel: 'Counter',
    items: [
      { productId: 'SKU-1006', name: 'Sunflower Oil 1L Pouch', qty: 2, rate: 165, gst: 5 },
      { productId: 'SKU-1025', name: 'Sugar 1kg', qty: 4, rate: 52, gst: 5 },
      { productId: 'SKU-1021', name: 'Chilli Powder 500g', qty: 1, rate: 210, gst: 5 },
      { productId: 'SKU-1011', name: 'Ghee 500ml Tin', qty: 1, rate: 415, gst: 12 },
    ],
  },
  {
    id: 'INV-2026-0836', customerId: 'CUS-008', customerName: 'Green Leaf Restaurant',
    date: '2026-08-06', dueDate: '2026-08-20', status: 'unpaid', paidAmount: 0,
    mode: 'Credit', channel: 'Phone Order',
    items: [
      { productId: 'SKU-1002', name: 'Sona Masoori Rice 25kg', qty: 3, rate: 1_620, gst: 5 },
      { productId: 'SKU-1028', name: 'Groundnut Oil 1L', qty: 8, rate: 245, gst: 5 },
      { productId: 'SKU-1022', name: 'Sambar Powder 200g', qty: 12, rate: 98, gst: 5 },
    ],
  },
  {
    id: 'INV-2026-0835', customerId: 'CUS-006', customerName: 'Priya Ramesh',
    date: '2026-08-05', dueDate: '2026-08-19', status: 'unpaid', paidAmount: 0,
    mode: 'Credit', channel: 'Home Delivery',
    items: [
      { productId: 'SKU-1001', name: 'Ponni Boiled Rice 25kg', qty: 1, rate: 1_480, gst: 5 },
      { productId: 'SKU-1005', name: 'Chana Dal 1kg', qty: 3, rate: 108, gst: 0 },
      { productId: 'SKU-1020', name: 'Turmeric Powder 200g', qty: 2, rate: 68, gst: 5 },
    ],
  },
  {
    id: 'INV-2026-0834', customerId: 'CUS-012', customerName: 'Walk-in Counter',
    date: '2026-08-05', dueDate: '2026-08-05', status: 'paid', paidAmount: 2_146,
    mode: 'Card', channel: 'Counter',
    items: [
      { productId: 'SKU-1002', name: 'Sona Masoori Rice 25kg', qty: 1, rate: 1_620, gst: 5 },
      { productId: 'SKU-1014', name: 'Filter Coffee Powder 500g', qty: 1, rate: 398, gst: 5 },
    ],
  },
  {
    id: 'INV-2026-0833', customerId: 'CUS-003', customerName: 'Sakthi Provision Retail',
    date: '2026-08-04', dueDate: '2026-08-18', status: 'unpaid', paidAmount: 0,
    mode: 'Credit', channel: 'WhatsApp',
    items: [
      { productId: 'SKU-1003', name: 'Toor Dal 1kg', qty: 24, rate: 172, gst: 0 },
      { productId: 'SKU-1004', name: 'Urad Dal 1kg', qty: 18, rate: 158, gst: 0 },
      { productId: 'SKU-1005', name: 'Chana Dal 1kg', qty: 20, rate: 108, gst: 0 },
    ],
  },
  {
    id: 'INV-2026-0832', customerId: 'CUS-007', customerName: 'Karthikeyan S',
    date: '2026-08-04', dueDate: '2026-08-04', status: 'paid', paidAmount: 1_642,
    mode: 'UPI', channel: 'Counter',
    items: [
      { productId: 'SKU-1026', name: 'Wheat Atta 5kg', qty: 2, rate: 258, gst: 5 },
      { productId: 'SKU-1008', name: 'Coconut Oil 1L', qty: 1, rate: 342, gst: 5 },
      { productId: 'SKU-1017', name: 'Shampoo Sachet Strip', qty: 3, rate: 90, gst: 18 },
      { productId: 'SKU-1015', name: 'Soft Drink 750ml', qty: 4, rate: 45, gst: 18 },
    ],
  },
  {
    id: 'INV-2026-0831', customerId: 'CUS-001', customerName: 'Meenakshi Catering',
    date: '2026-06-14', dueDate: '2026-06-29', status: 'overdue', paidAmount: 18_000,
    mode: 'Credit', channel: 'Phone Order',
    items: [
      { productId: 'SKU-1001', name: 'Ponni Boiled Rice 25kg', qty: 20, rate: 1_480, gst: 5 },
      { productId: 'SKU-1006', name: 'Sunflower Oil 1L Pouch', qty: 40, rate: 165, gst: 5 },
      { productId: 'SKU-1003', name: 'Toor Dal 1kg', qty: 30, rate: 172, gst: 0 },
      { productId: 'SKU-1011', name: 'Ghee 500ml Tin', qty: 12, rate: 415, gst: 12 },
    ],
  },
  {
    id: 'INV-2026-0830', customerId: 'CUS-002', customerName: 'Hotel Sri Balaji Mess',
    date: '2026-06-28', dueDate: '2026-07-13', status: 'overdue', paidAmount: 12_000,
    mode: 'Credit', channel: 'Phone Order',
    items: [
      { productId: 'SKU-1027', name: 'Idli Rice 10kg', qty: 22, rate: 585, gst: 5 },
      { productId: 'SKU-1004', name: 'Urad Dal 1kg', qty: 40, rate: 158, gst: 0 },
      { productId: 'SKU-1007', name: 'Gingelly Oil 500ml', qty: 18, rate: 198, gst: 5 },
    ],
  },
  {
    id: 'INV-2026-0829', customerId: 'CUS-004', customerName: 'Vignesh Enterprises',
    date: '2026-07-03', dueDate: '2026-07-18', status: 'overdue', paidAmount: 0,
    mode: 'Credit', channel: 'WhatsApp',
    items: [
      { productId: 'SKU-1013', name: 'Tea Powder 500g', qty: 24, rate: 255, gst: 5 },
      { productId: 'SKU-1014', name: 'Filter Coffee Powder 500g', qty: 18, rate: 398, gst: 5 },
      { productId: 'SKU-1025', name: 'Sugar 1kg', qty: 30, rate: 52, gst: 5 },
    ],
  },
  {
    id: 'INV-2026-0828', customerId: 'CUS-011', customerName: 'Muthu Textiles Canteen',
    date: '2026-07-10', dueDate: '2026-07-25', status: 'overdue', paidAmount: 4_000,
    mode: 'Credit', channel: 'Phone Order',
    items: [
      { productId: 'SKU-1002', name: 'Sona Masoori Rice 25kg', qty: 6, rate: 1_620, gst: 5 },
      { productId: 'SKU-1012', name: 'Biscuits Family Pack', qty: 40, rate: 80, gst: 18 },
    ],
  },
  {
    id: 'INV-2026-0827', customerId: 'CUS-010', customerName: 'Deepa Suresh',
    date: '2026-08-03', dueDate: '2026-08-03', status: 'paid', paidAmount: 764,
    mode: 'UPI', channel: 'Counter',
    items: [
      { productId: 'SKU-1009', name: 'Aavin Milk 500ml', qty: 6, rate: 28, gst: 0 },
      { productId: 'SKU-1010', name: 'Aavin Curd 200g', qty: 4, rate: 26, gst: 5 },
      { productId: 'SKU-1023', name: 'Onion 1kg', qty: 2, rate: 46, gst: 0 },
      { productId: 'SKU-1018', name: 'Detergent Powder 1kg', qty: 2, rate: 148, gst: 18 },
    ],
  },
]

/** Payment-mode mix for the current month. */
export const paymentMix = [
  { name: 'UPI', value: 1_50_548, count: 428 },
  { name: 'Cash', value: 61_700, count: 246 },
  { name: 'Credit', value: 24_680, count: 34 },
  { name: 'Card', value: 9_872, count: 18 },
]

export const channelMix = [
  { name: 'Counter', value: 1_92_504 },
  { name: 'Home Delivery', value: 27_148 },
  { name: 'Phone Order', value: 19_744 },
  { name: 'WhatsApp', value: 7_404 },
]

export const topProducts = [
  { name: 'Sunflower Oil 1L Pouch', units: 420, revenue: 69_300, margin: 13.9 },
  { name: 'Aavin Milk 500ml', units: 5_400, revenue: 1_51_200, margin: 7.1 },
  { name: 'Ponni Boiled Rice 25kg', units: 62, revenue: 91_760, margin: 11.5 },
  { name: 'Toor Dal 1kg', units: 340, revenue: 58_480, margin: 14.0 },
  { name: 'Biscuits Family Pack', units: 460, revenue: 36_800, margin: 22.5 },
  { name: 'Onion 1kg', units: 2_240, revenue: 1_03_040, margin: 26.1 },
]

/* ------------------------------------------------------------- expenses */

export const expenses: Expense[] = [
  {
    id: 'EXP-0612', date: '2026-08-07', category: 'Stock Purchase', vendor: 'Gandhipuram Fresh Mandi',
    amount: 11_400, mode: 'Cash', recurring: false, note: 'Daily vegetable indent', billAttached: true,
  },
  {
    id: 'EXP-0611', date: '2026-08-07', category: 'Stock Purchase', vendor: 'Aavin Distribution — Zone 4',
    amount: 8_640, mode: 'UPI', recurring: true, note: 'Milk & curd — daily route', billAttached: true,
  },
  {
    id: 'EXP-0610', date: '2026-08-07', category: 'Transport', vendor: 'Selvam Mini Goods',
    amount: 1_720, mode: 'Cash', recurring: false, note: 'Delivery van fuel', billAttached: false,
  },
  {
    id: 'EXP-0609', date: '2026-08-06', category: 'Stock Purchase', vendor: 'Aavin Distribution — Zone 4',
    amount: 8_420, mode: 'UPI', recurring: true, note: 'Milk & curd — daily route', billAttached: true,
  },
  {
    id: 'EXP-0608', date: '2026-08-06', category: 'Packaging', vendor: 'Kovai Poly Packs',
    amount: 4_520, mode: 'UPI', recurring: false, note: 'Carry bags — 5,000 units', billAttached: true,
  },
  {
    id: 'EXP-0607', date: '2026-08-05', category: 'Electricity', vendor: 'TANGEDCO',
    amount: 9_840, mode: 'Bank Transfer', recurring: true, note: 'July bill — 1,240 units', billAttached: true,
  },
  {
    id: 'EXP-0606', date: '2026-08-05', category: 'Stock Purchase', vendor: 'Gandhipuram Fresh Mandi',
    amount: 3_800, mode: 'Cash', recurring: false, note: 'Daily vegetable indent', billAttached: false,
  },
  {
    id: 'EXP-0605', date: '2026-08-03', category: 'Stock Purchase', vendor: 'Annapoorna Wholesale Traders',
    amount: 46_800, mode: 'Bank Transfer', recurring: false, note: 'Rice & pulses restock', billAttached: true,
  },
  {
    id: 'EXP-0604', date: '2026-08-03', category: 'Loan EMI', vendor: 'Canara Bank',
    amount: 18_450, mode: 'Bank Transfer', recurring: true, note: 'Business term loan EMI — Aug', billAttached: true,
  },
  {
    id: 'EXP-0603', date: '2026-08-01', category: 'Rent', vendor: 'Rajendran Property',
    amount: 42_000, mode: 'Bank Transfer', recurring: true, note: 'Shop rent — August', billAttached: true,
  },
  {
    id: 'EXP-0602', date: '2026-08-01', category: 'Salaries', vendor: 'Staff payroll',
    amount: 58_000, mode: 'Bank Transfer', recurring: true, note: '4 employees — July payroll', billAttached: true,
  },
  {
    id: 'EXP-0601', date: '2026-08-01', category: 'Marketing', vendor: 'WhatsApp Business API',
    amount: 1_180, mode: 'Card', recurring: true, note: 'Customer broadcast credits', billAttached: true,
  },
  {
    id: 'EXP-0600', date: '2026-07-31', category: 'Stock Purchase', vendor: 'Sri Vinayaga FMCG Distributors',
    amount: 62_400, mode: 'Bank Transfer', recurring: false, note: 'FMCG monthly indent', billAttached: true,
  },
  {
    id: 'EXP-0599', date: '2026-07-29', category: 'Maintenance', vendor: 'CoolTech Refrigeration',
    amount: 6_800, mode: 'UPI', recurring: false, note: 'Chiller compressor service', billAttached: true,
  },
  {
    id: 'EXP-0598', date: '2026-07-27', category: 'Stock Purchase', vendor: 'Kovai Oils & Foods',
    amount: 54_600, mode: 'Bank Transfer', recurring: false, note: 'Oil & spices restock', billAttached: true,
  },
  {
    id: 'EXP-0597', date: '2026-07-22', category: 'Licenses & Fees', vendor: 'FSSAI Renewal',
    amount: 7_500, mode: 'Card', recurring: false, note: 'Annual licence renewal', billAttached: true,
  },
]

export const expenseByCategory = [
  { name: 'Stock Purchase', value: 5_92_400, budget: 6_20_000 },
  { name: 'Salaries', value: 58_000, budget: 58_000 },
  { name: 'Rent', value: 42_000, budget: 42_000 },
  { name: 'Loan EMI', value: 26_890, budget: 26_890 },
  { name: 'Electricity', value: 9_840, budget: 11_000 },
  { name: 'Transport', value: 8_420, budget: 9_000 },
  { name: 'Packaging', value: 6_180, budget: 6_000 },
  { name: 'Maintenance', value: 6_800, budget: 4_000 },
  { name: 'Licenses & Fees', value: 7_500, budget: 3_000 },
  { name: 'Marketing', value: 1_180, budget: 4_000 },
]

export const recurringExpenses = [
  { name: 'Shop rent', vendor: 'Rajendran Property', amount: 42_000, day: 1, category: 'Rent' },
  { name: 'Staff payroll', vendor: '4 employees', amount: 58_000, day: 1, category: 'Salaries' },
  { name: 'Term loan EMI', vendor: 'Canara Bank', amount: 18_450, day: 3, category: 'Loan EMI' },
  { name: 'Gold loan interest', vendor: 'Muthoot Finance', amount: 8_440, day: 12, category: 'Loan EMI' },
  { name: 'Electricity', vendor: 'TANGEDCO', amount: 9_840, day: 5, category: 'Electricity' },
  { name: 'Milk route', vendor: 'Aavin Zone 4', amount: 2_58_000, day: 0, category: 'Stock Purchase' },
  { name: 'WhatsApp Business', vendor: 'Meta', amount: 1_180, day: 1, category: 'Marketing' },
]
