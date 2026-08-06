import type { Notification } from './types'

export const notifications: Notification[] = [
  {
    id: 'NTF-01',
    title: 'Cash shortfall predicted for late September',
    body: 'Projected closing cash of ₹1.24L on 21 September sits ₹1.15L below your operating floor. Three mitigations are ready to review.',
    time: '2026-08-07T06:04:00+05:30',
    channel: 'Cash Flow',
    severity: 'critical',
    read: false,
    href: '/app/risk',
  },
  {
    id: 'NTF-02',
    title: 'Curd stock expires in 3 days',
    body: '34 cups of Aavin Curd 200g expire on 10 August. A counter bundle at ₹24 avoids a ₹748 write-off.',
    time: '2026-08-07T06:04:00+05:30',
    channel: 'Inventory',
    severity: 'warning',
    read: false,
    href: '/app/inventory',
  },
  {
    id: 'NTF-03',
    title: 'IMD orange alert — heavy rain 9–11 August',
    body: 'Footfall is modelled to drop 38%. Push the home-delivery slot and trim the fresh-produce indent.',
    time: '2026-08-07T05:30:00+05:30',
    channel: 'Weather',
    severity: 'serious',
    read: false,
    href: '/app/weather',
  },
  {
    id: 'NTF-04',
    title: '6 SKUs below reorder point',
    body: 'Sunflower oil is at 6 days of cover. The consolidated Kovai Oils PO of ₹48,640 covers three of the six.',
    time: '2026-08-07T05:30:00+05:30',
    channel: 'Inventory',
    severity: 'serious',
    read: false,
    href: '/app/restocking',
  },
  {
    id: 'NTF-05',
    title: 'Varalakshmi Vratham in 14 days',
    body: 'Expected uplift of 34% (₹1.42L). Ghee needs a 146% stock increase; the plan is ready to approve.',
    time: '2026-08-06T18:12:00+05:30',
    channel: 'Festival',
    severity: 'info',
    read: false,
    href: '/app/festival',
  },
  {
    id: 'NTF-06',
    title: 'Meenakshi Catering is 52 days overdue',
    body: '₹62,400 outstanding against an ₹80,000 limit. The account has slipped from a 21-day cycle over two periods.',
    time: '2026-08-06T11:45:00+05:30',
    channel: 'Credit',
    severity: 'serious',
    read: true,
    href: '/app/credit',
  },
  {
    id: 'NTF-07',
    title: 'Canara Bank EMI due 3 September',
    body: '₹18,450 due in 27 days. Ring-fence ₹40,000 from 28 August to keep coverage above 3×.',
    time: '2026-08-05T09:00:00+05:30',
    channel: 'EMI',
    severity: 'info',
    read: true,
    href: '/app/loans',
  },
  {
    id: 'NTF-08',
    title: 'Sunflower oil landed cost fell 6%',
    body: 'Holding your ₹165 shelf price for three weeks adds an estimated ₹3,780 of margin.',
    time: '2026-08-05T07:20:00+05:30',
    channel: 'AI',
    severity: 'good',
    read: true,
    href: '/app/market',
  },
  {
    id: 'NTF-09',
    title: 'PO-2608-01 is 2 days late',
    body: 'Sri Vinayaga FMCG on-time rate has fallen to 84%. Nine line items are affected.',
    time: '2026-08-04T16:38:00+05:30',
    channel: 'Inventory',
    severity: 'warning',
    read: true,
    href: '/app/suppliers',
  },
  {
    id: 'NTF-10',
    title: 'Business Health Score improved to 72',
    body: 'Up 4 points on the month, driven by growth and inventory health. Credit discipline remains the weakest pillar at 58.',
    time: '2026-08-01T06:00:00+05:30',
    channel: 'AI',
    severity: 'good',
    read: true,
    href: '/app/health',
  },
]

/* ------------------------------------------------------------- activity */

