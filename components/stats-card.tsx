import { cn } from '@/lib/utils'

const ACCENT = {
  blue:   { border: '#3b82f6' },
  green:  { border: '#10b981' },
  red:    { border: '#ef4444' },
  orange: { border: '#f59e0b' },
  slate:  { border: '#94a3b8' },
}

interface StatsCardProps {
  title: string
  value: string | number
  subtitle?: string
  accent?: keyof typeof ACCENT
  delta?: number
  invertDelta?: boolean
}

export function StatsCard({ title, value, subtitle, accent = 'blue', delta, invertDelta = false }: StatsCardProps) {
  const showDelta = delta !== undefined && delta !== 0
  const isPositive = (delta ?? 0) > 0
  const isGood = invertDelta ? !isPositive : isPositive
  const c = ACCENT[accent]

  return (
    <div
      className="bg-white rounded-xl p-4 flex flex-col gap-2 min-w-0 border-l-[3px] card-shadow"
      style={{ borderLeftColor: c.border }}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">{title}</p>
      <div className="flex items-baseline gap-2">
        <p className="tabular leading-none font-bold text-slate-900" style={{ fontSize: '2rem' }}>
          {value}
        </p>
        {showDelta && (
          <span className={cn('text-xs font-semibold tabular', isGood ? 'text-emerald-600' : 'text-red-500')}>
            {isPositive ? `+${delta}` : `${delta}`}
          </span>
        )}
      </div>
      {subtitle && (
        <p className="text-[11px] leading-tight text-slate-400">{subtitle}</p>
      )}
    </div>
  )
}
