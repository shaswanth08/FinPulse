/**
 * External-signal intelligence. In production these feeds come from IMD
 * (weather), Agmarknet + supplier APIs (commodity prices) and a curated
 * regional festival calendar. This module holds the current snapshot so the
 * demo narrative is reproducible.
 */

/* ---------------------------------------------------------------- weather */

export const weatherNow = {
  city: 'Coimbatore, Tamil Nadu',
  condition: 'Heavy rain expected',
  temp: 24,
  feelsLike: 26,
  humidity: 88,
  wind: 18,
  rainfallMm: 42,
  updated: '2026-08-07T18:00:00+05:30',
  season: 'Southwest monsoon',
  alert: {
    level: 'serious' as const,
    title: 'IMD orange alert — heavy rainfall',
    body: 'Coimbatore district is under an orange alert for 9–11 August. Expect 60–90mm cumulative rainfall and localised waterlogging on Cross Cut Road.',
  },
}

export const weatherForecast = [
  { day: 'Fri 7', short: 'Fri', condition: 'Rain', tempMax: 27, tempMin: 22, rain: 42, chance: 78, footfallIndex: 82 },
  { day: 'Sat 8', short: 'Sat', condition: 'Rain', tempMax: 26, tempMin: 22, rain: 56, chance: 85, footfallIndex: 74 },
  { day: 'Sun 9', short: 'Sun', condition: 'Heavy rain', tempMax: 25, tempMin: 21, rain: 78, chance: 92, footfallIndex: 58 },
  { day: 'Mon 10', short: 'Mon', condition: 'Heavy rain', tempMax: 25, tempMin: 21, rain: 84, chance: 94, footfallIndex: 54 },
  { day: 'Tue 11', short: 'Tue', condition: 'Rain', tempMax: 26, tempMin: 22, rain: 48, chance: 80, footfallIndex: 68 },
  { day: 'Wed 12', short: 'Wed', condition: 'Cloudy', tempMax: 29, tempMin: 23, rain: 12, chance: 42, footfallIndex: 91 },
  { day: 'Thu 13', short: 'Thu', condition: 'Partly sunny', tempMax: 31, tempMin: 24, rain: 4, chance: 22, footfallIndex: 104 },
]

export const weatherImpact = {
  summary:
    'Three consecutive heavy-rain days from 9 August cut walk-in footfall by an estimated 38%. Home delivery historically absorbs 40% of the loss, and the shortfall recovers over the following week.',
  revenueDelta: -46_800,
  footfallDelta: -38,
  deliveryUplift: 62,
  confidence: 84,
  correlation: 0.71,
  correlationNote:
    'Across 22 rain events since Jun 2024, daily walk-in revenue fell an average 34% on days with more than 50mm rainfall.',
  actions: [
    {
      title: 'Push home delivery on 9–10 August',
      detail: 'Broadcast the delivery slot to the 214 customers within 3km. Past rain-day campaigns recovered ₹18–24K.',
      impact: 21_400,
    },
    {
      title: 'Cut the fresh-produce indent by 40%',
      detail: 'Tomato and leafy stock spoils fastest on low-footfall days. Trim Sunday and Monday orders with Gandhipuram Mandi.',
      impact: 6_800,
    },
    {
      title: 'Front-load the rain basket',
      detail: 'Move tea, coffee, biscuits and instant items to the counter display — rain days lift these categories 26%.',
      impact: 9_200,
    },
  ],
  historicalRainDays: [
    { event: '18 Jul 2026', rain: 64, revenue: 24_180, baseline: 34_900 },
    { event: '02 Jul 2026', rain: 51, revenue: 26_720, baseline: 33_400 },
    { event: '14 Jun 2026', rain: 72, revenue: 22_940, baseline: 35_600 },
    { event: '29 May 2026', rain: 58, revenue: 25_310, baseline: 34_200 },
    { event: '11 May 2026', rain: 46, revenue: 28_640, baseline: 33_800 },
  ],
}

/* --------------------------------------------------------------- festival */

