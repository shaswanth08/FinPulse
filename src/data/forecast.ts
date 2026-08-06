import type { Recommendation, RiskItem } from './types'

/**
 * The six-month forward view. `actual` is populated for closed months and
 * null onward; `predicted` carries the model line with a P10–P90 band.
 * The joint series is what the prediction chart renders — a single axis with
 * a shaded forecast region rather than two scales.
 */
export const cashFlowForecast = [
  { month: 'Mar 26', actual: 1_37_100, predicted: 1_34_800, low: 1_21_000, high: 1_48_600, closing: 2_84_600, isForecast: false },
  { month: 'Apr 26', actual: 1_48_700, predicted: 1_44_200, low: 1_29_800, high: 1_58_600, closing: 3_02_400, isForecast: false },
  { month: 'May 26', actual: 1_53_600, predicted: 1_51_900, low: 1_36_700, high: 1_67_100, closing: 3_28_900, isForecast: false },
  { month: 'Jun 26', actual: 1_39_200, predicted: 1_42_400, low: 1_28_200, high: 1_56_600, closing: 3_15_400, isForecast: false },
  { month: 'Jul 26', actual: 1_53_700, predicted: 1_49_800, low: 1_34_800, high: 1_64_800, closing: 3_36_200, isForecast: false },
  { month: 'Aug 26', actual: 1_46_200, predicted: 1_48_600, low: 1_33_700, high: 1_63_500, closing: 3_42_580, isForecast: false },
  { month: 'Sep 26', actual: null, predicted: 84_300, low: 61_400, high: 1_07_200, closing: 1_98_400, isForecast: true },
  { month: 'Oct 26', actual: null, predicted: 2_18_600, low: 1_82_100, high: 2_55_100, closing: 3_64_800, isForecast: true },
  { month: 'Nov 26', actual: null, predicted: 3_26_400, low: 2_68_900, high: 3_83_900, closing: 6_12_300, isForecast: true },
  { month: 'Dec 26', actual: null, predicted: 1_92_800, low: 1_54_200, high: 2_31_400, closing: 6_84_100, isForecast: true },
  { month: 'Jan 27', actual: null, predicted: 2_46_100, low: 1_94_400, high: 2_97_800, closing: 7_92_600, isForecast: true },
]

export const forecastMeta = {
  horizonMonths: 6,
  generated: '2026-08-07T06:00:00+05:30',
  modelVersion: 'FinPulse Forecast v3.2',
  method:
    'Gradient-boosted regression over 26 months of transaction history, blended with a seasonal-decomposition baseline. External features: IMD rainfall, the Tamil Nadu festival calendar, Agmarknet commodity indices and the committed EMI schedule.',
  overallConfidence: 87,
  backtestMape: 6.4,
  backtestWindow: 'rolling 12-month, 8 folds',
  trainedOn: '2,846 daily closes · 18,204 invoices',
  confidenceByMonth: [
    { month: 'Sep 26', confidence: 92 },
    { month: 'Oct 26', confidence: 89 },
    { month: 'Nov 26', confidence: 86 },
    { month: 'Dec 26', confidence: 84 },
    { month: 'Jan 27', confidence: 79 },
  ],
  drivers: [
    { label: 'Seasonal festival demand (Deepavali, Pongal)', weight: 92, direction: 'up' as const },
    { label: 'Committed EMI outflow ₹26,890/month', weight: 74, direction: 'down' as const },
    { label: 'September supplier pre-payment cycle', weight: 68, direction: 'down' as const },
    { label: 'Receivables ageing past 30 days', weight: 61, direction: 'down' as const },
    { label: 'Repeat-customer growth trend +20.8% YoY', weight: 54, direction: 'up' as const },
  ],
  narrative:
    'Cash generation stays healthy through August, then compresses sharply in September as festival stock-up and the supplier payment cycle land in the same fortnight. The model puts closing cash at ₹1.98L on 30 September — the lowest point in the horizon and ₹1.44L below the operating floor. From October the festival quarter reverses the position, with November the strongest month on record at a projected ₹3.26L of net cash generation.',
}

