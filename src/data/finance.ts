import type { Loan } from './types'

export const loans: Loan[] = [
  {
    id: 'LN-01',
    lender: 'Canara Bank',
    type: 'Business Term Loan',
    principal: 6_00_000,
    outstanding: 3_84_200,
    interestRate: 11.25,
    emi: 18_450,
    tenureMonths: 36,
    paidMonths: 14,
    startDate: '2025-06-03',
    nextDue: '2026-09-03',
    accountNo: '••••4471',
    collateral: 'Shop lease deed',
    status: 'active',
  },
  {
    id: 'LN-02',
    lender: 'Muthoot Finance',
    type: 'Gold Loan',
    principal: 1_20_000,
    outstanding: 1_20_000,
    interestRate: 8.4,
    emi: 8_440,
    tenureMonths: 12,
    paidMonths: 5,
    startDate: '2026-03-12',
    nextDue: '2026-09-12',
    accountNo: '••••8802',
    collateral: '46g gold ornaments',
    status: 'active',
  },
  {
    id: 'LN-03',
    lender: 'Bajaj Finserv',
    type: 'Equipment Finance',
    principal: 1_80_000,
    outstanding: 0,
    interestRate: 13.5,
    emi: 16_200,
    tenureMonths: 12,
    paidMonths: 12,
    startDate: '2024-04-08',
    nextDue: '—',
    accountNo: '••••2260',
    collateral: 'Display chiller & racks',
    status: 'closed',
  },
]

export const loanSummary = {
  totalOutstanding: 5_04_200,
  monthlyObligation: 26_890,
  emiToRevenueRatio: 2.6,
  safeThreshold: 8,
  interestPaidYtd: 41_680,
  principalPaidYtd: 1_36_400,
  nextDue: '2026-09-03',
  nextDueAmount: 18_450,
  creditScore: 748,
  creditScoreBand: 'Good',
  borrowingHeadroom: 4_20_000,
}

/** Forward repayment schedule with the projected cash cover at each date. */
export const repaymentSchedule = [
  { month: 'Sep 26', emi: 26_890, principal: 21_140, interest: 5_750, closingOutstanding: 4_83_060, cashCover: 1.4 },
  { month: 'Oct 26', emi: 26_890, principal: 21_340, interest: 5_550, closingOutstanding: 4_61_720, cashCover: 3.8 },
  { month: 'Nov 26', emi: 26_890, principal: 21_540, interest: 5_350, closingOutstanding: 4_40_180, cashCover: 4.6 },
  { month: 'Dec 26', emi: 26_890, principal: 21_750, interest: 5_140, closingOutstanding: 4_18_430, cashCover: 3.9 },
  { month: 'Jan 27', emi: 26_890, principal: 21_960, interest: 4_930, closingOutstanding: 3_96_470, cashCover: 3.2 },
  { month: 'Feb 27', emi: 26_890, principal: 22_170, interest: 4_720, closingOutstanding: 3_74_300, cashCover: 3.1 },
]

/** EMI calendar for the next 6 months, keyed for the calendar grid. */
export const emiCalendar = [
  { date: '2026-09-03', lender: 'Canara Bank', amount: 18_450, status: 'upcoming' as const },
  { date: '2026-09-12', lender: 'Muthoot Finance', amount: 8_440, status: 'upcoming' as const },
  { date: '2026-10-03', lender: 'Canara Bank', amount: 18_450, status: 'upcoming' as const },
  { date: '2026-10-12', lender: 'Muthoot Finance', amount: 8_440, status: 'upcoming' as const },
  { date: '2026-08-03', lender: 'Canara Bank', amount: 18_450, status: 'paid' as const },
  { date: '2026-07-12', lender: 'Muthoot Finance', amount: 8_440, status: 'paid' as const },
  { date: '2026-07-03', lender: 'Canara Bank', amount: 18_450, status: 'paid' as const },
]

/** Interest vs principal split already paid — a stacked view over the loan life. */
export const amortisation = [
  { month: 'Mar 26', principal: 20_140, interest: 6_750 },
  { month: 'Apr 26', principal: 20_340, interest: 6_550 },
  { month: 'May 26', principal: 20_540, interest: 6_350 },
  { month: 'Jun 26', principal: 20_740, interest: 6_150 },
  { month: 'Jul 26', principal: 20_940, interest: 5_950 },
  { month: 'Aug 26', principal: 21_140, interest: 5_750 },
]