export const activityFeed = [
  { id: 'ACT-01', actor: 'Suresh M', action: 'Recorded sale INV-2026-0841 for ₹1,284', time: '2026-08-07T18:32:00+05:30', kind: 'sale' as const },
  { id: 'ACT-02', actor: 'FinPulse AI', action: 'Flagged a cash shortfall risk for late September', time: '2026-08-07T06:04:00+05:30', kind: 'ai' as const },
  { id: 'ACT-03', actor: 'Karthik R', action: 'Received PO-2608-02 from Kovai Oils & Foods', time: '2026-08-07T09:14:00+05:30', kind: 'stock' as const },
  { id: 'ACT-04', actor: 'Lakshmi Ravi', action: 'Logged ₹11,400 expense — daily vegetable indent', time: '2026-08-07T07:48:00+05:30', kind: 'expense' as const },
  { id: 'ACT-05', actor: 'Ravi Kumar', action: 'Accepted the pricing recommendation on sunflower oil', time: '2026-08-06T20:02:00+05:30', kind: 'ai' as const },
  { id: 'ACT-06', actor: 'FinPulse AI', action: 'Regenerated the 6-month forecast — confidence 87%', time: '2026-08-06T06:00:00+05:30', kind: 'ai' as const },
  { id: 'ACT-07', actor: 'Suresh M', action: 'Collected ₹18,000 from Anand Bhavan Tiffin', time: '2026-08-05T12:26:00+05:30', kind: 'payment' as const },
]

/* -------------------------------------------------------------- copilot */

export type CopilotChart =
  | { kind: 'trend'; title: string; data: Record<string, string | number>[]; series: { key: string; label: string; slot: number }[]; labelKey: string }
  | { kind: 'bar'; title: string; data: Record<string, string | number>[]; series: { key: string; label: string; slot: number }[]; labelKey: string }
  | { kind: 'stats'; items: { label: string; value: string; sub?: string }[] }

export type CopilotAnswer = {
  id: string
  question: string
  short: string
  answer: string
  bullets?: string[]
  chart?: CopilotChart
  sources: string[]
  confidence: number
  followUps: string[]
}

export const copilotSuggestions = [
  'Will I have enough cash in September?',
  'Which customers should I chase for payment?',
  'What should I stock for Deepavali?',
  'Why did my profit drop last month?',
  'Can I afford a ₹3 lakh loan right now?',
  'Which products make me the most money?',
]

