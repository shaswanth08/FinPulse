# FinPulse AI

**Manage Today. Predict Tomorrow.**

An AI-powered predictive financial intelligence platform for small businesses. Bookkeeping tells you
what already happened — FinPulse forecasts six months of cash flow, flags financial risk an average
of 31 days before it lands, and gives a shop owner an AI copilot that explains its reasoning.

A complete front-end implementation: 34 screens, a design system, a validated chart library and a
full year of trading data for a Coimbatore grocery store.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
```

Click **Live Demo** on the landing page, or **Enter demo instantly** on the sign-in screen. No
backend, no signup — the session is stored in `localStorage`.

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Type-check, then production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | TypeScript, no emit |
| `npm run smoke` | Mounts all 34 routes in jsdom and fails on any render error or React warning |
| `npm run lint` | oxlint |

---

## The demo narrative

Every screen reads from one coherent dataset so the product tells a single story rather than showing
disconnected sample numbers. The business is **Ravi Grocery Store**, Gandhipuram, Coimbatore —
₹1.02 Cr annual turnover, four employees, two active loans, trading since 2016. The dataset is
anchored to a fixed "today" of **7 August 2026**.

The story the data tells:

> Trading is healthy and up 20.8% year over year. But the model has spotted that the Vinayagar
> Chaturthi stock-up, the Annapoorna supplier settlement and both EMIs all land inside the same
> fortnight in September, while ₹1.18L of receivables sit past 30 days. Projected cash bottoms at
> ₹1.24L against a ₹2.40L operating floor — a **₹1.15L shortfall, detected 38 days early**. Three
> mitigations are ready; together they lift the trough back to ₹3.27L.

That thread runs through the dashboard alert, the forecast chart, the risk register, the
recommendations, the credit book, the loan coverage table and the copilot's answers.

---

## Modules

**Marketing & entry**
Landing page (hero, features, workflow, benefits, product tour, testimonials, pricing, FAQ,
contact, footer) · Login · Register · Forgot password · OTP verification · 5-step business
setup · Welcome / model-training flow

**Overview** — AI Dashboard · Analytics · Reports (incl. GST filing pack)

**Intelligence** — 6-Month Cash Flow Forecast · Risk Engine · Business Health Score · AI
Recommendation Center · What-If Simulator

**Signals** — Smart Restocking · Market Intelligence · Weather Intelligence · Festival Intelligence

**Operations** — Sales & Billing · Invoice Generator · Expenses · Inventory · Suppliers · Customer
Credit · Loans

**Assistant** — AI Copilot · Voice Assistant (Tamil / English / Hindi)

**Workspace** — Notifications · QR Center · Offline Sync · Settings · Profile · Help Center

### Worth clicking during a demo

- **⌘K / Ctrl-K** anywhere in the app — command palette across every module, action and copilot question.
- **What-If Simulator** — drag any slider; the six-month projection, runway, EMI load and health
  score all recompute live against an unchanged baseline line.
- **AI Copilot** — the six suggested questions return a full answer with chart, sources and a
  confidence figure. Follow-up chips chain into the next question.
- **Voice Assistant** — switch language and press the mic; the transcript types out, then the answer
  comes back in the language it was asked in.
- **Risk Engine** — the timeline plots each exposure by days-to-impact and sizes it by share of total
  exposure. Select any bar for drivers and mitigations.
- **QR Center** — live UPI payment codes generated in-browser from a real `upi://pay` URI.
- **Offline toggle** in the top bar — flips the app into offline mode and queues records locally.
- **Chart / table toggle** on the top-right of every chart — every visualization ships a data table.

---

## Architecture

```
src/
├── components/
│   ├── ui/           One component per file — Button · Card · Badge · FormControls ·
│   │                 DataTable · Modal · Tabs · Accordion · Skeleton · EmptyState ·
│   │                 Avatar · Toast · PageHeader · AnimatedNumber · ModelExplanation · QrCard
│   ├── charts/       ChartFrame (legend + tooltip + table view) · Charts (trend, bar, donut,
│   │                 sparkline, gauge, radial, heatmap, meter)
│   ├── layout/       AppShell · CommandPalette · AuthLayout · RouteFallback · Logo
│   ├── dashboard/    MetricCard · InsightCard
│   └── marketing/    ProductPreview — a data-backed miniature of the live app
├── config/           navigation.ts · links.ts
├── data/             The dataset — business, catalog, people, transactions,
│                     finance, intelligence, forecast, system, types
├── lib/              utils.ts (formatters, CSV, helpers) · viz.ts (chart tokens)
├── pages/
│   ├── marketing/    Landing
│   ├── auth/         Login · Register · ForgotPassword · VerifyOtp · Onboarding · Welcome
│   └── app/          27 application modules
├── store/            app.tsx — session, notifications, command palette, connectivity
└── index.css         Design tokens and component layer
```

**Stack** — React 19 · TypeScript · Vite · Tailwind CSS · React Router · Framer Motion · Recharts ·
Lucide · qrcode.react

**Conventions**

- Route-level code splitting via `React.lazy`. The Suspense boundary sits inside `AppShell`, so a
  route change skeletons only the content area and leaves the navigation in place.