/** Week-level detail for the September pinch — the risk timeline reads from this. */
export const weeklyForecast = [
  { week: '10 Aug', inflow: 2_48_000, outflow: 2_12_000, closing: 3_78_580 },
  { week: '17 Aug', inflow: 2_62_000, outflow: 2_18_000, closing: 4_22_580 },
  { week: '24 Aug', inflow: 2_94_000, outflow: 2_46_000, closing: 4_70_580 },
  { week: '31 Aug', inflow: 2_36_000, outflow: 3_64_000, closing: 3_42_580 },
  { week: '07 Sep', inflow: 2_18_000, outflow: 2_86_000, closing: 2_74_580 },
  { week: '14 Sep', inflow: 2_84_000, outflow: 3_92_000, closing: 1_66_580 },
  { week: '21 Sep', inflow: 2_12_000, outflow: 2_54_000, closing: 1_24_580 },
  { week: '28 Sep', inflow: 2_46_000, outflow: 2_14_000, closing: 1_98_400 },
]

export const OPERATING_FLOOR = 2_40_000

/* -------------------------------------------------------------- risk ---- */

export const risks: RiskItem[] = [
  {
    id: 'RSK-01',
    title: 'Cash falls ₹1.15L below the operating floor in late September',
    category: 'Cash Flow',
    severity: 'critical',
    probability: 78,
    impact: 1_15_420,
    window: '14 – 28 September 2026',
    daysOut: 38,
    detail:
      'Vinayagar Chaturthi stock-up (₹2.4L), the Annapoorna supplier settlement (₹1.84L) and both EMIs (₹26,890) fall inside a single fortnight, while ₹1.18L of receivables sit past 30 days. Projected closing cash bottoms at ₹1.24L against a ₹2.40L operating floor.',
    drivers: [
      { label: 'Festival stock-up concentrated in one fortnight', weight: 88, direction: 'up' },
      { label: 'Supplier settlement due 18 Sep', weight: 76, direction: 'up' },
      { label: 'Receivables past 30 days (₹1.18L)', weight: 69, direction: 'up' },
      { label: 'Two EMIs in the same window', weight: 47, direction: 'up' },
    ],
    actions: [
      'Split the Annapoorna settlement into two tranches — ₹1.0L on 18 Sep, ₹84K on 2 Oct',
      'Collect the four largest overdue accounts before 12 September (₹1.18L recoverable)',
      'Move ₹60K of the Chaturthi stock-up into the first week of September at current prices',
    ],
    confidence: 84,
  },
  {
    id: 'RSK-02',
    title: 'Receivables concentration — 4 accounts hold 71% of exposure',
    category: 'Credit',
    severity: 'serious',
    probability: 64,
    impact: 88_300,
    window: 'Ongoing',
    daysOut: 0,
    detail:
      'Meenakshi Catering (₹62.4K, 52 days), Hotel Sri Balaji Mess (₹38.9K, 38 days), Sakthi Provision (₹28.6K) and Vignesh Enterprises (₹19.8K) together carry ₹1.50L. Meenakshi has slipped from a 21-day average to 52 days over two cycles.',
    drivers: [
      { label: 'Meenakshi payment cycle slipping', weight: 82, direction: 'up' },
      { label: 'Exposure concentrated in 4 accounts', weight: 71, direction: 'up' },
      { label: 'Average collection days 24 vs 15 target', weight: 58, direction: 'up' },
    ],
    actions: [
      'Freeze new credit for Meenakshi Catering until the balance drops below ₹30K',
      'Move Hotel Sri Balaji to a 50% advance structure',
      'Enable automated WhatsApp reminders at day 15 and day 25',
    ],
    confidence: 88,
  },
  {
    id: 'RSK-03',
    title: 'Stock-out risk on 6 SKUs before the Chaturthi window',
    category: 'Inventory',
    severity: 'serious',
    probability: 71,
    impact: 68_400,
    window: '8 – 20 August 2026',
    daysOut: 1,
    detail:
      'Sunflower oil (6 days cover), toor dal (8 days), Ponni rice (9 days), curd (1 day), chilli powder and groundnut oil are all below reorder point. Combined lost-sale exposure over the festival build is ₹68,400.',
    drivers: [
      { label: 'Six SKUs below reorder point', weight: 79, direction: 'up' },
      { label: 'Supplier lead time 2–3 days', weight: 52, direction: 'up' },
      { label: 'Festival demand ramp begins 16 Aug', weight: 64, direction: 'up' },
    ],
    actions: [
      'Raise the consolidated Kovai Oils PO today — ₹48,640 covers three of the six',
      'Add curd to tomorrow\'s Aavin route order before the 6 AM cut-off',
      'Approve the ₹60,260 Ponni rice buy before the mandi rate moves again',
    ],
    confidence: 86,
  },
  {
    id: 'RSK-04',
    title: 'EMI coverage thins to 1.4× in September',
    category: 'Loan',
    severity: 'warning',
    probability: 52,
    impact: 26_890,
    window: '3 – 12 September 2026',
    daysOut: 27,
    detail:
      'Both EMIs total ₹26,890 against a projected free-cash position of ₹37,600 in that window — a 1.4× cover against a 3× comfort threshold. A missed payment would cost ₹1,845 in penalty and dent the 748 credit score.',
    drivers: [
      { label: 'September free cash compressed', weight: 74, direction: 'up' },
      { label: 'Two EMIs nine days apart', weight: 48, direction: 'up' },
      { label: 'EMI-to-revenue ratio still low at 2.6%', weight: 31, direction: 'down' },
    ],
    actions: [
      'Ring-fence ₹40,000 in the current account from 28 August',
      'Set the Muthoot interest payment to auto-debit to avoid a manual miss',
    ],
    confidence: 81,
  },
  {
    id: 'RSK-05',
    title: 'Rain-driven footfall dip over the next four days',
    category: 'Sales',
    severity: 'warning',
    probability: 84,
    impact: 46_800,
    window: '8 – 11 August 2026',
    daysOut: 1,
    detail:
      'The IMD orange alert projects 60–90mm across 9–11 August. Across 22 comparable rain events, walk-in revenue fell 34% on average. Home delivery historically recovers 40% of the gap.',
    drivers: [
      { label: 'IMD orange alert 9–11 Aug', weight: 86, direction: 'up' },
      { label: 'Rain–revenue correlation 0.71', weight: 71, direction: 'up' },
      { label: 'Delivery channel absorbs 40%', weight: 39, direction: 'down' },
    ],
    actions: [
      'Broadcast the home-delivery slot to 214 nearby customers',
      'Cut the fresh-produce indent 40% for Sunday and Monday',
      'Move tea, coffee and biscuits to the counter display',
    ],
    confidence: 84,
  },
  {
    id: 'RSK-06',
    title: 'Sri Vinayaga delivery reliability down to 84%',
    category: 'Supplier',
    severity: 'warning',
    probability: 46,
    impact: 22_400,
    window: 'Next 30 days',
    daysOut: 5,
    detail:
      'PO-2608-01 is two days late and on-time rate has fallen from 94% to 84% over six months. Sri Vinayaga supplies the entire FMCG block — snacks, personal care and household — which is 24% of revenue.',
    drivers: [
      { label: 'On-time rate down 10 points', weight: 68, direction: 'up' },
      { label: 'Sole supplier for 3 categories', weight: 62, direction: 'up' },
      { label: 'Current PO already 2 days late', weight: 44, direction: 'up' },
    ],
    actions: [
      'Qualify a second FMCG distributor before the Deepavali indent',
      'Shift 30% of the personal-care line to a backup source',
    ],
    confidence: 74,
  },
]