export const copilotAnswers: CopilotAnswer[] = [
  {
    id: 'CPA-01',
    question: 'Will I have enough cash in September?',
    short: 'No — you are ₹1.15L short in the third week.',
    answer:
      'September is the tightest month in the six-month horizon. Closing cash bottoms at ₹1,24,580 in the week of 21 September, which is ₹1,15,420 below your ₹2,40,000 operating floor. Three outflows land inside one fortnight: the Vinayagar Chaturthi stock-up at ₹2.4L, the Annapoorna settlement at ₹1.84L, and both EMIs at ₹26,890. At the same time ₹1.18L of receivables are already past 30 days, so the inflow side is weaker than a normal month.',
    bullets: [
      'Splitting the Annapoorna settlement into ₹1.0L on 18 Sep and ₹84.5K on 2 Oct recovers ₹84,500 of headroom',
      'Collecting the four largest overdue accounts before 12 Sep recovers a further ₹1,18,000',
      'Together these two moves lift the September trough to ₹3.27L — comfortably above the floor',
    ],
    chart: {
      kind: 'trend',
      title: 'Projected closing cash by week',
      labelKey: 'week',
      series: [{ key: 'closing', label: 'Closing cash', slot: 0 }],
      data: [
        { week: '10 Aug', closing: 3_78_580 },
        { week: '17 Aug', closing: 4_22_580 },
        { week: '24 Aug', closing: 4_70_580 },
        { week: '31 Aug', closing: 3_42_580 },
        { week: '07 Sep', closing: 2_74_580 },
        { week: '14 Sep', closing: 1_66_580 },
        { week: '21 Sep', closing: 1_24_580 },
        { week: '28 Sep', closing: 1_98_400 },
      ],
    },
    sources: ['Cash flow forecast v3.2', 'Supplier payment schedule', 'Receivables ageing', 'EMI calendar'],
    confidence: 84,
    followUps: ['Show me the collection plan', 'What if I delay the festival stock-up?', 'Can I afford a ₹3 lakh loan right now?'],
  },
  {
    id: 'CPA-02',
    question: 'Which customers should I chase for payment?',
    short: 'Four accounts hold ₹1.50L — start with Meenakshi Catering.',
    answer:
      'Your receivables are highly concentrated: four accounts carry 71% of the total ₹2.11L exposure. Meenakshi Catering is the clear priority at ₹62,400 and 52 days overdue — the account has slipped from a 21-day payment cycle to 52 days across two periods, which is the pattern that usually precedes a default. Hotel Sri Balaji Mess follows at ₹38,900 and 38 days.',
    bullets: [
      'Meenakshi Catering — ₹62,400 · 52 days · freeze new credit until it drops below ₹30K',
      'Hotel Sri Balaji Mess — ₹38,900 · 38 days · move to a 50% advance structure',
      'Sakthi Provision Retail — ₹28,600 · 21 days · a day-30 reminder is enough',
      'Vignesh Enterprises — ₹19,800 · 34 days · call before the next order ships',
    ],
    chart: {
      kind: 'bar',
      title: 'Outstanding by account',
      labelKey: 'name',
      series: [{ key: 'outstanding', label: 'Outstanding', slot: 2 }],
      data: [
        { name: 'Meenakshi Catering', outstanding: 62_400 },
        { name: 'Hotel Sri Balaji', outstanding: 38_900 },
        { name: 'Sakthi Provision', outstanding: 28_600 },
        { name: 'Green Leaf', outstanding: 24_700 },
        { name: 'Vignesh Ent.', outstanding: 19_800 },
      ],
    },
    sources: ['Customer credit ledger', 'Receivables ageing', 'Payment history 12 months'],
    confidence: 88,
    followUps: ['Draft a reminder message for Meenakshi', 'What is my average collection period?', 'Will I have enough cash in September?'],
  },
  {
    id: 'CPA-03',
    question: 'What should I stock for Deepavali?',
    short: 'Ghee, oil and sugar — a ₹2.4L indent returning ₹4.84L.',
    answer:
      'Deepavali on 8 November is your largest single event — last year it contributed 31% of November revenue. The model projects a 96% uplift, or about ₹4,84,000. Prep needs to start 14 days out because your two largest suppliers run 2–3 day lead times and both raise prices into the festival window.',
    bullets: [
      'Ghee 500ml — hold 180 tins against today\'s 26 (+592%); procurement price is already rising',
      'Sunflower oil 1L — hold 420 pouches against today\'s 88 (+377%); buy now while landed cost is 6% low',
      'Sugar 1kg — hold 520 packs against today\'s 156 (+233%); mill quotas tighten from October',
      'Bath soap 4-pack — hold 260 packs against today\'s 92 (+183%) for the gifting basket',
    ],
    chart: {
      kind: 'bar',
      title: 'Deepavali stock plan — current vs recommended',
      labelKey: 'product',
      series: [
        { key: 'current', label: 'Current stock', slot: 1 },
        { key: 'recommended', label: 'Recommended', slot: 0 },
      ],
      data: [
        { product: 'Ghee 500ml', current: 26, recommended: 180 },
        { product: 'Sunflower Oil', current: 88, recommended: 420 },
        { product: 'Sugar 1kg', current: 156, recommended: 520 },
        { product: 'Bath Soap', current: 92, recommended: 260 },
      ],
    },
    sources: ['Festival intelligence', 'Last-year Deepavali actuals', 'Commodity price forecast', 'Supplier lead times'],
    confidence: 94,
    followUps: ['How do I fund the Deepavali indent?', 'Tell me about the hamper pre-book idea', 'Which supplier should I use?'],
  },
  {
    id: 'CPA-04',
    question: 'Why did my profit drop last month?',
    short: 'It did not — July profit rose 10.4%. August is tracking softer.',
    answer:
      'July profit was ₹1,53,700, up 10.4% from June\'s ₹1,39,200, so last month was actually a recovery. What you are likely seeing is the month-to-date view: August is seven days in at ₹2,46,800 of revenue against ₹1,79,200 of expenses, giving an 8.9% net margin versus July\'s 17.1%. That gap is a timing artefact — rent, payroll and the EMI all cleared in the first three days of August, while revenue accrues evenly across the month.',
    bullets: [
      'July: ₹8,96,300 revenue · ₹7,42,600 expenses · ₹1,53,700 profit (17.1% margin)',
      'August MTD: ₹2,46,800 revenue · ₹1,79,200 expenses — ₹1,18,450 of that is fixed cost already paid',
      'Normalised for timing, August is tracking to a 16.4% margin',
    ],
    chart: {
      kind: 'trend',
      title: 'Monthly profit — last 6 months',
      labelKey: 'month',
      series: [{ key: 'profit', label: 'Net profit', slot: 5 }],
      data: [
        { month: 'Mar 26', profit: 1_37_100 },
        { month: 'Apr 26', profit: 1_48_700 },
        { month: 'May 26', profit: 1_53_600 },
        { month: 'Jun 26', profit: 1_39_200 },
        { month: 'Jul 26', profit: 1_53_700 },
        { month: 'Aug 26', profit: 67_600 },
      ],
    },
    sources: ['Monthly P&L', 'Expense ledger', 'Recurring expense schedule'],
    confidence: 91,
    followUps: ['Which expense category grew the most?', 'Show me my margin by category', 'What is my break-even revenue?'],
  },
  {
    id: 'CPA-05',
    question: 'Can I afford a ₹3 lakh loan right now?',
    short: 'Yes — but start it in October, not September.',
    answer:
      'A ₹3,00,000 equipment loan over 24 months at 13.5% adds ₹14,320 to your monthly obligation, taking total EMI to ₹41,210. Against ₹8.96L of monthly revenue that is a 4.6% EMI-to-revenue ratio — still well inside the 8% comfort threshold, and your 748 credit score supports the application. The constraint is timing, not affordability: starting in September pushes the third-week trough from ₹1.24L to ₹1.10L, deepening a shortfall you already have.',
    bullets: [
      'New EMI ₹14,320 · total obligation ₹41,210 · EMI-to-revenue 4.6% (threshold 8%)',
      'Borrowing headroom is ₹4,20,000, so ₹3L leaves room',
      'Starting October keeps every month above the ₹2.40L operating floor',
      'Modelled return: +18% delivery revenue against +11% operating cost — payback in 14 months',
    ],
    chart: {
      kind: 'stats',
      items: [
        { label: 'New monthly EMI', value: '₹14,320', sub: 'over 24 months' },
        { label: 'Total obligation', value: '₹41,210', sub: '4.6% of revenue' },
        { label: 'Credit score', value: '748', sub: 'Good — approval likely' },
        { label: 'Payback period', value: '14 months', sub: 'at modelled uplift' },
      ],
    },
    sources: ['Loan portfolio', 'Cash flow forecast v3.2', 'Credit bureau snapshot', 'What-if simulator'],
    confidence: 82,
    followUps: ['Run this in the simulator', 'What if I take ₹5 lakh instead?', 'Will I have enough cash in September?'],
  },
  {
    id: 'CPA-06',
    question: 'Which products make me the most money?',
    short: 'Onion, milk and rice by rupee margin — but the mix is unbalanced.',
    answer:
      'Measured by rupee margin contribution rather than revenue, fresh produce is your strongest performer: onion alone contributes ₹26,890 of margin on ₹1,03,040 of revenue at 26.1%. Milk carries the highest revenue at ₹1,51,200 but only 7.1% margin, so it works as a footfall driver rather than a profit centre. The imbalance worth acting on is that your top three revenue lines average 8.6% margin while snacks and household lines run above 22%.',
    bullets: [
      'Onion 1kg — ₹1,03,040 revenue · 26.1% margin · ₹26,890 contribution',
      'Aavin Milk 500ml — ₹1,51,200 revenue · 7.1% margin · ₹10,735 contribution',
      'Ponni Rice 25kg — ₹91,760 revenue · 11.5% margin · ₹10,552 contribution',
      'Biscuits Family Pack — ₹36,800 revenue · 22.5% margin · ₹8,280 contribution',
    ],
    chart: {
      kind: 'bar',
      title: 'Margin contribution by product',
      labelKey: 'name',
      series: [{ key: 'contribution', label: 'Margin contribution', slot: 5 }],
      data: [
        { name: 'Onion 1kg', contribution: 26_890 },
        { name: 'Aavin Milk', contribution: 10_735 },
        { name: 'Ponni Rice', contribution: 10_552 },
        { name: 'Biscuits', contribution: 8_280 },
        { name: 'Sunflower Oil', contribution: 9_633 },
      ],
    },
    sources: ['Product sales ledger', 'Cost price master', 'Category mix analysis'],
    confidence: 89,
    followUps: ['How do I improve my overall margin?', 'Which products should I stop stocking?', 'Show me the category breakdown'],
  },
]

