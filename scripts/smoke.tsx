/**
 * Render smoke test.
 *
 * Server-renders every route with the real providers and the real demo data,
 * so a broken import, a bad destructure or a null-guard miss fails here rather
 * than in front of an audience. It is not a substitute for visual review — it
 * proves each page mounts and produces markup.
 *
 * Run with `npm run smoke`.
 */
import { JSDOM } from 'jsdom'

/* A DOM must exist before any component module is imported: several of them
   touch window/localStorage at module scope or during render. */
const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost:5173/',
  pretendToBeVisual: true,
})

const g = globalThis as unknown as Record<string, unknown>
g.window = dom.window
g.document = dom.window.document
// Node 24 defines `navigator` as a getter-only global, so it needs redefining.
Object.defineProperty(globalThis, 'navigator', {
  value: dom.window.navigator,
  configurable: true,
  writable: true,
})
g.location = dom.window.location
g.HTMLElement = dom.window.HTMLElement
g.SVGElement = dom.window.SVGElement
g.Element = dom.window.Element
g.Node = dom.window.Node
g.getComputedStyle = dom.window.getComputedStyle
g.requestAnimationFrame = (cb: FrameRequestCallback) => dom.window.setTimeout(() => cb(Date.now()), 0)
g.cancelAnimationFrame = (id: number) => dom.window.clearTimeout(id)
/* jsdom implements neither observer API nor element scrolling; framer-motion's
   `useInView`/`whileInView` need the first and several panes call the second. */
class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
g.ResizeObserver = NoopObserver
g.IntersectionObserver = NoopObserver
dom.window.ResizeObserver = NoopObserver as never
dom.window.IntersectionObserver = NoopObserver as never
dom.window.Element.prototype.scrollTo = function scrollTo() {}
dom.window.Element.prototype.scrollIntoView = function scrollIntoView() {}
dom.window.scrollTo = (() => {}) as never
g.matchMedia = () => ({
  matches: false,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
})

g.IS_REACT_ACT_ENVIRONMENT = true

const React = (await import('react')).default
const { createRoot } = await import('react-dom/client')
const { act } = await import('react')
const { MemoryRouter } = await import('react-router-dom')
const { AppProvider } = await import('../src/store/app')
const { ToastProvider } = await import('../src/components/ui/Toast')

