import type { Product, Supplier } from './types'

export const suppliers: Supplier[] = [
  {
    id: 'SUP-01',
    name: 'Annapoorna Wholesale Traders',
    contact: 'Murugan S',
    phone: '+91 94430 11207',
    city: 'Coimbatore',
    gstin: '33AAFCA2201M1Z4',
    categories: ['Staples', 'Pulses & Grains'],
    paymentTerms: 'Net 21',
    outstanding: 1_84_500,
    creditLimit: 4_00_000,
    onTimeRate: 96,
    avgLeadDays: 2,
    rating: 4.8,
    since: '2016-08-02',
    lastOrder: '2026-08-03',
    ytdSpend: 21_46_800,
  },
  {
    id: 'SUP-02',
    name: 'Kovai Oils & Foods',
    contact: 'Prakash R',
    phone: '+91 98422 76310',
    city: 'Coimbatore',
    gstin: '33AACCK8814J1ZP',
    categories: ['Edible Oils', 'Spices'],
    paymentTerms: 'Net 15',
    outstanding: 92_400,
    creditLimit: 2_50_000,
    onTimeRate: 91,
    avgLeadDays: 3,
    rating: 4.4,
    since: '2017-01-19',
    lastOrder: '2026-07-29',
    ytdSpend: 12_84_200,
  },
  {
    id: 'SUP-03',
    name: 'Aavin Distribution — Zone 4',
    contact: 'Selvi K',
    phone: '+91 99940 55182',
    city: 'Coimbatore',
    gstin: '33AAALT0562C1ZR',
    categories: ['Dairy'],
    paymentTerms: 'Advance',
    outstanding: 0,
    creditLimit: 0,
    onTimeRate: 99,
    avgLeadDays: 1,
    rating: 4.9,
    since: '2016-06-20',
    lastOrder: '2026-08-07',
    ytdSpend: 8_92_600,
  },
  {
    id: 'SUP-04',
    name: 'Sri Vinayaga FMCG Distributors',
    contact: 'Bala Subramani',
    phone: '+91 90479 33641',
    city: 'Tiruppur',
    gstin: '33AAGFS1190L1ZB',
    categories: ['Snacks & Beverages', 'Personal Care', 'Household'],
    paymentTerms: 'Net 30',
    outstanding: 1_36_900,
    creditLimit: 3_00_000,
    onTimeRate: 84,
    avgLeadDays: 5,
    rating: 3.9,
    since: '2018-04-11',
    lastOrder: '2026-07-24',
    ytdSpend: 15_38_400,
  },
  {
    id: 'SUP-05',
    name: 'Gandhipuram Fresh Mandi',
    contact: 'Ayyappan N',
    phone: '+91 88709 21458',
    city: 'Coimbatore',
    gstin: '33AAKPN7752D1ZY',
    categories: ['Fresh Produce'],
    paymentTerms: 'Cash on delivery',
    outstanding: 0,
    creditLimit: 0,
    onTimeRate: 88,
    avgLeadDays: 1,
    rating: 4.2,
    since: '2019-09-05',
    lastOrder: '2026-08-07',
    ytdSpend: 6_74_100,
  },
]

