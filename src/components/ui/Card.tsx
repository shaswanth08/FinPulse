import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

type CardProps = {
  children: ReactNode
  className?: string
  /** Adds a lift-on-hover interaction. Use for cards that navigate. */
  interactive?: boolean
  as?: 'div' | 'section' | 'article'
}

export function Card({ children, className, interactive, as: Tag = 'div' }: CardProps) {
  return (
    <Tag
      className={cn(
        'relative rounded-3xl border border-white/70 bg-white/80 shadow-card backdrop-blur-xl',
        interactive &&
          'transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-lift',
        className,
      )}
    >
      {children}
    </Tag>
  )
}

export function CardHeader({
  title,
  subtitle,
  icon,
  action,
  className,
}: {
  title: ReactNode
  subtitle?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4 px-5 pb-4 pt-5 sm:px-6', className)}>
      <div className="flex min-w-0 items-start gap-3">
        {icon ? (
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
            {icon}
          </span>
        ) : null}
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-ink">{title}</h3>
          {subtitle ? (
            <p className="mt-0.5 text-[13px] leading-snug text-ink-muted text-pretty">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

export function CardBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('px-5 pb-5 sm:px-6 sm:pb-6', className)}>{children}</div>
}