export const riskSummary = {
  overall: 'Elevated',
  score: 58,
  criticalCount: risks.filter((r) => r.severity === 'critical').length,
  seriousCount: risks.filter((r) => r.severity === 'serious').length,
  totalExposure: risks.reduce((a, r) => a + r.impact, 0),
  resolvedThisMonth: 3,
  avgLeadTimeDays: 31,
  trend: [
    { month: 'Mar 26', score: 42 },
    { month: 'Apr 26', score: 38 },
    { month: 'May 26', score: 44 },
    { month: 'Jun 26', score: 51 },
    { month: 'Jul 26', score: 49 },
    { month: 'Aug 26', score: 58 },
  ],
}

/* --------------------------------------------------------- recommendations */

export const recommendations: Recommendation[] = [
  {
    id: 'REC-01',
    title: 'Split the September supplier settlement into two tranches',
    summary:
      'Paying Annapoorna ₹1.0L on 18 September and ₹84K on 2 October keeps closing cash above the ₹2.40L floor without breaching the Net-21 terms, because the 2 October date still falls inside the credit window for the second half of the indent.',
    category: 'Cash Flow',
    impact: 84_500,
    effort: 'Low',
    confidence: 91,
    horizon: 'Act before 15 September',
    drivers: [
      { label: 'September closing cash below floor', weight: 88, direction: 'up' },
      { label: 'Supplier terms allow the split', weight: 72, direction: 'up' },
      { label: '96% on-time relationship, low friction', weight: 54, direction: 'up' },
    ],
    steps: [
      'Call Murugan at Annapoorna to confirm the two-tranche split',
      'Schedule ₹1,00,000 for 18 September from the current account',
      'Schedule the ₹84,500 balance for 2 October',
    ],
    status: 'new',
  },
  {
    id: 'REC-02',
    title: 'Run a structured collection drive on the four largest overdue accounts',
    summary:
      'Meenakshi Catering, Hotel Sri Balaji, Sakthi Provision and Vignesh Enterprises hold ₹1.50L, of which ₹1.18L is past 30 days. A staged reminder sequence recovered 74% of a comparable book in June.',
    category: 'Credit',
    impact: 1_18_000,
    effort: 'Medium',
    confidence: 86,
    horizon: 'Complete before 12 September',
    drivers: [
      { label: 'Receivables past 30 days', weight: 84, direction: 'up' },
      { label: 'June drive recovered 74%', weight: 66, direction: 'up' },
      { label: 'All four are long-standing accounts', weight: 42, direction: 'down' },
    ],
    steps: [
      'Send the day-30 WhatsApp reminder to all four accounts today',
      'Offer Meenakshi a three-instalment plan against a credit freeze',
      'Convert Hotel Sri Balaji to 50% advance from the next order',
    ],
    status: 'new',
  },
  {
    id: 'REC-03',
    title: 'Pre-book the Deepavali hamper line by 20 September',
    summary:
      'Last Deepavali the hamper line sold out four days early and left an estimated ₹1.8L on the table. Opening pre-bookings on 20 September converts festival demand into advance cash exactly when the September position is tightest.',
    category: 'Growth',
    impact: 1_84_000,
    effort: 'Medium',
    confidence: 79,
    horizon: 'Launch by 20 September',
    drivers: [
      { label: 'Sold out 4 days early last year', weight: 81, direction: 'up' },
      { label: 'Advance cash lands in the pinch window', weight: 74, direction: 'up' },
      { label: 'Repeat-customer base of 214 nearby', weight: 58, direction: 'up' },
    ],
    steps: [
      'Define three hamper tiers at ₹499, ₹999 and ₹1,999',
      'Broadcast pre-booking to the WhatsApp list on 20 September',
      'Take 50% advance at booking to front-load the cash',
    ],
    status: 'new',
  },
  {
    id: 'REC-04',
    title: 'Hold the sunflower oil shelf price for three weeks',
    summary:
      'Landed cost fell ₹9 a pouch on the duty rollback while your ₹165 shelf price is unchanged. Holding through the price-recovery window adds an estimated ₹3,780 of margin at current velocity with no volume risk.',
    category: 'Pricing',
    impact: 3_780,
    effort: 'Low',
    confidence: 88,
    horizon: 'Next 21 days',
    drivers: [
      { label: 'Landed cost down 6%', weight: 86, direction: 'up' },
      { label: 'No competitor price move observed', weight: 52, direction: 'up' },
      { label: 'Elastic category — watch volumes', weight: 38, direction: 'down' },
    ],
    steps: [
      'Keep the ₹165 shelf price through 28 August',
      'Review weekly if a nearby store cuts below ₹160',
    ],
    status: 'accepted',
  },
  {
    id: 'REC-05',
    title: 'Qualify a second FMCG distributor before the Deepavali indent',
    summary:
      'Sri Vinayaga\'s on-time rate has fallen from 94% to 84% and it is the sole source for three categories worth 24% of revenue. A backup source removes a single point of failure before the year\'s largest indent.',
    category: 'Inventory',
    impact: 22_400,
    effort: 'High',
    confidence: 74,
    horizon: 'Complete before 20 October',
    drivers: [
      { label: 'On-time rate down 10 points', weight: 74, direction: 'up' },
      { label: 'Sole supplier for 24% of revenue', weight: 68, direction: 'up' },
      { label: 'Switching cost and new-account terms', weight: 46, direction: 'down' },
    ],
    steps: [
      'Request quotes from two Tiruppur distributors',
      'Trial 30% of the personal-care line for one cycle',
      'Compare landed cost and fill rate before the festival indent',
    ],
    status: 'new',
  },
  {
    id: 'REC-06',
    title: 'Clear expiring curd stock with a counter bundle',
    summary:
      'Thirty-four cups of curd expire on 10 August. Bundling with the milk purchase at ₹24 clears the stock at a thin but positive margin instead of a ₹748 write-off.',
    category: 'Cost',
    impact: 748,
    effort: 'Low',
    confidence: 92,
    horizon: 'Today',
    drivers: [
      { label: 'Expiry in 3 days', weight: 92, direction: 'up' },
      { label: 'Milk attach rate 61%', weight: 64, direction: 'up' },
    ],
    steps: ['Set the counter bundle price at ₹24', 'Tell Suresh to offer it at every milk sale'],
    status: 'dismissed',
  },
]