export const products: Product[] = [
  {
    id: 'SKU-1001', name: 'Ponni Boiled Rice 25kg', tamil: 'பொன்னி புழுங்கல் அரிசி', category: 'Staples',
    unit: 'bag', hsn: '1006', gst: 5, costPrice: 1_310, sellPrice: 1_480, stock: 18, reorderPoint: 24,
    monthlyVelocity: 62, supplierId: 'SUP-01',
  },
  {
    id: 'SKU-1002', name: 'Sona Masoori Rice 25kg', tamil: 'சோனா மசூரி அரிசி', category: 'Staples',
    unit: 'bag', hsn: '1006', gst: 5, costPrice: 1_420, sellPrice: 1_620, stock: 31, reorderPoint: 20,
    monthlyVelocity: 44, supplierId: 'SUP-01',
  },
  {
    id: 'SKU-1003', name: 'Toor Dal 1kg', tamil: 'துவரம் பருப்பு', category: 'Pulses & Grains',
    unit: 'pkt', hsn: '0713', gst: 0, costPrice: 148, sellPrice: 172, stock: 96, reorderPoint: 120,
    monthlyVelocity: 340, supplierId: 'SUP-01',
  },
  {
    id: 'SKU-1004', name: 'Urad Dal 1kg', tamil: 'உளுந்து', category: 'Pulses & Grains',
    unit: 'pkt', hsn: '0713', gst: 0, costPrice: 132, sellPrice: 158, stock: 74, reorderPoint: 90,
    monthlyVelocity: 246, supplierId: 'SUP-01',
  },
  {
    id: 'SKU-1005', name: 'Chana Dal 1kg', tamil: 'கடலைப் பருப்பு', category: 'Pulses & Grains',
    unit: 'pkt', hsn: '0713', gst: 0, costPrice: 89, sellPrice: 108, stock: 132, reorderPoint: 80,
    monthlyVelocity: 198, supplierId: 'SUP-01',
  },
  {
    id: 'SKU-1006', name: 'Sunflower Oil 1L Pouch', tamil: 'சூரியகாந்தி எண்ணெய்', category: 'Edible Oils',
    unit: 'pouch', hsn: '1512', gst: 5, costPrice: 142, sellPrice: 165, stock: 88, reorderPoint: 150,
    monthlyVelocity: 420, supplierId: 'SUP-02',
  },
  {
    id: 'SKU-1007', name: 'Gingelly Oil 500ml', tamil: 'நல்லெண்ணெய்', category: 'Edible Oils',
    unit: 'bottle', hsn: '1515', gst: 5, costPrice: 168, sellPrice: 198, stock: 54, reorderPoint: 40,
    monthlyVelocity: 96, supplierId: 'SUP-02',
  },
  {
    id: 'SKU-1008', name: 'Coconut Oil 1L', tamil: 'தேங்காய் எண்ணெய்', category: 'Edible Oils',
    unit: 'bottle', hsn: '1513', gst: 5, costPrice: 296, sellPrice: 342, stock: 42, reorderPoint: 35,
    monthlyVelocity: 78, supplierId: 'SUP-02',
  },
  {
    id: 'SKU-1009', name: 'Aavin Milk 500ml', tamil: 'ஆவின் பால்', category: 'Dairy',
    unit: 'pkt', hsn: '0401', gst: 0, costPrice: 26, sellPrice: 28, stock: 210, reorderPoint: 180,
    monthlyVelocity: 5_400, supplierId: 'SUP-03', expiry: '2026-08-09', shelfLifeDays: 2,
  },
  {
    id: 'SKU-1010', name: 'Aavin Curd 200g', tamil: 'தயிர்', category: 'Dairy',
    unit: 'cup', hsn: '0403', gst: 5, costPrice: 22, sellPrice: 26, stock: 34, reorderPoint: 60,
    monthlyVelocity: 1_280, supplierId: 'SUP-03', expiry: '2026-08-10', shelfLifeDays: 5,
  },
  {
    id: 'SKU-1011', name: 'Ghee 500ml Tin', tamil: 'நெய்', category: 'Dairy',
    unit: 'tin', hsn: '0405', gst: 12, costPrice: 348, sellPrice: 415, stock: 26, reorderPoint: 30,
    monthlyVelocity: 84, supplierId: 'SUP-03', expiry: '2027-02-14', shelfLifeDays: 365,
  },
  {
    id: 'SKU-1012', name: 'Biscuits Family Pack', tamil: 'பிஸ்கட்', category: 'Snacks & Beverages',
    unit: 'pkt', hsn: '1905', gst: 18, costPrice: 62, sellPrice: 80, stock: 168, reorderPoint: 100,
    monthlyVelocity: 460, supplierId: 'SUP-04',
  },
  {
    id: 'SKU-1013', name: 'Tea Powder 500g', tamil: 'தேயிலை', category: 'Snacks & Beverages',
    unit: 'pkt', hsn: '0902', gst: 5, costPrice: 214, sellPrice: 255, stock: 62, reorderPoint: 50,
    monthlyVelocity: 172, supplierId: 'SUP-04',
  },
  {
    id: 'SKU-1014', name: 'Filter Coffee Powder 500g', tamil: 'காபி பொடி', category: 'Snacks & Beverages',
    unit: 'pkt', hsn: '0901', gst: 5, costPrice: 340, sellPrice: 398, stock: 38, reorderPoint: 30,
    monthlyVelocity: 104, supplierId: 'SUP-04',
  },
  {
    id: 'SKU-1015', name: 'Soft Drink 750ml', tamil: 'குளிர்பானம்', category: 'Snacks & Beverages',
    unit: 'bottle', hsn: '2202', gst: 18, costPrice: 32, sellPrice: 45, stock: 240, reorderPoint: 120,
    monthlyVelocity: 680, supplierId: 'SUP-04', expiry: '2026-11-30', shelfLifeDays: 180,
  },
  {
    id: 'SKU-1016', name: 'Bath Soap 4-pack', tamil: 'குளியல் சோப்பு', category: 'Personal Care',
    unit: 'pack', hsn: '3401', gst: 18, costPrice: 148, sellPrice: 182, stock: 92, reorderPoint: 60,
    monthlyVelocity: 214, supplierId: 'SUP-04',
  },
  {
    id: 'SKU-1017', name: 'Shampoo Sachet Strip', tamil: 'ஷாம்பு', category: 'Personal Care',
    unit: 'strip', hsn: '3305', gst: 18, costPrice: 68, sellPrice: 90, stock: 146, reorderPoint: 80,
    monthlyVelocity: 268, supplierId: 'SUP-04',
  },
  {
    id: 'SKU-1018', name: 'Detergent Powder 1kg', tamil: 'சலவைத் தூள்', category: 'Household',
    unit: 'pkt', hsn: '3402', gst: 18, costPrice: 118, sellPrice: 148, stock: 74, reorderPoint: 70,
    monthlyVelocity: 232, supplierId: 'SUP-04',
  },
  {
    id: 'SKU-1019', name: 'Dishwash Bar 5-pack', tamil: 'பாத்திரம் கழுவும் சோப்பு', category: 'Household',
    unit: 'pack', hsn: '3401', gst: 18, costPrice: 84, sellPrice: 110, stock: 118, reorderPoint: 60,
    monthlyVelocity: 186, supplierId: 'SUP-04',
  },
  {
    id: 'SKU-1020', name: 'Turmeric Powder 200g', tamil: 'மஞ்சள் தூள்', category: 'Spices',
    unit: 'pkt', hsn: '0910', gst: 5, costPrice: 54, sellPrice: 68, stock: 128, reorderPoint: 70,
    monthlyVelocity: 196, supplierId: 'SUP-02',
  },
  {
    id: 'SKU-1021', name: 'Chilli Powder 500g', tamil: 'மிளகாய்த் தூள்', category: 'Spices',
    unit: 'pkt', hsn: '0904', gst: 5, costPrice: 172, sellPrice: 210, stock: 46, reorderPoint: 55,
    monthlyVelocity: 148, supplierId: 'SUP-02',
  },
  {
    id: 'SKU-1022', name: 'Sambar Powder 200g', tamil: 'சாம்பார் பொடி', category: 'Spices',
    unit: 'pkt', hsn: '0910', gst: 5, costPrice: 78, sellPrice: 98, stock: 84, reorderPoint: 50,
    monthlyVelocity: 162, supplierId: 'SUP-02',
  },
  {
    id: 'SKU-1023', name: 'Onion 1kg', tamil: 'வெங்காயம்', category: 'Fresh Produce',
    unit: 'kg', hsn: '0703', gst: 0, costPrice: 34, sellPrice: 46, stock: 180, reorderPoint: 100,
    monthlyVelocity: 2_240, supplierId: 'SUP-05', expiry: '2026-08-21', shelfLifeDays: 21,
  },
  {
    id: 'SKU-1024', name: 'Tomato 1kg', tamil: 'தக்காளி', category: 'Fresh Produce',
    unit: 'kg', hsn: '0702', gst: 0, costPrice: 28, sellPrice: 42, stock: 62, reorderPoint: 80,
    monthlyVelocity: 1_860, supplierId: 'SUP-05', expiry: '2026-08-12', shelfLifeDays: 6,
  },
  {
    id: 'SKU-1025', name: 'Sugar 1kg', tamil: 'சர்க்கரை', category: 'Staples',
    unit: 'pkt', hsn: '1701', gst: 5, costPrice: 42, sellPrice: 52, stock: 156, reorderPoint: 100,
    monthlyVelocity: 480, supplierId: 'SUP-01',
  },
  {
    id: 'SKU-1026', name: 'Wheat Atta 5kg', tamil: 'கோதுமை மாவு', category: 'Staples',
    unit: 'bag', hsn: '1101', gst: 5, costPrice: 218, sellPrice: 258, stock: 58, reorderPoint: 45,
    monthlyVelocity: 168, supplierId: 'SUP-01',
  },
  {
    id: 'SKU-1027', name: 'Idli Rice 10kg', tamil: 'இட்லி அரிசி', category: 'Staples',
    unit: 'bag', hsn: '1006', gst: 5, costPrice: 512, sellPrice: 585, stock: 22, reorderPoint: 28,
    monthlyVelocity: 92, supplierId: 'SUP-01',
  },
  {
    id: 'SKU-1028', name: 'Groundnut Oil 1L', tamil: 'கடலை எண்ணெய்', category: 'Edible Oils',
    unit: 'bottle', hsn: '1508', gst: 5, costPrice: 208, sellPrice: 245, stock: 36, reorderPoint: 45,
    monthlyVelocity: 128, supplierId: 'SUP-02',
  },
]

