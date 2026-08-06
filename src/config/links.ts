/**
 * Outbound links surfaced on the landing page and in the QR Center.
 *
 * Replace the placeholder URLs with your own before a demo — the QR codes
 * are generated from these values at render time, so nothing else changes.
 */
export const links = {
  github: 'https://github.com/finpulse-ai/finpulse',
  docs: 'https://docs.finpulse.ai',
  video: 'https://youtu.be/finpulse-demo',
  contactEmail: 'team@finpulse.ai',
  contactPhone: '+91 98430 21764',
}

/** The live demo points at this deployment so a scanned code opens the real app. */
function liveDemoUrl() {
  if (typeof window === 'undefined') return 'https://finpulse.ai'
  return `${window.location.origin}/login`
}

export const qrTargets = [
  {
    id: 'demo',
    label: 'Live Demo',
    description: 'Opens the live app with the Ravi Grocery Store dataset loaded.',
    url: liveDemoUrl,
    accent: '#6C3EF4',
  },
  {
    id: 'github',
    label: 'GitHub Repository',
    description: 'Full source, component library and the seeded demo dataset.',
    url: () => links.github,
    accent: '#0B0B14',
  },
  {
    id: 'docs',
    label: 'Documentation',
    description: 'Architecture, model methodology and the design-system reference.',
    url: () => links.docs,
    accent: '#0D9488',
  },
  {
    id: 'video',
    label: 'Demo Video',
    description: 'A three-minute walkthrough of the forecast, risk engine and copilot.',
    url: () => links.video,
    accent: '#EB6834',
  },
]