export const festivals = [
  {
    id: 'FST-01',
    name: 'Varalakshmi Vratham',
    tamil: 'வரலட்சுமி விரதம்',
    date: '2026-08-21',
    daysAway: 14,
    tier: 'Regional' as const,
    expectedUplift: 34,
    expectedRevenue: 1_42_000,
    prepDays: 5,
    confidence: 88,
    categories: ['Staples', 'Edible Oils', 'Dairy', 'Fresh Produce'],
    note: 'Household pooja demand concentrates in the three days before. Ghee, gingelly oil, jaggery and flowers drive the basket.',
    stockPlan: [
      { product: 'Ghee 500ml Tin', current: 26, recommended: 64, uplift: 146 },
      { product: 'Gingelly Oil 500ml', current: 54, recommended: 96, uplift: 78 },
      { product: 'Sugar 1kg', current: 156, recommended: 240, uplift: 54 },
      { product: 'Aavin Milk 500ml', current: 210, recommended: 320, uplift: 52 },
    ],
  },
  {
    id: 'FST-02',
    name: 'Krishna Jayanthi',
    tamil: 'கிருஷ்ண ஜெயந்தி',
    date: '2026-09-04',
    daysAway: 28,
    tier: 'Regional' as const,
    expectedUplift: 22,
    expectedRevenue: 96_000,
    prepDays: 4,
    confidence: 82,
    categories: ['Dairy', 'Staples', 'Snacks & Beverages'],
    note: 'Butter, milk and rice-flour demand spikes. Snack ingredients (seedai, murukku) lift flour and oil volumes.',
    stockPlan: [
      { product: 'Aavin Milk 500ml', current: 210, recommended: 360, uplift: 71 },
      { product: 'Sunflower Oil 1L Pouch', current: 88, recommended: 180, uplift: 105 },
      { product: 'Sugar 1kg', current: 156, recommended: 220, uplift: 41 },
    ],
  },
  {
    id: 'FST-03',
    name: 'Vinayagar Chaturthi',
    tamil: 'விநாயகர் சதுர்த்தி',
    date: '2026-09-14',
    daysAway: 38,
    tier: 'Major' as const,
    expectedUplift: 41,
    expectedRevenue: 1_86_000,
    prepDays: 6,
    confidence: 91,
    categories: ['Staples', 'Dairy', 'Fresh Produce', 'Edible Oils'],
    note: 'The largest September driver. Modak ingredients, coconut, jaggery and pooja provisions all move together.',
    stockPlan: [
      { product: 'Coconut Oil 1L', current: 42, recommended: 88, uplift: 110 },
      { product: 'Ponni Boiled Rice 25kg', current: 18, recommended: 46, uplift: 156 },
      { product: 'Ghee 500ml Tin', current: 26, recommended: 58, uplift: 123 },
      { product: 'Chana Dal 1kg', current: 132, recommended: 210, uplift: 59 },
    ],
  },
  {
    id: 'FST-04',
    name: 'Ayudha Pooja & Vijayadashami',
    tamil: 'ஆயுத பூஜை',
    date: '2026-10-19',
    daysAway: 73,
    tier: 'Major' as const,
    expectedUplift: 48,
    expectedRevenue: 2_28_000,
    prepDays: 8,
    confidence: 89,
    categories: ['Staples', 'Fresh Produce', 'Snacks & Beverages', 'Dairy'],
    note: 'Nine-day Navratri run-up followed by the Ayudha Pooja peak. Sundal ingredients (all pulses) are the standout mover.',
    stockPlan: [
      { product: 'Chana Dal 1kg', current: 132, recommended: 320, uplift: 142 },
      { product: 'Toor Dal 1kg', current: 96, recommended: 260, uplift: 171 },
      { product: 'Sugar 1kg', current: 156, recommended: 300, uplift: 92 },
    ],
  },
  {
    id: 'FST-05',
    name: 'Deepavali',
    tamil: 'தீபாவளி',
    date: '2026-11-08',
    daysAway: 93,
    tier: 'Peak' as const,
    expectedUplift: 96,
    expectedRevenue: 4_84_000,
    prepDays: 14,
    confidence: 94,
    categories: ['Staples', 'Edible Oils', 'Dairy', 'Snacks & Beverages', 'Personal Care'],
    note: 'The single biggest revenue event of the year — last Deepavali contributed 31% of November revenue. Sweet-making inputs, gift hampers and bath-set demand peak simultaneously.',
    stockPlan: [
      { product: 'Ghee 500ml Tin', current: 26, recommended: 180, uplift: 592 },
      { product: 'Sunflower Oil 1L Pouch', current: 88, recommended: 420, uplift: 377 },
      { product: 'Sugar 1kg', current: 156, recommended: 520, uplift: 233 },
      { product: 'Bath Soap 4-pack', current: 92, recommended: 260, uplift: 183 },
    ],
  },
  {
    id: 'FST-06',
    name: 'Pongal',
    tamil: 'பொங்கல்',
    date: '2027-01-14',
    daysAway: 160,
    tier: 'Peak' as const,
    expectedUplift: 72,
    expectedRevenue: 3_42_000,
    prepDays: 12,
    confidence: 86,
    categories: ['Staples', 'Dairy', 'Fresh Produce'],
    note: 'Rice, jaggery, milk and turmeric plants drive a four-day surge. Bulk rice sales double.',
    stockPlan: [
      { product: 'Ponni Boiled Rice 25kg', current: 18, recommended: 120, uplift: 567 },
      { product: 'Aavin Milk 500ml', current: 210, recommended: 640, uplift: 205 },
      { product: 'Sugar 1kg', current: 156, recommended: 380, uplift: 144 },
    ],
  },
]

