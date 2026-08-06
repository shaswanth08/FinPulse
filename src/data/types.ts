export type Severity = 'good' | 'warning' | 'serious' | 'critical' | 'info'

export type Product = {
  id: string
  name: string
  tamil: string
  category: ProductCategory
  unit: string
  hsn: string
  gst: 0 | 5 | 12 | 18
  costPrice: number
  sellPrice: number
  stock: number
  reorderPoint: number
  monthlyVelocity: number
  supplierId: string
  expiry?: string
  shelfLifeDays?: number
}

export type ProductCategory =
  | 'Staples'
  | 'Pulses & Grains'
  | 'Edible Oils'
  | 'Dairy'
  | 'Snacks & Beverages'
  | 'Personal Care'
  | 'Household'
  | 'Spices'
  | 'Fresh Produce'

export type Supplier = {
  id: string
  name: string
  contact: string
  phone: string
  city: string
  gstin: string
  categories: ProductCategory[]
  paymentTerms: string
  outstanding: number
  creditLimit: number
  onTimeRate: number
  avgLeadDays: number
  rating: number
  since: string
  lastOrder: string
  ytdSpend: number
}

export type Customer = {
  id: string
  name: string
  phone: string
  segment: 'Household' | 'Retail Shop' | 'Hotel / Mess' | 'Office' | 'Catering'
  since: string
  creditLimit: number
  outstanding: number
  overdueDays: number
  lifetimeValue: number
  avgTicket: number
  ordersThisMonth: number
  lastPayment: string
  risk: 'low' | 'medium' | 'high'
  area: string
}

export type Invoice = {
  id: string
  customerId: string
  customerName: string
  date: string
  dueDate: string
  items: { productId: string; name: string; qty: number; rate: number; gst: number }[]
  status: 'paid' | 'partial' | 'unpaid' | 'overdue'
  paidAmount: number
  mode: 'Cash' | 'UPI' | 'Card' | 'Credit' | 'Bank Transfer'
  channel: 'Counter' | 'Phone Order' | 'Home Delivery' | 'WhatsApp'
}

export type Expense = {
  id: string
  date: string
  category: ExpenseCategory
  vendor: string
  amount: number
  mode: 'Cash' | 'UPI' | 'Bank Transfer' | 'Card'
  recurring: boolean
  note: string
  billAttached: boolean
}

export type ExpenseCategory =
  | 'Stock Purchase'
  | 'Rent'
  | 'Salaries'
  | 'Electricity'
  | 'Transport'
  | 'Packaging'
  | 'Loan EMI'
  | 'Marketing'
  | 'Maintenance'
  | 'Licenses & Fees'

export type Loan = {
  id: string
  lender: string
  type: 'Business Term Loan' | 'Gold Loan' | 'Working Capital' | 'Equipment Finance'
  principal: number
  outstanding: number
  interestRate: number
  emi: number
  tenureMonths: number
  paidMonths: number
  startDate: string
  nextDue: string
  accountNo: string
  collateral: string
  status: 'active' | 'closed'
}

export type RiskItem = {
  id: string
  title: string
  category: 'Cash Flow' | 'Loan' | 'Inventory' | 'Credit' | 'Sales' | 'Supplier'
  severity: Severity
  probability: number
  impact: number
  window: string
  daysOut: number
  detail: string
  drivers: { label: string; weight: number; direction: 'up' | 'down' }[]
  actions: string[]
  confidence: number
}

export type Recommendation = {
  id: string
  title: string
  summary: string
  category: 'Cash Flow' | 'Inventory' | 'Pricing' | 'Credit' | 'Growth' | 'Cost'
  impact: number
  effort: 'Low' | 'Medium' | 'High'
  confidence: number
  horizon: string
  drivers: { label: string; weight: number; direction: 'up' | 'down' }[]
  steps: string[]
  status: 'new' | 'accepted' | 'dismissed'
}

export type Notification = {
  id: string
  title: string
  body: string
  time: string
  channel: 'EMI' | 'Inventory' | 'Cash Flow' | 'Festival' | 'Weather' | 'AI' | 'Credit' | 'System'
  severity: Severity
  read: boolean
  href?: string
}
