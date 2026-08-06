import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Bot,
  CalendarHeart,
  CircleDollarSign,
  CloudRain,
  FileText,
  FlaskConical,
  Gauge,
  HelpCircle,
  Landmark,
  LayoutDashboard,
  LineChart,
  Mic,
  Package,
  QrCode,
  Receipt,
  RefreshCw,
  Settings,
  ShoppingCart,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
  UserCircle,
  Users,
  Wallet,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  badge?: 'unread' | number
  hint?: string
}

export type NavGroup = {
  title: string
  items: NavItem[]
}

export const navigation: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', to: '/app', icon: LayoutDashboard, hint: 'Today at a glance' },
      { label: 'Analytics', to: '/app/analytics', icon: BarChart3, hint: 'Deep performance analysis' },
      { label: 'Reports', to: '/app/reports', icon: FileText, hint: 'Download P&L, GST, ageing' },
    ],
  },
  {
    title: 'Intelligence',
    items: [
      { label: 'Cash Flow Forecast', to: '/app/forecast', icon: LineChart, hint: '6-month prediction' },
      { label: 'Risk Engine', to: '/app/risk', icon: AlertTriangle, badge: 1, hint: 'Early warnings' },
      { label: 'Health Score', to: '/app/health', icon: Gauge, hint: 'Business vitals' },
      { label: 'Recommendations', to: '/app/recommendations', icon: Sparkles, hint: 'What to do next' },
      { label: 'What-If Simulator', to: '/app/simulator', icon: FlaskConical, hint: 'Model a decision' },
    ],
  },
  {
    title: 'Signals',
    items: [
      { label: 'Smart Restocking', to: '/app/restocking', icon: RefreshCw, hint: 'Demand-driven POs' },
      { label: 'Market Intelligence', to: '/app/market', icon: TrendingUp, hint: 'Commodity prices' },
      { label: 'Weather Intelligence', to: '/app/weather', icon: CloudRain, hint: 'Footfall impact' },
      { label: 'Festival Intelligence', to: '/app/festival', icon: CalendarHeart, hint: 'Seasonal demand' },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Sales', to: '/app/sales', icon: ShoppingCart, hint: 'Billing & history' },
      { label: 'Invoices', to: '/app/invoices', icon: Receipt, hint: 'GST invoicing' },
      { label: 'Expenses', to: '/app/expenses', icon: Wallet, hint: 'Costs & bills' },
      { label: 'Inventory', to: '/app/inventory', icon: Package, hint: 'Stock & expiry' },
      { label: 'Suppliers', to: '/app/suppliers', icon: Truck, hint: 'Vendors & POs' },
      { label: 'Customer Credit', to: '/app/credit', icon: Users, hint: 'Receivables' },
      { label: 'Loans', to: '/app/loans', icon: Landmark, hint: 'EMI & repayment' },
    ],
  },
  {
    title: 'Assistant',
    items: [
      { label: 'AI Copilot', to: '/app/copilot', icon: Bot, hint: 'Ask anything' },
      { label: 'Voice Assistant', to: '/app/voice', icon: Mic, hint: 'Tamil · Hindi · English' },
    ],
  },
  {
    title: 'Workspace',
    items: [
      { label: 'Notifications', to: '/app/notifications', icon: Bell, badge: 'unread' },
      { label: 'QR Center', to: '/app/qr', icon: QrCode, hint: 'Payments & sharing' },
      { label: 'Offline Sync', to: '/app/sync', icon: Activity, hint: 'Queue & storage' },
      { label: 'Settings', to: '/app/settings', icon: Settings },
      { label: 'Profile', to: '/app/profile', icon: UserCircle },
      { label: 'Help Center', to: '/app/help', icon: HelpCircle },
    ],
  },
]

/** Flat list used by the command palette and the mobile quick-switcher. */
export const allNavItems = navigation.flatMap((g) =>
  g.items.map((i) => ({ ...i, group: g.title })),
)

export const quickActions = [
  { label: 'New sale', to: '/app/sales?action=new', icon: ShoppingCart, shortcut: 'S' },
  { label: 'New invoice', to: '/app/invoices?action=new', icon: Receipt, shortcut: 'I' },
  { label: 'Log expense', to: '/app/expenses?action=new', icon: CircleDollarSign, shortcut: 'E' },
  { label: 'Add stock', to: '/app/inventory?action=new', icon: Package, shortcut: 'P' },
  { label: 'Ask the copilot', to: '/app/copilot', icon: Bot, shortcut: 'A' },
  { label: 'Record payment', to: '/app/credit?action=collect', icon: Store, shortcut: 'C' },
]
