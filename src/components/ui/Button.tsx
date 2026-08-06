import { Link } from 'react-router-dom'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger' | 'success'
type Size = 'sm' | 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-brand-600 text-white shadow-[0_6px_20px_-8px_rgba(108,62,244,0.8)] hover:bg-brand-700 active:bg-brand-800',
  secondary: 'bg-ink text-white hover:bg-[#22223a] active:bg-[#2c2c48]',
  outline: 'border border-line bg-white text-ink hover:border-brand-200 hover:bg-brand-50/60',
  ghost: 'text-ink-muted hover:bg-black/[0.04] hover:text-ink',
  danger: 'bg-status-critical text-white hover:brightness-95',
  success: 'bg-grow-500 text-white hover:bg-grow-600',
}

const SIZES: Record<Size, string> = {
  sm: 'h-8 gap-1.5 px-3 text-[13px] rounded-lg',
  md: 'h-10 gap-2 px-4 text-sm rounded-xl',
  lg: 'h-12 gap-2 px-6 text-[15px] rounded-2xl',
}

type BaseProps = {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  iconRight?: ReactNode
  loading?: boolean
  className?: string
  children?: ReactNode
}

const base =
  'inline-flex select-none items-center justify-center whitespace-nowrap font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]'

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading,
  className,
  children,
  ...rest
}: BaseProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(base, VARIANTS[variant], SIZES[size], className)}
      disabled={loading || rest.disabled}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : icon}
      {children}
      {iconRight}
    </button>
  )
}

export function ButtonLink({
  to,
  href,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  className,
  children,
  ...rest
}: BaseProps & {
  to?: string
  href?: string
  target?: string
  rel?: string
  onClick?: () => void
}) {
  const cls = cn(base, VARIANTS[variant], SIZES[size], className)
  if (to) {
    return (
      <Link to={to} className={cls} {...rest}>
        {icon}
        {children}
        {iconRight}
      </Link>
    )
  }
  return (
    <a href={href} className={cls} {...rest}>
      {icon}
      {children}
      {iconRight}
    </a>
  )
}

