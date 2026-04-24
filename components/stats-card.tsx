import { cn } from '@/lib/utils'

const ACCENT = {
  blue:   { bg: 'oklch(97% 0.015 262)', dot: 'oklch(54% 0.19 262)', num: 'oklch(36% 0.16 262)' },
  green:  { bg: 'oklch(97% 0.015 155)', dot: 'oklch(52% 0.16 155)', num: 'oklch(32% 0.12 155)' },
  red:    { bg: 'oklch(97% 0.015 25)',  dot: 'oklch(55% 0.19 25)',  num: 'oklch(40% 0.14 25)'  },
  orange: { bg: 'oklch(97% 0.012 65)',  dot: 'oklch(56% 0.15 65)',  num: 'oklch(40% 0.12 65)'  },
  slate:  { bg: 'oklch(96.5% 0.005 250)', dot: 'oklch(52% 0.01 250)', num: 'oklch(30% 0.008 250)' },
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
      className="rounded-xl p-4 flex flex-col gap-2 min-w-0"
      style={{ background: c.bg }}
    >
      <div className="flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: c.dot }} />
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">{title}</p>
      </div>
      <div className="flex items-baseline gap-2">
        <p className="tabular leading-none font-bold" style={{ fontSize: '2rem', color: c.num }}>
          {value}
        </p>
        {showDelta && (
          <span className={cn('text-xs font-semibold tabular', isGood ? 'text-emerald-600' : 'text-red-500')}>
            {isPositive ? `+${delta}` : `${delta}`}
          </span>
        )}
      </div>
      {subtitle && (
        <p className="text-[10px] leading-tight min-w-0 w-full" style={{ color: 'oklch(52% 0.008 250)' }}>
          {subtitle}
        </p>
      )}
    </div>
  )
}