/** Last year's actual festival performance — the model's training signal. */
export const festivalHistory = [
  { name: 'Varalakshmi', predicted: 1_28_000, actual: 1_34_600 },
  { name: 'Krishna Jayanthi', predicted: 88_000, actual: 84_200 },
  { name: 'Vinayagar Chaturthi', predicted: 1_64_000, actual: 1_78_400 },
  { name: 'Ayudha Pooja', predicted: 2_04_000, actual: 2_11_800 },
  { name: 'Deepavali', predicted: 4_18_000, actual: 4_46_200 },
  { name: 'Pongal', predicted: 2_96_000, actual: 3_08_400 },
]

/* ----------------------------------------------------------------- market */

export const commodities = [
  {
    id: 'CMD-01', name: 'Ponni Rice', market: 'Coimbatore Mandi', unit: '25kg bag',
    price: 1_310, prevPrice: 1_248, change: 4.97, trend: 'rising' as const,
    forecast30: 1_386, forecastConfidence: 81,
    note: 'Kharif procurement delays in the delta districts are tightening supply. Buy forward before the Vinayagar Chaturthi surge.',
    history: [1_186, 1_204, 1_212, 1_198, 1_226, 1_248, 1_310],
  },
  {
    id: 'CMD-02', name: 'Sunflower Oil', market: 'Kovai Wholesale', unit: '1L pouch',
    price: 142, prevPrice: 151, change: -5.96, trend: 'falling' as const,
    forecast30: 136, forecastConfidence: 76,
    note: 'Import duty rollback has pushed edible-oil landed cost down. Margins expand if retail price holds.',
    history: [158, 156, 154, 149, 152, 151, 142],
  },
  {
    id: 'CMD-03', name: 'Toor Dal', market: 'Coimbatore Mandi', unit: '1kg',
    price: 148, prevPrice: 142, change: 4.23, trend: 'rising' as const,
    forecast30: 159, forecastConfidence: 79,
    note: 'Myanmar import arrivals are thin. Expect a further 6–8% rise before the Navratri sundal season.',
    history: [131, 134, 138, 136, 140, 142, 148],
  },
  {
    id: 'CMD-04', name: 'Onion', market: 'Gandhipuram Mandi', unit: '1kg',
    price: 34, prevPrice: 41, change: -17.07, trend: 'falling' as const,
    forecast30: 38, forecastConfidence: 68,
    note: 'Fresh Maharashtra arrivals have crashed the spot rate. The window is short — rates typically rebound within four weeks.',
    history: [28, 32, 38, 44, 43, 41, 34],
  },
  {
    id: 'CMD-05', name: 'Sugar', market: 'Kovai Wholesale', unit: '1kg',
    price: 42, prevPrice: 41, change: 2.44, trend: 'rising' as const,
    forecast30: 45, forecastConfidence: 84,
    note: 'Mill dispatch quotas tightened ahead of the festival quarter. Lock the Deepavali requirement early.',
    history: [38, 39, 39, 40, 40, 41, 42],
  },
  {
    id: 'CMD-06', name: 'Ghee', market: 'Aavin Zone 4', unit: '500ml tin',
    price: 348, prevPrice: 342, change: 1.75, trend: 'rising' as const,
    forecast30: 364, forecastConfidence: 72,
    note: 'Procurement price revised from 1 August. Festival demand will keep pressure on through November.',
    history: [326, 330, 334, 338, 340, 342, 348],
  },
]

