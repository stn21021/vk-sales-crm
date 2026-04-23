import { cn } from '@/lib/utils'

const ACCENT = {
  blue:   { line: '#3b82f6', num: '#1d4ed8' },
  green:  { line: '#10b981', num: '#065f46' },
  red:    { line: '#ef4444', num: '#991b1b' },
  orange: { line: '#f59e0b', num: '#92400e' },
  slate:  { line: '#94a3b8', num: '#334155' },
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
      className="rounded-xl bg-white p-4 flex flex-col gap-1 relative overflow-hidden"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 8px 24px rgba(0,0,0,0.04)' }}
    >
      <div
        className="absolute bottom-0 left-0 right-0 h-[3px]"
        style={{ background: c.line }}
      />
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
        {title}
      </p>
      <p className="tabular leading-none font-extrabold" style={{ fontSize: '2.4rem', color: c.num }}>
        {value}
      </p>
      {showDelta && (
        <p className={cn('text-xs font-bold tabular', isGood ? 'text-emerald-600' : 'text-red-500')}>
          {isPositive ? `↑ +${delta}` : `↓ ${delta}`}
        </p>
      )}
      {subtitle && (
        <p className="text-[10px] text-gray-400 leading-tight mt-0.5">{subtitle}</p>
      )}
    </div>
  )
}