export const productById = (id: string) => products.find((p) => p.id === id)
export const supplierById = (id: string) => suppliers.find((s) => s.id === id)

export const inventoryStats = {
  totalSkus: products.length,
  stockValue: products.reduce((a, p) => a + p.costPrice * p.stock, 0),
  retailValue: products.reduce((a, p) => a + p.sellPrice * p.stock, 0),
  lowStock: products.filter((p) => p.stock < p.reorderPoint).length,
  expiringSoon: products.filter(
    (p) => p.expiry && new Date(p.expiry).getTime() - new Date('2026-08-07').getTime() < 7 * 864e5,
  ).length,
  deadStock: 2,
  turnoverRate: 9.2,
}

export const categoryMix = [
  { name: 'Staples', revenue: 2_84_600, margin: 11.2 },
  { name: 'Edible Oils', revenue: 1_62_400, margin: 14.8 },
  { name: 'Dairy', revenue: 1_38_900, margin: 9.4 },
  { name: 'Snacks & Beverages', revenue: 1_24_700, margin: 26.1 },
  { name: 'Pulses & Grains', revenue: 96_300, margin: 15.6 },
  { name: 'Household', revenue: 58_200, margin: 24.3 },
  { name: 'Personal Care', revenue: 43_800, margin: 22.7 },
  { name: 'Fresh Produce', revenue: 87_400, margin: 28.4 },
]

