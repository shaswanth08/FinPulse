import { cn, initials } from '../../lib/utils'

const TINTS = [
  'bg-brand-100 text-brand-700',
  'bg-teal-100 text-teal-700',
  'bg-grow-100 text-grow-700',
  'bg-[#FEEEE7] text-[#96401D]',
  'bg-[#E8EEFC] text-[#1D4A8F]',
]

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-10 w-10 text-[13px]',
  lg: 'h-14 w-14 text-[17px]',
}

export function Avatar({
  name,
  size = 'md',
  className,
}: {
  name: string
  size?: keyof typeof SIZES
  className?: string
}) {
  // Tint is derived from the name so a person keeps the same colour everywhere.
  const tint = TINTS[name.charCodeAt(0) % TINTS.length]

  return (
    <span
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center rounded-full font-semibold tracking-wide',
        SIZES[size],
        tint,
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}