/** Shown when a question falls outside the answer set. */
export const copilotFallback = {
  answer:
    'I could not ground that question in your data with enough confidence to answer it. Rather than estimate, here are the questions I can answer in full right now — each comes back with the figures, a chart and the sources behind it.',
  sources: ['FinPulse Copilot'],
}

/* --------------------------------------------------------------- reports */

export const reportTemplates = [
  { id: 'RPT-01', name: 'Daily Sales Summary', period: 'Daily', description: 'Bill count, revenue, payment mix and top movers for a single trading day.', pages: 2, lastRun: '2026-08-07' },
  { id: 'RPT-02', name: 'Weekly Performance Review', period: 'Weekly', description: 'Week-over-week revenue, margin, footfall and category movement with variance notes.', pages: 4, lastRun: '2026-08-03' },
  { id: 'RPT-03', name: 'Monthly P&L Statement', period: 'Monthly', description: 'Full profit and loss with category-level expense breakdown and margin bridge.', pages: 6, lastRun: '2026-08-01' },
  { id: 'RPT-04', name: 'GST Filing Pack (GSTR-1 & 3B)', period: 'Monthly', description: 'Outward-supply register, HSN summary and tax liability ready for the portal.', pages: 9, lastRun: '2026-08-01' },
  { id: 'RPT-05', name: 'Quarterly Business Review', period: 'Quarterly', description: 'Three-month trend, health-score movement, risk register and AI recommendations.', pages: 14, lastRun: '2026-07-01' },
  { id: 'RPT-06', name: 'Annual Financial Statement', period: 'Yearly', description: 'Full-year P&L, balance summary, loan schedule and year-over-year comparison.', pages: 22, lastRun: '2026-04-04' },
  { id: 'RPT-07', name: 'Receivables Ageing Report', period: 'Weekly', description: 'Customer-wise outstanding by ageing bucket with collection priority ranking.', pages: 3, lastRun: '2026-08-03' },
  { id: 'RPT-08', name: 'Inventory Valuation & Movement', period: 'Monthly', description: 'Closing stock value, turnover, dead stock and expiry exposure by category.', pages: 5, lastRun: '2026-08-01' },
]

