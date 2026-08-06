import type { Customer } from './types'

export const customers: Customer[] = [
  {
    id: 'CUS-001', name: 'Meenakshi Catering', phone: '+91 98942 30118', segment: 'Catering',
    since: '2018-02-11', creditLimit: 80_000, outstanding: 62_400, overdueDays: 52,
    lifetimeValue: 18_46_200, avgTicket: 12_800, ordersThisMonth: 4, lastPayment: '2026-06-16',
    risk: 'high', area: 'Gandhipuram',
  },
  {
    id: 'CUS-002', name: 'Hotel Sri Balaji Mess', phone: '+91 94433 71209', segment: 'Hotel / Mess',
    since: '2017-07-04', creditLimit: 60_000, outstanding: 38_900, overdueDays: 38,
    lifetimeValue: 22_18_400, avgTicket: 9_400, ordersThisMonth: 7, lastPayment: '2026-06-30',
    risk: 'high', area: 'Cross Cut Road',
  },
  {
    id: 'CUS-003', name: 'Sakthi Provision Retail', phone: '+91 90256 44873', segment: 'Retail Shop',
    since: '2019-11-23', creditLimit: 50_000, outstanding: 28_600, overdueDays: 21,
    lifetimeValue: 9_84_600, avgTicket: 7_200, ordersThisMonth: 5, lastPayment: '2026-07-17',
    risk: 'medium', area: 'Ram Nagar',
  },
  {
    id: 'CUS-004', name: 'Vignesh Enterprises', phone: '+91 99529 18034', segment: 'Office',
    since: '2021-05-08', creditLimit: 40_000, outstanding: 19_800, overdueDays: 34,
    lifetimeValue: 4_62_800, avgTicket: 5_600, ordersThisMonth: 3, lastPayment: '2026-07-04',
    risk: 'medium', area: 'Peelamedu',
  },
  {
    id: 'CUS-005', name: 'Anand Bhavan Tiffin', phone: '+91 89409 62217', segment: 'Hotel / Mess',
    since: '2020-01-17', creditLimit: 45_000, outstanding: 14_200, overdueDays: 9,
    lifetimeValue: 11_36_900, avgTicket: 6_800, ordersThisMonth: 6, lastPayment: '2026-07-29',
    risk: 'low', area: 'Gandhipuram',
  },
  {
    id: 'CUS-006', name: 'Priya Ramesh', phone: '+91 97910 22645', segment: 'Household',
    since: '2016-09-30', creditLimit: 15_000, outstanding: 6_400, overdueDays: 12,
    lifetimeValue: 3_18_400, avgTicket: 1_850, ordersThisMonth: 4, lastPayment: '2026-07-26',
    risk: 'low', area: 'Cross Cut Road',
  },
  {
    id: 'CUS-007', name: 'Karthikeyan S', phone: '+91 90031 77518', segment: 'Household',
    since: '2019-03-14', creditLimit: 12_000, outstanding: 4_100, overdueDays: 5,
    lifetimeValue: 2_46_100, avgTicket: 1_420, ordersThisMonth: 5, lastPayment: '2026-08-02',
    risk: 'low', area: 'Ram Nagar',
  },
  {
    id: 'CUS-008', name: 'Green Leaf Restaurant', phone: '+91 93441 80926', segment: 'Hotel / Mess',
    since: '2022-08-19', creditLimit: 55_000, outstanding: 24_700, overdueDays: 16,
    lifetimeValue: 6_92_300, avgTicket: 8_100, ordersThisMonth: 5, lastPayment: '2026-07-22',
    risk: 'medium', area: 'Peelamedu',
  },
  {
    id: 'CUS-009', name: 'Lakshmi Stores', phone: '+91 94871 33062', segment: 'Retail Shop',
    since: '2020-10-02', creditLimit: 35_000, outstanding: 9_300, overdueDays: 4,
    lifetimeValue: 5_74_800, avgTicket: 4_900, ordersThisMonth: 6, lastPayment: '2026-08-03',
    risk: 'low', area: 'Saibaba Colony',
  },
  {
    id: 'CUS-010', name: 'Deepa Suresh', phone: '+91 88258 41930', segment: 'Household',
    since: '2021-12-11', creditLimit: 10_000, outstanding: 2_800, overdueDays: 0,
    lifetimeValue: 1_38_600, avgTicket: 1_180, ordersThisMonth: 3, lastPayment: '2026-08-05',
    risk: 'low', area: 'Gandhipuram',
  },
  {
    id: 'CUS-011', name: 'Muthu Textiles Canteen', phone: '+91 99940 27714', segment: 'Office',
    since: '2023-04-27', creditLimit: 30_000, outstanding: 11_600, overdueDays: 27,
    lifetimeValue: 2_84_200, avgTicket: 4_300, ordersThisMonth: 2, lastPayment: '2026-07-11',
    risk: 'medium', area: 'Tiruppur Road',
  },
  {
    id: 'CUS-012', name: 'Walk-in Counter', phone: '—', segment: 'Household',
    since: '2016-06-14', creditLimit: 0, outstanding: 0, overdueDays: 0,
    lifetimeValue: 68_42_900, avgTicket: 386, ordersThisMonth: 612, lastPayment: '2026-08-07',
    risk: 'low', area: 'Store',
  },
]