export const marketInsights = [
  {
    title: 'Buy rice forward — the window closes in 11 days',
    body: 'Ponni is up 4.97% week over week and the model projects ₹1,386 by early September, before Vinayagar Chaturthi demand lands. Buying 40 bags now against the festival plan saves an estimated ₹3,040.',
    impact: 3_040,
    confidence: 81,
    tone: 'warning' as const,
  },
  {
    title: 'Hold retail oil price — margin expansion of 4.2 points',
    body: 'Sunflower oil landed cost fell ₹9 a pouch while your shelf price is unchanged. Holding the ₹165 price for three weeks adds roughly ₹3,780 of margin on current velocity.',
    impact: 3_780,
    confidence: 88,
    tone: 'good' as const,
  },
  {
    title: 'Onion spot rate at a four-month low',
    body: 'At ₹34/kg the spot rate is 17% below last week. Your margin on onion is already the highest in the catalogue at 26.1% — a two-week forward buy at this rate is worth ₹2,180.',
    impact: 2_180,
    confidence: 68,
    tone: 'good' as const,
  },
]

export const supplierPriceTrends = [
  { month: 'Mar 26', annapoorna: 100, kovai: 100, vinayaga: 100 },
  { month: 'Apr 26', annapoorna: 102, kovai: 98, vinayaga: 101 },
  { month: 'May 26', annapoorna: 104, kovai: 97, vinayaga: 103 },
  { month: 'Jun 26', annapoorna: 103, kovai: 95, vinayaga: 106 },
  { month: 'Jul 26', annapoorna: 106, kovai: 94, vinayaga: 108 },
  { month: 'Aug 26', annapoorna: 111, kovai: 90, vinayaga: 109 },
]

/* ------------------------------------------------------------ restocking */