/* ------------------------------------------------------------- simulator */

export const simulatorBaseline = {
  monthlyRevenue: 8_96_300,
  monthlyExpenses: 7_42_600,
  monthlyProfit: 1_53_700,
  cashBalance: 3_42_580,
  emiOutflow: 26_890,
  sixMonthClosing: 7_92_600,
  healthScore: 72,
  runwayMonths: 8.4,
}

/** Named scenarios the simulator offers as one-tap presets. */
export const scenarioPresets = [
  {
    id: 'SCN-01',
    name: 'Deepavali hamper launch',
    description: 'Pre-booked hamper line with 50% advance collected in September.',
    deltas: { salesChange: 14, expenseChange: 6, newLoan: 0, inventorySpend: 1_20_000, festivalBoost: 22 },
  },
  {
    id: 'SCN-02',
    name: 'Second delivery vehicle',
    description: '₹3L equipment loan over 24 months to double the delivery radius.',
    deltas: { salesChange: 18, expenseChange: 11, newLoan: 3_00_000, inventorySpend: 40_000, festivalBoost: 0 },
  },
  {
    id: 'SCN-03',
    name: 'Aggressive credit tightening',
    description: 'Cap credit at 15 days and shift two mess accounts to advance.',
    deltas: { salesChange: -6, expenseChange: -2, newLoan: 0, inventorySpend: 0, festivalBoost: 0 },
  },
  {
    id: 'SCN-04',
    name: 'Commodity price shock',
    description: 'Rice and pulses rise 12% with shelf prices held flat for a month.',
    deltas: { salesChange: 2, expenseChange: 9, newLoan: 0, inventorySpend: 60_000, festivalBoost: 0 },
  },
]