/** Open purchase orders against suppliers. */
export const purchaseOrders = [
  {
    id: 'PO-2608-04', supplierId: 'SUP-01', supplier: 'Annapoorna Wholesale Traders',
    raised: '2026-08-05', expected: '2026-08-09', value: 2_18_400, items: 6,
    status: 'In transit' as const,
  },
  {
    id: 'PO-2608-03', supplierId: 'SUP-03', supplier: 'Aavin Distribution — Zone 4',
    raised: '2026-08-07', expected: '2026-08-08', value: 18_600, items: 3,
    status: 'Confirmed' as const,
  },
  {
    id: 'PO-2608-02', supplierId: 'SUP-02', supplier: 'Kovai Oils & Foods',
    raised: '2026-08-04', expected: '2026-08-08', value: 94_200, items: 4,
    status: 'In transit' as const,
  },
  {
    id: 'PO-2608-01', supplierId: 'SUP-04', supplier: 'Sri Vinayaga FMCG Distributors',
    raised: '2026-08-01', expected: '2026-08-06', value: 1_42_800, items: 9,
    status: 'Delayed' as const,
  },
  {
    id: 'PO-2607-19', supplierId: 'SUP-05', supplier: 'Gandhipuram Fresh Mandi',
    raised: '2026-08-07', expected: '2026-08-08', value: 11_400, items: 5,
    status: 'Confirmed' as const,
  },
]