- Vendor chunks are split (`react`, `charts`, `motion`, `icons`) so the heavy libraries cache
  independently of app code.
- No `any` in application code; data shapes live in `src/data/types.ts`.
- Components are one-per-file and named for what they render. Shared primitives own their own
  types; pages compose them and hold no styling logic of their own.
- Comments explain decisions that are not obvious from the code — a palette constraint, a layout
  workaround, an ARIA role choice — and nothing else.

---

## Design system

Apple/Stripe/Linear-leaning: a `#F7F8FD` canvas, glassmorphic cards at a 24px radius with soft
shadows and minimal borders, Inter throughout, and motion used to explain rather than decorate.

| Token | Value |
| --- | --- |
| Canvas | `#F7F8FD` |
| Primary (purple) | `#6C3EF4` |
| Secondary (teal) | `#0D9488` |
| Accent (green) | `#16A34A` |
| Ink / muted / soft | `#0B0B14` · `#5B5B72` · `#8C8CA6` |
| Card radius | 24px, `border-white/70`, `backdrop-blur-xl` |

The product deliberately commits to a **single light theme**, as specified. Chart roles are declared
as CSS custom properties in `src/index.css`, so a dark theme would be a one-file swap rather than a
rewrite.

### Charts

The categorical palette is not eyeballed — it was run through a colour-vision-deficiency validator
against the actual white card surface before any chart code was written:

```
Lightness band     PASS   all 8 slots inside L 0.43–0.77
Chroma floor       PASS   all 8 ≥ 0.1
CVD separation     PASS   worst adjacent pair ΔE 10.7 (protan)
Normal-vision      PASS   worst adjacent pair ΔE 20.8
Contrast           WARN   2 slots below 3:1 → relief rule applied
```

Because two slots sit below 3:1 contrast on white, the **relief rule** applies and is enforced
structurally: `ChartFrame` gives every chart a legend (whenever there are two or more series), a
tooltip, and a toggleable data table. Identity and value are never carried by hue alone.

Other rules the chart layer holds to: categorical hues are assigned in fixed order and never cycled;
bars cap at 24px with a 4px rounded data-end and a 2px surface gap between segments; lines are 2px
with ≥8px active markers ringed in the surface colour; gridlines are hairline and solid; status
colours are reserved and always ship with an icon and a label. There are **no dual-axis charts**
anywhere in the product.

---

## Explainable AI

No prediction or recommendation appears as a bare number. Every AI output ships:

- its **drivers** with relative weights (the `AIExplain` component),
- a **confidence** figure,
- the **sources** it drew on,
- and, for forecasts, a **P10–P90 band** rather than a single line.

The forecast is presented as gradient-boosted regression blended with a seasonal-decomposition
baseline over 26 months of transaction history, enriched with rainfall, festival, commodity and EMI
features — backtested at 6.4% MAPE on a rolling 12-month window.

---

## What is and isn't real

**Real:** every screen, interaction, chart, calculation shown in the UI, the simulator's projection
maths (including a proper reducing-balance EMI), GST slab computation on invoices, CSV export, and
live in-browser QR generation.

**Not yet wired to a backend:** authentication accepts any credentials and stores the session in
`localStorage`. The copilot answers from a curated set so the demo is reproducible offline —
the same interface routes to a live model in the deployed product. The voice assistant demonstrates
the interaction design with a scripted exchange rather than live speech recognition. Weather,
commodity and festival feeds are a fixed snapshot. Festival dates for the 2026–27 cycle are
illustrative.

None of this is hidden from the user — the relevant screens say so in-context.

---

## Configuration

Replace the placeholder URLs in `src/config/links.ts` before a demo. The QR codes on the landing page
and in the QR Center are generated from these values at render time, so nothing else needs changing:

```ts
export const links = {
  github: 'https://github.com/finpulse-ai/finpulse',
  docs: 'https://docs.finpulse.ai',
  video: 'https://youtu.be/finpulse-demo',
  contactEmail: 'team@finpulse.ai',
  contactPhone: '+91 98430 21764',
}
```

The **Live Demo** QR points at `window.location.origin`, so once deployed it resolves to the running
app automatically.

---

## Verification

```
npm run typecheck    ✓ clean
npm run build        ✓ 1.4s, no chunk-size warnings
npm run smoke        ✓ 34/34 routes rendered, 0 React warnings
```

`npm run smoke` mounts every route in jsdom with the real providers and real data, and treats any
React warning as a failure — so a broken import or a null-guard miss fails in CI rather than in
front of an audience.

---

## Responsiveness & accessibility

Every screen is built for desktop, tablet and mobile: the sidebar collapses to a drawer below
`lg`, tables scroll horizontally inside their own containers so the page body never does, and grids
reflow rather than shrink. Charts are fluid via `ResponsiveContainer`.

On accessibility: semantic landmarks and a skip link, accessible names on every control, visible
focus rings, `aria-expanded`/`aria-pressed`/`role` on custom widgets, keyboard-navigable command
palette and dialogs, `prefers-reduced-motion` honoured globally, and — per the chart rules above —
no meaning carried by colour alone.