export const restockPlan = [
  {
    id: 'RS-01', productId: 'SKU-1006', product: 'Sunflower Oil 1L Pouch',
    currentStock: 88, reorderPoint: 150, recommendedQty: 240, daysOfCover: 6,
    unitCost: 142, orderValue: 34_080, expectedProfit: 5_520, priority: 'critical' as const,
    supplierId: 'SUP-02', supplier: 'Kovai Oils & Foods', leadDays: 3, confidence: 92,
    reason: 'Velocity is 420/month and cover drops below 6 days. Landed cost is also at a 6-month low, so the buy protects margin as well as availability.',
    drivers: [
      { label: 'Stock cover below 7 days', weight: 88, direction: 'up' as const },
      { label: 'Supplier price 6% below trend', weight: 64, direction: 'up' as const },
      { label: 'Krishna Jayanthi demand in 28 days', weight: 41, direction: 'up' as const },
    ],
  },
  {
    id: 'RS-02', productId: 'SKU-1003', product: 'Toor Dal 1kg',
    currentStock: 96, reorderPoint: 120, recommendedQty: 180, daysOfCover: 8,
    unitCost: 148, orderValue: 26_640, expectedProfit: 4_320, priority: 'critical' as const,
    supplierId: 'SUP-01', supplier: 'Annapoorna Wholesale Traders', leadDays: 2, confidence: 89,
    reason: 'Below reorder point with commodity price rising 4.2%. Navratri sundal demand adds a further 140-unit pull in October.',
    drivers: [
      { label: 'Below reorder point', weight: 82, direction: 'up' as const },
      { label: 'Commodity price rising', weight: 71, direction: 'up' as const },
      { label: 'Navratri demand build', weight: 48, direction: 'up' as const },
    ],
  },
  {
    id: 'RS-03', productId: 'SKU-1001', product: 'Ponni Boiled Rice 25kg',
    currentStock: 18, reorderPoint: 24, recommendedQty: 46, daysOfCover: 9,
    unitCost: 1_310, orderValue: 60_260, expectedProfit: 7_820, priority: 'high' as const,
    supplierId: 'SUP-01', supplier: 'Annapoorna Wholesale Traders', leadDays: 2, confidence: 86,
    reason: 'Your highest-value SKU is below reorder with the mandi rate climbing. Buying ahead of the projected ₹1,386 covers Vinayagar Chaturthi at today\'s cost.',
    drivers: [
      { label: 'Price forecast +5.8% in 30 days', weight: 79, direction: 'up' as const },
      { label: 'Festival demand in 38 days', weight: 66, direction: 'up' as const },
      { label: 'Below reorder point', weight: 58, direction: 'up' as const },
    ],
  },
  {
    id: 'RS-04', productId: 'SKU-1010', product: 'Aavin Curd 200g',
    currentStock: 34, reorderPoint: 60, recommendedQty: 90, daysOfCover: 1,
    unitCost: 22, orderValue: 1_980, expectedProfit: 360, priority: 'high' as const,
    supplierId: 'SUP-03', supplier: 'Aavin Distribution — Zone 4', leadDays: 1, confidence: 94,
    reason: 'Daily-perishable line running at one day of cover. The route order must go in before the 6 AM cut-off.',
    drivers: [
      { label: 'One day of cover remaining', weight: 94, direction: 'up' as const },
      { label: 'Daily route order — 1 day lead', weight: 52, direction: 'up' as const },
    ],
  },
  {
    id: 'RS-05', productId: 'SKU-1021', product: 'Chilli Powder 500g',
    currentStock: 46, reorderPoint: 55, recommendedQty: 80, daysOfCover: 9,
    unitCost: 172, orderValue: 13_760, expectedProfit: 3_040, priority: 'medium' as const,
    supplierId: 'SUP-02', supplier: 'Kovai Oils & Foods', leadDays: 3, confidence: 81,
    reason: 'Just below reorder point with steady 148/month velocity. No price pressure — a routine top-up is enough.',
    drivers: [
      { label: 'Below reorder point', weight: 63, direction: 'up' as const },
      { label: 'Stable velocity', weight: 34, direction: 'down' as const },
    ],
  },
  {
    id: 'RS-06', productId: 'SKU-1028', product: 'Groundnut Oil 1L',
    currentStock: 36, reorderPoint: 45, recommendedQty: 70, daysOfCover: 8,
    unitCost: 208, orderValue: 14_560, expectedProfit: 2_590, priority: 'medium' as const,
    supplierId: 'SUP-02', supplier: 'Kovai Oils & Foods', leadDays: 3, confidence: 78,
    reason: 'Below reorder with a 128/month pull. Combine with the sunflower-oil order to hit the Kovai free-freight slab.',
    drivers: [
      { label: 'Below reorder point', weight: 61, direction: 'up' as const },
      { label: 'Combines with existing PO', weight: 44, direction: 'up' as const },
    ],
  },
  {
    id: 'RS-07', productId: 'SKU-1027', product: 'Idli Rice 10kg',
    currentStock: 22, reorderPoint: 28, recommendedQty: 40, daysOfCover: 7,
    unitCost: 512, orderValue: 20_480, expectedProfit: 2_920, priority: 'medium' as const,
    supplierId: 'SUP-01', supplier: 'Annapoorna Wholesale Traders', leadDays: 2, confidence: 83,
    reason: 'Hotel and mess accounts consume 60% of this line. Two of them place monthly orders in the next 10 days.',
    drivers: [
      { label: 'Committed mess orders upcoming', weight: 68, direction: 'up' as const },
      { label: 'Below reorder point', weight: 55, direction: 'up' as const },
    ],
  },
  {
    id: 'RS-08', productId: 'SKU-1011', product: 'Ghee 500ml Tin',
    currentStock: 26, reorderPoint: 30, recommendedQty: 60, daysOfCover: 9,
    unitCost: 348, orderValue: 20_880, expectedProfit: 4_020, priority: 'high' as const,
    supplierId: 'SUP-03', supplier: 'Aavin Distribution — Zone 4', leadDays: 1, confidence: 87,
    reason: 'Varalakshmi Vratham in 14 days lifts ghee 146% against the current base. Procurement price has already been revised upward once.',
    drivers: [
      { label: 'Varalakshmi Vratham in 14 days', weight: 84, direction: 'up' as const },
      { label: 'Procurement price rising', weight: 57, direction: 'up' as const },
      { label: 'Below reorder point', weight: 46, direction: 'up' as const },
    ],
  },
]

export const restockSummary = {
  totalOrderValue: restockPlan.reduce((a, r) => a + r.orderValue, 0),
  totalExpectedProfit: restockPlan.reduce((a, r) => a + r.expectedProfit, 0),
  criticalCount: restockPlan.filter((r) => r.priority === 'critical').length,
  stockoutRiskAverted: 68_400,
  modelNote:
    'Demand is modelled per SKU from 26 months of till data with gradient-boosted regression over velocity, seasonality, weather and festival features. Quantities are clipped to supplier pack sizes and to available working capital.',
}
