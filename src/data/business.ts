/**
 * The demo business. Every module reads from this single profile so the
 * app tells one coherent story: a ₹1.02 Cr/yr grocery store in
 * Coimbatore heading into the festival quarter with a September cash pinch.
 */
export const business = {
  name: 'Ravi Grocery Store',
  legalName: 'Ravi Provision Stores',
  owner: 'Ravi Kumar',
  ownerEmail: 'ravi@ravigrocery.in',
  ownerPhone: '+91 98430 21764',
  type: 'Retail — Grocery & Provisions',
  category: 'Kirana / General Store',
  address: '17/3, Cross Cut Road, Gandhipuram',
  city: 'Coimbatore',
  state: 'Tamil Nadu',
  pincode: '641012',
  gstin: '33AABCR1429P1ZK',
  fssai: '12422018000341',
  employees: 4,
  openedOn: '2016-06-14',
  language: 'English',
  currency: 'INR',
  fiscalYear: 'Apr 2026 – Mar 2027',
  storeHours: '7:00 AM – 9:30 PM',
  weeklyOff: 'None',
}

/** Today's live counters, as of the demo anchor date (7 Aug 2026, 6:40 PM IST). */
export const today = {
  date: '2026-08-07',
  sales: 38_420,
  salesYesterday: 34_180,
  expenses: 21_760,
  expensesYesterday: 12_940,
  profit: 16_660,
  profitYesterday: 21_240,
  billsCount: 96,
  billsYesterday: 88,
  avgTicket: 400,
  cashBalance: 3_42_580,
  cashBalanceLastWeek: 3_18_900,
  bankBalance: 2_14_300,
  cashInHand: 1_28_280,
  footfall: 118,
  creditGivenToday: 4_850,
  upiShare: 61,
}

export const monthToDate = {
  revenue: 2_46_800,
  revenueLastMonthSame: 2_21_400,
  expenses: 1_79_200,
  grossMargin: 21.4,
  netMargin: 8.9,
  target: 9_20_000,
  daysElapsed: 7,
  daysInMonth: 31,
}

/** Trailing-twelve-month revenue/expense/profit — the spine of every trend chart. */
export const monthlyHistory = [
  { month: 'Aug 25', revenue: 7_42_000, expenses: 6_18_400, profit: 1_23_600, orders: 2410 },
  { month: 'Sep 25', revenue: 7_96_500, expenses: 6_71_200, profit: 1_25_300, orders: 2536 },
  { month: 'Oct 25', revenue: 9_84_300, expenses: 8_02_900, profit: 1_81_400, orders: 3118 },
  { month: 'Nov 25', revenue: 10_62_800, expenses: 8_59_600, profit: 2_03_200, orders: 3342 },
  { month: 'Dec 25', revenue: 9_18_700, expenses: 7_64_100, profit: 1_54_600, orders: 2905 },
  { month: 'Jan 26', revenue: 8_46_200, expenses: 7_09_800, profit: 1_36_400, orders: 2698 },
  { month: 'Feb 26', revenue: 7_88_400, expenses: 6_62_300, profit: 1_26_100, orders: 2544 },
  { month: 'Mar 26', revenue: 8_31_600, expenses: 6_94_500, profit: 1_37_100, orders: 2671 },
  { month: 'Apr 26', revenue: 8_74_900, expenses: 7_26_200, profit: 1_48_700, orders: 2790 },
  { month: 'May 26', revenue: 9_12_400, expenses: 7_58_800, profit: 1_53_600, orders: 2882 },
  { month: 'Jun 26', revenue: 8_58_100, expenses: 7_18_900, profit: 1_39_200, orders: 2734 },
  { month: 'Jul 26', revenue: 8_96_300, expenses: 7_42_600, profit: 1_53_700, orders: 2846 },
]

/** Last 30 daily closes — used by sparklines and the daily trend view. */
export const dailySales = [
  { date: '2026-07-09', sales: 27_640, expenses: 9_120, bills: 74 },
  { date: '2026-07-10', sales: 31_280, expenses: 11_400, bills: 82 },
  { date: '2026-07-11', sales: 36_910, expenses: 14_260, bills: 94 },
  { date: '2026-07-12', sales: 41_350, expenses: 8_940, bills: 108 },
  { date: '2026-07-13', sales: 24_180, expenses: 46_800, bills: 66 },
  { date: '2026-07-14', sales: 26_720, expenses: 10_240, bills: 71 },
  { date: '2026-07-15', sales: 29_460, expenses: 12_180, bills: 79 },
  { date: '2026-07-16', sales: 30_140, expenses: 9_860, bills: 81 },
  { date: '2026-07-17', sales: 33_820, expenses: 13_540, bills: 88 },
  { date: '2026-07-18', sales: 38_270, expenses: 15_920, bills: 97 },
  { date: '2026-07-19', sales: 42_680, expenses: 10_310, bills: 112 },
  { date: '2026-07-20', sales: 25_940, expenses: 62_400, bills: 69 },
  { date: '2026-07-21', sales: 28_310, expenses: 11_080, bills: 76 },
  { date: '2026-07-22', sales: 30_780, expenses: 12_760, bills: 82 },
  { date: '2026-07-23', sales: 32_460, expenses: 9_540, bills: 85 },
  { date: '2026-07-24', sales: 35_190, expenses: 14_120, bills: 91 },
  { date: '2026-07-25', sales: 39_840, expenses: 18_450, bills: 103 },
  { date: '2026-07-26', sales: 44_120, expenses: 11_260, bills: 118 },
  { date: '2026-07-27', sales: 26_580, expenses: 58_900, bills: 70 },
  { date: '2026-07-28', sales: 29_140, expenses: 10_720, bills: 78 },
  { date: '2026-07-29', sales: 31_620, expenses: 13_180, bills: 84 },
  { date: '2026-07-30', sales: 34_280, expenses: 21_940, bills: 89 },
  { date: '2026-07-31', sales: 40_760, expenses: 16_380, bills: 106 },
  { date: '2026-08-01', sales: 46_310, expenses: 12_540, bills: 124 },
  { date: '2026-08-02', sales: 33_890, expenses: 9_180, bills: 92 },
  { date: '2026-08-03', sales: 30_240, expenses: 54_600, bills: 80 },
  { date: '2026-08-04', sales: 32_680, expenses: 11_920, bills: 86 },
  { date: '2026-08-05', sales: 35_410, expenses: 13_640, bills: 93 },
  { date: '2026-08-06', sales: 34_180, expenses: 12_940, bills: 88 },
  { date: '2026-08-07', sales: 38_420, expenses: 21_760, bills: 96 },
]

