import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

const control =
  'w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink placeholder:text-ink-faint transition-colors duration-200 focus:border-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:bg-black/[0.03] disabled:text-ink-soft'

export function Label({
  htmlFor,
  children,
  hint,
  required,
}: {
  htmlFor?: string
  children: ReactNode
  hint?: string
  required?: boolean
}) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-3">
      <label htmlFor={htmlFor} className="text-[13px] font-semibold text-ink">
        {children}
        {required ? <span className="ml-0.5 text-status-critical">*</span> : null}
      </label>
      {hint ? <span className="text-[11.5px] text-ink-soft">{hint}</span> : null}
    </div>
  )
}

export function Input({
  label,
  hint,
  error,
  icon,
  suffix,
  className,
  required,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  hint?: string
  error?: string
  icon?: ReactNode
  suffix?: ReactNode
}) {
  const auto = useId()
  const id = rest.id ?? auto
  return (
    <div className={className}>
      {label ? (
        <Label htmlFor={id} hint={hint} required={required}>
          {label}
        </Label>
      ) : null}
      <div className="relative">
        {icon ? (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft">
            {icon}
          </span>
        ) : null}
        <input
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className={cn(
            control,
            'h-11',
            icon && 'pl-10',
            suffix && 'pr-12',
            error && 'border-status-critical/60 focus:border-status-critical focus:ring-status-critical/10',
          )}
          {...rest}
        />
        {suffix ? (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] font-medium text-ink-soft">
            {suffix}
          </span>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 text-[12px] font-medium text-status-critical">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function Textarea({
  label,
  hint,
  className,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: string }) {
  const auto = useId()
  const id = rest.id ?? auto
  return (
    <div className={className}>
      {label ? (
        <Label htmlFor={id} hint={hint}>
          {label}
        </Label>
      ) : null}
      <textarea id={id} rows={4} className={cn(control, 'resize-y py-2.5')} {...rest} />
    </div>
  )
}

export function Select({
  label,
  hint,
  options,
  className,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string
  hint?: string
  options: { value: string; label: string }[]
}) {
  const auto = useId()
  const id = rest.id ?? auto
  return (
    <div className={className}>
      {label ? (
        <Label htmlFor={id} hint={hint}>
          {label}
        </Label>
      ) : null}
      <div className="relative">
        <select id={id} className={cn(control, 'h-11 appearance-none pr-10')} {...rest}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
          aria-hidden
        />
      </div>
    </div>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  description?: string
}) {
  return (
    <div className="flex items-start justify-between gap-6 py-3.5">
      <div className="min-w-0">
        <p className="text-[13.5px] font-semibold text-ink">{label}</p>
        {description ? (
          <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-muted text-pretty">{description}</p>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300',
          checked ? 'bg-brand-600' : 'bg-[#D9D9E8]',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-300',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  )
}

/** SegmentedControl control — the app's standard for 2–5 mutually exclusive options. */
export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  size = 'md',
  className,
  ariaLabel,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string; icon?: ReactNode }[]
  size?: 'sm' | 'md'
  className?: string
  ariaLabel?: string
}) {
  // A radiogroup, not a tablist: these pick one option from a set rather than
  // switching between panels, and there is no tabpanel for a tab to control.
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center gap-1 rounded-xl border border-line bg-white p-1',
        className,
      )}
    >
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg font-semibold transition-colors duration-200',
              size === 'sm' ? 'h-7 px-2.5 text-[12px]' : 'h-8 px-3 text-[13px]',
              active ? 'bg-ink text-white' : 'text-ink-muted hover:bg-black/[0.04] hover:text-ink',
            )}
          >
            {o.icon}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: ReactNode
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-ink-muted">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'mt-px grid h-[18px] w-[18px] shrink-0 place-items-center rounded-md border transition-colors duration-200',
          checked ? 'border-brand-600 bg-brand-600 text-white' : 'border-[#CFCFE2] bg-white',
        )}
      >
        {checked ? <Check className="h-3 w-3" strokeWidth={3} aria-hidden /> : null}
      </button>
      <span className="leading-snug">{label}</span>
    </label>
  )
}
