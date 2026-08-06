import { QRCodeSVG } from 'qrcode.react'
import { ExternalLink } from 'lucide-react'
import { cn } from '../../lib/utils'

export function QrCard({
  label,
  description,
  url,
  accent = '#6C3EF4',
  size = 132,
  className,
}: {
  label: string
  description?: string
  url: string
  accent?: string
  size?: number
  className?: string
}) {
  return (
    <div
      className={cn(
        'group flex flex-col items-center rounded-3xl border border-white/70 bg-white/80 p-5 text-center shadow-card backdrop-blur-xl transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift',
        className,
      )}
    >
      <div
        className="rounded-2xl p-3"
        style={{ background: `${accent}0F`, border: `1px solid ${accent}22` }}
      >
        <QRCodeSVG
          value={url}
          size={size}
          bgColor="transparent"
          fgColor="#0B0B14"
          level="M"
          marginSize={0}
          title={`QR code for ${label}`}
        />
      </div>
      <p className="mt-4 text-[14px] font-semibold tracking-[-0.01em] text-ink">{label}</p>
      {description ? (
        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted text-pretty">{description}</p>
      ) : null}
      <a
        href={url}
        target="_blank"
        rel="noreferrer noopener"
        className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand-600 hover:text-brand-700"
      >
        Open link
        <ExternalLink className="h-3 w-3" aria-hidden />
      </a>
    </div>
  )
}