/** Hour-of-day × day-of-week footfall intensity (avg bills). Powers the heatmap. */
export const trafficHeatmap = {
  hours: ['7a', '9a', '11a', '1p', '3p', '5p', '7p', '9p'],
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  values: [
    [4, 8, 9, 6, 5, 11, 14, 7],
    [4, 7, 8, 6, 5, 10, 13, 6],
    [5, 8, 9, 7, 6, 11, 14, 7],
    [5, 9, 10, 7, 6, 12, 16, 8],
    [6, 11, 12, 9, 8, 15, 19, 10],
    [8, 14, 16, 12, 11, 20, 26, 13],
    [9, 15, 13, 9, 7, 16, 21, 9],
  ],
}

/* ------------------------------------------------------- health scoring */

export const healthScore = {
  overall: 72,
  band: 'Stable',
  lastMonth: 68,
  percentileVsPeers: 64,
  peerLabel: 'grocery retailers in Tamil Nadu with ₹75L–₹1.2Cr turnover',
  updated: '2026-08-07T06:00:00+05:30',
  pillars: [
    {
      key: 'cash',
      name: 'Cash Flow',
      score: 64,
      weight: 30,
      delta: -6,
      band: 'Watch',
      note: 'Two consecutive weeks of negative net cash movement, driven by supplier pre-payments ahead of the festival stock-up.',
      levers: ['Collect ₹1.18L of overdue credit', 'Stagger the Sept supplier payment into two tranches'],
    },
    {
      key: 'inventory',
      name: 'Inventory Health',
      score: 78,
      weight: 20,
      delta: +4,
      band: 'Healthy',
      note: 'Turnover improved to 9.2× annualised. Six SKUs are below reorder point and two carry near-term expiry.',
      levers: ['Clear 34 units of expiring curd stock', 'Raise PO for the six low-stock staples'],
    },
    {
      key: 'loans',
      name: 'Debt Servicing',
      score: 71,
      weight: 20,
      delta: +2,
      band: 'Stable',
      note: 'EMI-to-revenue ratio is 2.6%, comfortably inside the 8% threshold. Coverage dips in September to 1.4×.',
      levers: ['Keep ₹40K EMI buffer ring-fenced through September'],
    },
    {
      key: 'growth',
      name: 'Growth',
      score: 81,
      weight: 15,
      delta: +7,
      band: 'Strong',
      note: 'Revenue is up 20.8% year over year with repeat-customer share at 68%. Basket size grew ₹34 versus last quarter.',
      levers: ['Launch the Diwali hamper pre-book — ₹1.8L incremental modelled'],
    },
    {
      key: 'credit',
      name: 'Credit Discipline',
      score: 58,
      weight: 15,
      delta: -9,
      band: 'At risk',
      note: 'Receivables aged over 30 days climbed to ₹1.18L. Four accounts hold 71% of the total exposure.',
      levers: ['Send WhatsApp reminders to the four largest overdue accounts', 'Cap new credit for accounts past 45 days'],
    },
  ],
  history: [
    { month: 'Feb 26', score: 61 },
    { month: 'Mar 26', score: 63 },
    { month: 'Apr 26', score: 66 },
    { month: 'May 26', score: 70 },
    { month: 'Jun 26', score: 69 },
    { month: 'Jul 26', score: 68 },
    { month: 'Aug 26', score: 72 },
  ],
}

/* ------------------------------------------------------------- team ---- */

export const team = [
  { name: 'Ravi Kumar', role: 'Owner', phone: '+91 98430 21764', since: '2016-06-14', access: 'Full access' },
  { name: 'Lakshmi Ravi', role: 'Co-owner / Accounts', phone: '+91 98430 21765', since: '2016-06-14', access: 'Full access' },
  { name: 'Suresh M', role: 'Counter & Billing', phone: '+91 90031 44820', since: '2021-03-02', access: 'Billing only' },
  { name: 'Karthik R', role: 'Stock & Delivery', phone: '+91 73970 18265', since: '2023-11-19', access: 'Inventory only' },
]
