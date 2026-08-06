import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * The dataset is anchored to a fixed date so every screen tells one consistent
 * story regardless of when the app is opened.
 */
const REFERENCE_DATE = '2026-08-07T18:40:00+05:30'

/* ----------------------------------------------------------------- money */

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

/** Indian-format currency, e.g. ₹1,24,500. */
export function inr(value: number) {
  return inrFormatter.format(value)
}

/** Compact currency for stat tiles and axis ticks: ₹4.2L, ₹1.3Cr. */
export function inrCompact(value: number) {
  const magnitude = Math.abs(value)
  const sign = value < 0 ? '-' : ''

  if (magnitude >= 1_00_00_000) return `${sign}₹${round(magnitude / 1_00_00_000)}Cr`
  if (magnitude >= 1_00_000) return `${sign}₹${round(magnitude / 1_00_000)}L`
  if (magnitude >= 1_000) return `${sign}₹${round(magnitude / 1_000)}K`
  return `${sign}₹${Math.round(magnitude)}`
}

/** One decimal below 100, whole numbers above — keeps compact labels short. */
function round(value: number) {
  return String(value >= 100 ? Math.round(value) : Math.round(value * 10) / 10)
}

/* ------------------------------------------------------------------ time */

export function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function longDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function timeAgo(iso: string, now = REFERENCE_DATE) {
  const minutes = Math.round((new Date(now).getTime() - new Date(iso).getTime()) / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.round(hours / 24)
  return days < 7 ? `${days}d ago` : shortDate(iso)
}

/* --------------------------------------------------------------- general */

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

/* ---------------------------------------------------------------- export */

export function download(filename: string, contents: string, mimeType = 'text/plain') {
  const url = URL.createObjectURL(new Blob([contents], { type: mimeType }))
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function toCsv(rows: Record<string, string | number>[]) {
  if (rows.length === 0) return ''

  const headers = Object.keys(rows[0])
  const escape = (value: string | number) => {
    const text = String(value)
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }

  return [
    headers.join(','),
    ...rows.map((row) => headers.map((header) => escape(row[header] ?? '')).join(',')),
  ].join('\n')
}