export const gstSummary = {
  period: 'July 2026',
  taxableValue: 6_84_200,
  cgst: 24_180,
  sgst: 24_180,
  igst: 0,
  totalTax: 48_360,
  inputCredit: 39_840,
  netPayable: 8_520,
  dueDate: '2026-08-20',
  status: 'Ready to file',
  slabs: [
    { rate: '0%', taxable: 2_18_400, tax: 0 },
    { rate: '5%', taxable: 3_46_800, tax: 17_340 },
    { rate: '12%', taxable: 42_600, tax: 5_112 },
    { rate: '18%', taxable: 1_42_100, tax: 25_578 },
  ],
}

/* ---------------------------------------------------------- offline sync */

export const syncQueue = [
  { id: 'SYN-01', type: 'Sale', label: 'INV-2026-0843 · ₹642 · Cash', capturedAt: '2026-08-07T18:38:00+05:30', status: 'pending' as const, size: '1.2 KB' },
  { id: 'SYN-02', type: 'Sale', label: 'INV-2026-0844 · ₹1,180 · UPI', capturedAt: '2026-08-07T18:39:00+05:30', status: 'pending' as const, size: '1.4 KB' },
  { id: 'SYN-03', type: 'Expense', label: 'Delivery van fuel · ₹1,720', capturedAt: '2026-08-07T18:12:00+05:30', status: 'syncing' as const, size: '0.8 KB' },
  { id: 'SYN-04', type: 'Stock', label: 'PO-2608-02 received · 4 items', capturedAt: '2026-08-07T09:14:00+05:30', status: 'synced' as const, size: '2.6 KB' },
  { id: 'SYN-05', type: 'Payment', label: 'Anand Bhavan · ₹5,000 part payment', capturedAt: '2026-08-07T11:02:00+05:30', status: 'synced' as const, size: '0.9 KB' },
  { id: 'SYN-06', type: 'Customer', label: 'Deepa Suresh · credit limit updated', capturedAt: '2026-08-06T17:44:00+05:30', status: 'synced' as const, size: '0.6 KB' },
]

export const syncStatus = {
  online: true,
  lastSync: '2026-08-07T18:36:00+05:30',
  pendingCount: 2,
  localRecords: 18_204,
  cacheSize: '14.8 MB',
  offlineDaysSupported: 30,
  conflictsResolved: 0,
}

/* ------------------------------------------------------------ help centre */