export const creditSummary = {
  totalOutstanding: customers.reduce((a, c) => a + c.outstanding, 0),
  overdue30Plus: customers.filter((c) => c.overdueDays >= 30).reduce((a, c) => a + c.outstanding, 0),
  activeAccounts: customers.filter((c) => c.creditLimit > 0).length,
  avgCollectionDays: 24,
  targetCollectionDays: 15,
  collectedThisMonth: 84_600,
  writtenOffYtd: 12_400,
}

/** Receivables ageing buckets — the standard credit-control view. */
export const ageingBuckets = [
  { bucket: '0–15 days', amount: 34_800, accounts: 6 },
  { bucket: '16–30 days', amount: 68_100, accounts: 4 },
  { bucket: '31–45 days', amount: 51_400, accounts: 3 },
  { bucket: '46–60 days', amount: 62_400, accounts: 1 },
  { bucket: '60+ days', amount: 5_100, accounts: 1 },
]

export const collectionHistory = [
  { month: 'Mar 26', billed: 3_84_200, collected: 3_62_800 },
  { month: 'Apr 26', billed: 4_02_600, collected: 3_74_100 },
  { month: 'May 26', billed: 4_28_900, collected: 4_11_300 },
  { month: 'Jun 26', billed: 3_96_400, collected: 3_58_900 },
  { month: 'Jul 26', billed: 4_18_700, collected: 3_72_400 },
  { month: 'Aug 26', billed: 1_24_800, collected: 84_600 },
]

/** Payment ledger for the credit detail drawer. */
export const paymentHistory: Record<string, { date: string; amount: number; mode: string }[]> = {
  'CUS-001': [
    { date: '2026-06-16', amount: 25_000, mode: 'Bank Transfer' },
    { date: '2026-05-14', amount: 40_000, mode: 'Bank Transfer' },
    { date: '2026-04-19', amount: 32_500, mode: 'UPI' },
  ],
  'CUS-002': [
    { date: '2026-06-30', amount: 20_000, mode: 'UPI' },
    { date: '2026-05-28', amount: 35_000, mode: 'Cash' },
    { date: '2026-04-30', amount: 28_400, mode: 'UPI' },
  ],
  'CUS-003': [
    { date: '2026-07-17', amount: 22_000, mode: 'UPI' },
    { date: '2026-06-20', amount: 18_500, mode: 'UPI' },
  ],
  'CUS-004': [
    { date: '2026-07-04', amount: 15_000, mode: 'Bank Transfer' },
    { date: '2026-06-02', amount: 12_800, mode: 'Bank Transfer' },
  ],
  'CUS-005': [
    { date: '2026-07-29', amount: 18_000, mode: 'UPI' },
    { date: '2026-07-02', amount: 21_400, mode: 'UPI' },
  ],
}
