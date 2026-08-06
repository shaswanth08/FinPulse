import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { CornerDownLeft, Search, Zap } from 'lucide-react'
import { allNavItems, quickActions } from '../../config/navigation'
import { copilotSuggestions } from '../../data/system'
import { useApp } from '../../store/useApp'
import { cn } from '../../lib/utils'

type Entry = {
  id: string
  label: string
  group: string
  to: string
  icon?: React.ComponentType<{ className?: string }>
  hint?: string
}

export function CommandPalette() {
  const { commandOpen, setCommandOpen } = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const entries = useMemo<Entry[]>(
    () => [
      ...quickActions.map((a) => ({
        id: `qa-${a.label}`,
        label: a.label,
        group: 'Quick actions',
        to: a.to,
        icon: a.icon,
        hint: `⌘${a.shortcut}`,
      })),
      ...allNavItems.map((n) => ({
        id: `nav-${n.to}`,
        label: n.label,
        group: n.group,
        to: n.to,
        icon: n.icon,
        hint: n.hint,
      })),
      ...copilotSuggestions.map((q) => ({
        id: `ask-${q}`,
        label: q,
        group: 'Ask the copilot',
        to: `/app/copilot?q=${encodeURIComponent(q)}`,
        icon: Zap,
      })),
    ],
    [],
  )

  const filtered = useMemo(() => {
    if (!query.trim()) return entries.slice(0, 12)
    const q = query.toLowerCase()
    return entries.filter((e) => e.label.toLowerCase().includes(q) || e.group.toLowerCase().includes(q)).slice(0, 14)
  }, [entries, query])

  useEffect(() => setActive(0), [query])

  useEffect(() => {
    if (!commandOpen) setQuery('')
  }, [commandOpen])

  const run = (entry: Entry) => {
    setCommandOpen(false)
    navigate(entry.to)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(filtered.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter' && filtered[active]) {
      e.preventDefault()
      run(filtered[active]!)
    } else if (e.key === 'Escape') {
      setCommandOpen(false)
    }
  }

  const groups = useMemo(() => {
    const map = new Map<string, Entry[]>()
    for (const e of filtered) {
      if (!map.has(e.group)) map.set(e.group, [])
      map.get(e.group)!.push(e)
    }
    return [...map.entries()]
  }, [filtered])

  let flatIndex = -1

  return createPortal(
    <AnimatePresence>
      {commandOpen ? (
        <div className="fixed inset-0 z-[150] flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            className="absolute inset-0 bg-[#0B0B14]/35 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCommandOpen(false)}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[68vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/97 shadow-lift backdrop-blur-2xl"
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className="h-4 w-4 shrink-0 text-ink-soft" aria-hidden />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search modules, run an action, or ask the copilot…"
                aria-label="Search commands"
                className="h-12 w-full bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-faint"
              />
              <kbd className="hidden shrink-0 rounded-md border border-line bg-canvas px-1.5 py-0.5 text-[10.5px] font-semibold text-ink-soft sm:block">
                ESC
              </kbd>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-2">
              {groups.length === 0 ? (
                <p className="px-3 py-8 text-center text-[13px] text-ink-soft">
                  No matches for “{query}”.
                </p>
              ) : (
                groups.map(([group, items]) => (
                  <div key={group} className="mb-1">
                    <p className="px-3 pb-1 pt-2 text-[10.5px] font-bold uppercase tracking-[0.08em] text-ink-faint">
                      {group}
                    </p>
                    {items.map((entry) => {
                      flatIndex += 1
                      const idx = flatIndex
                      const Icon = entry.icon
                      return (
                        <button
                          key={entry.id}
                          onMouseEnter={() => setActive(idx)}
                          onClick={() => run(entry)}
                          className={cn(
                            'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                            idx === active ? 'bg-brand-50' : 'hover:bg-black/[0.03]',
                          )}
                        >
                          {Icon ? (
                            <Icon
                              className={cn(
                                'h-4 w-4 shrink-0',
                                idx === active ? 'text-brand-600' : 'text-ink-soft',
                              )}
                            />
                          ) : null}
                          <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-ink">
                            {entry.label}
                          </span>
                          {entry.hint ? (
                            <span className="hidden shrink-0 text-[11.5px] text-ink-faint sm:block">
                              {entry.hint}
                            </span>
                          ) : null}
                          {idx === active ? (
                            <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-brand-500" aria-hidden />
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-line bg-canvas/70 px-4 py-2.5 text-[11px] text-ink-soft">
              <span className="inline-flex items-center gap-3">
                <span>↑↓ navigate</span>
                <span>↵ open</span>
              </span>
              <span>FinPulse AI</span>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