const ROUTES: { path: string; name: string; load: () => Promise<{ default: React.ComponentType }> }[] = [
  { path: '/', name: 'Landing', load: () => import('../src/pages/marketing/Landing') },
  { path: '/login', name: 'Login', load: () => import('../src/pages/auth/Login') },
  { path: '/register', name: 'Register', load: () => import('../src/pages/auth/Register') },
  { path: '/forgot-password', name: 'ForgotPassword', load: () => import('../src/pages/auth/ForgotPassword') },
  { path: '/verify', name: 'VerifyOtp', load: () => import('../src/pages/auth/VerifyOtp') },
  { path: '/onboarding', name: 'Onboarding', load: () => import('../src/pages/auth/Onboarding') },
  { path: '/welcome', name: 'Welcome', load: () => import('../src/pages/auth/Welcome') },
  { path: '/app', name: 'Dashboard', load: () => import('../src/pages/app/Dashboard') },
  { path: '/app/sales', name: 'Sales', load: () => import('../src/pages/app/Sales') },
  { path: '/app/invoices', name: 'Invoices', load: () => import('../src/pages/app/Invoices') },
  { path: '/app/expenses', name: 'Expenses', load: () => import('../src/pages/app/Expenses') },
  { path: '/app/inventory', name: 'Inventory', load: () => import('../src/pages/app/Inventory') },
  { path: '/app/suppliers', name: 'Suppliers', load: () => import('../src/pages/app/Suppliers') },
  { path: '/app/credit', name: 'Credit', load: () => import('../src/pages/app/Credit') },
  { path: '/app/loans', name: 'Loans', load: () => import('../src/pages/app/Loans') },
  { path: '/app/restocking', name: 'Restocking', load: () => import('../src/pages/app/Restocking') },
  { path: '/app/market', name: 'Market', load: () => import('../src/pages/app/Market') },
  { path: '/app/weather', name: 'Weather', load: () => import('../src/pages/app/Weather') },
  { path: '/app/festival', name: 'Festival', load: () => import('../src/pages/app/Festival') },
  { path: '/app/forecast', name: 'Forecast', load: () => import('../src/pages/app/Forecast') },
  { path: '/app/risk', name: 'Risk', load: () => import('../src/pages/app/Risk') },
  { path: '/app/health', name: 'Health', load: () => import('../src/pages/app/Health') },
  { path: '/app/recommendations', name: 'Recommendations', load: () => import('../src/pages/app/Recommendations') },
  { path: '/app/copilot', name: 'Copilot', load: () => import('../src/pages/app/Copilot') },
  { path: '/app/simulator', name: 'Simulator', load: () => import('../src/pages/app/Simulator') },
  { path: '/app/voice', name: 'Voice', load: () => import('../src/pages/app/Voice') },
  { path: '/app/reports', name: 'Reports', load: () => import('../src/pages/app/Reports') },
  { path: '/app/analytics', name: 'Analytics', load: () => import('../src/pages/app/Analytics') },
  { path: '/app/notifications', name: 'Notifications', load: () => import('../src/pages/app/Notifications') },
  { path: '/app/settings', name: 'Settings', load: () => import('../src/pages/app/Settings') },
  { path: '/app/profile', name: 'Profile', load: () => import('../src/pages/app/Profile') },
  { path: '/app/sync', name: 'Sync', load: () => import('../src/pages/app/Sync') },
  { path: '/app/qr', name: 'QrCenter', load: () => import('../src/pages/app/QrCenter') },
  { path: '/app/help', name: 'Help', load: () => import('../src/pages/app/Help') },
]

/* React logs key/prop warnings through console.error — treat them as failures
   so the run is meaningful rather than merely non-crashing. */
const warnings: string[] = []
const realError = console.error
console.error = (...args: unknown[]) => {
  warnings.push(args.map(String).join(' ').slice(0, 300))
}

let failed = 0
const MIN_MARKUP = 400

for (const route of ROUTES) {
  const container = dom.window.document.createElement('div')
  dom.window.document.body.appendChild(container)

  try {
    const { default: Page } = await route.load()
    const root = createRoot(container)

    // Client-render rather than server-render: it exercises effects, refs and
    // portals, which is where a broken page actually falls over.
    await act(async () => {
      root.render(
        React.createElement(
          AppProvider,
          null,
          React.createElement(
            ToastProvider,
            null,
            React.createElement(MemoryRouter, { initialEntries: [route.path] }, React.createElement(Page)),
          ),
        ),
      )
    })

    const html = container.innerHTML
    if (html.length < MIN_MARKUP) {
      console.log(`  FAIL  ${route.name.padEnd(18)} rendered only ${html.length} chars`)
      failed++
    } else {
      console.log(`  ok    ${route.name.padEnd(18)} ${String(html.length).padStart(7)} chars`)
    }

    await act(async () => {
      root.unmount()
    })
  } catch (err) {
    const message = (err as Error)?.message || String(err)
    console.log(`  FAIL  ${route.name.padEnd(18)} ${message}`)
    failed++
  } finally {
    container.remove()
  }
}

console.error = realError

console.log(`\n${ROUTES.length - failed}/${ROUTES.length} routes rendered.`)
if (warnings.length) {
  console.log(`\n${warnings.length} React warning(s):`)
  for (const w of [...new Set(warnings)].slice(0, 10)) console.log(`  - ${w}`)
}

if (failed || warnings.length) process.exit(1)
console.log('Smoke test passed.')