export const helpArticles = [
  { id: 'H-01', category: 'Getting started', title: 'Setting up your business profile', body: 'Your business profile drives every model in FinPulse. GST number, opening balance, employee count and loan details are all used as forecast features — the more complete the profile, the tighter the prediction band.', minutes: 3 },
  { id: 'H-02', category: 'Getting started', title: 'Importing your existing sales data', body: 'FinPulse accepts CSV exports from Tally, Vyapar, Marg and most POS systems. The importer maps columns automatically and flags anything ambiguous before committing. Twelve months of history is enough to train the forecast.', minutes: 5 },
  { id: 'H-03', category: 'AI & predictions', title: 'How the 6-month cash flow forecast works', body: 'The forecast blends a gradient-boosted regression over your transaction history with a seasonal-decomposition baseline, then layers external features: IMD rainfall, the regional festival calendar, commodity indices and your committed EMI schedule. Backtested MAPE is 6.4% on a rolling 12-month window.', minutes: 6 },
  { id: 'H-04', category: 'AI & predictions', title: 'Reading the confidence band', body: 'Every prediction ships a P10–P90 band. A wide band means the model sees genuine uncertainty — usually a month with few comparable historical periods. Treat the band, not the centre line, as the planning range.', minutes: 4 },
  { id: 'H-05', category: 'AI & predictions', title: 'Why the AI explains every recommendation', body: 'No recommendation appears without its drivers and their weights. If you disagree with a driver, dismiss the recommendation — the model uses that signal to reweight future suggestions for your business.', minutes: 3 },
  { id: 'H-06', category: 'Billing & GST', title: 'Creating a GST-compliant invoice', body: 'Pick a customer, add line items and FinPulse applies the correct HSN code and GST slab per product. Invoices are numbered sequentially per financial year and export straight into the GSTR-1 pack.', minutes: 4 },
  { id: 'H-07', category: 'Billing & GST', title: 'Filing GSTR-1 and GSTR-3B', body: 'The GST Filing Pack produces the outward-supply register, HSN summary and tax liability in portal-ready format. Review the four slab totals, then upload the JSON to the GST portal.', minutes: 7 },
  { id: 'H-08', category: 'Credit & collections', title: 'Setting customer credit limits', body: 'Limits are per customer and enforced at billing. FinPulse suggests a limit from payment history, order frequency and segment — accounts that slip past 45 days are automatically flagged for review.', minutes: 3 },
  { id: 'H-09', category: 'Offline & sync', title: 'Working without internet', body: 'Billing, expense capture and stock updates all work offline. Records queue locally with full conflict detection and sync automatically when the connection returns. Thirty days of offline operation is supported.', minutes: 4 },
  { id: 'H-10', category: 'Voice & languages', title: 'Using the voice assistant in Tamil', body: 'Hold the mic and speak naturally — "இன்றைய விற்பனை என்ன?" works as well as the English equivalent. Tamil, Hindi and English are supported for both queries and spoken responses.', minutes: 3 },
]

export const faqs = [
  {
    question: 'How accurate is the six-month cash flow prediction?',
    answer:
      'Backtested mean absolute percentage error is 6.4% across a rolling 12-month window with eight folds. Accuracy is highest in the first 60 days (92% confidence) and tapers to 79% at month six, which is why every forecast ships a P10–P90 band rather than a single number.',
  },
  {
    question: 'Do I need to change how I already record sales?',
    answer:
      'No. FinPulse imports from Tally, Vyapar, Marg and most POS exports, and the billing screen is designed to be faster than what most shops use today. Twelve months of history is enough to train the forecast; you can start with less and accuracy improves as data accumulates.',
  },
  {
    question: 'What happens when my shop loses internet?',
    answer:
      'Everything keeps working. Billing, expense capture and stock updates queue locally with conflict detection, and sync automatically when the connection returns. Thirty days of continuous offline operation is supported.',
  },
  {
    question: 'Which languages does the voice assistant understand?',
    answer:
      'Tamil, Hindi and English, for both queries and spoken responses. The assistant handles code-switching mid-sentence, which is how most shop owners actually speak.',
  },
  {
    question: 'Is my financial data secure?',
    answer:
      'Data is encrypted in transit and at rest, hosted in the Mumbai region, and never used to train shared models. You can export or delete your full dataset at any time from Settings.',
  },
  {
    question: 'How is this different from bookkeeping software?',
    answer:
      'Bookkeeping tells you what already happened. FinPulse models what happens next — a six-month cash flow forecast, a risk engine that flags problems 30+ days out, and an AI copilot that explains its reasoning. Recording transactions is the input, not the product.',
  },
  {
    question: 'What does it cost?',
    answer:
      'The Starter tier is free for a single outlet with three months of history. Growth is ₹899 a month and adds the full forecast horizon, the risk engine and the copilot. Scale is ₹2,499 a month for multi-outlet businesses with API access.',
  },
]
