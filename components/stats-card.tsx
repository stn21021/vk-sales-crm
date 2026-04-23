import { cn } from '@/lib/utils'

const ACCENT = {
  blue:   { border: '#3b82f6', glow: '#3b82f620', text: '#60a5fa' },
  green:  { border: '#10b981', glow: '#10b98120', text: '#34d399' },
  red:    { border: '#ef4444', glow: '#ef444420', text: '#f87171' },
  orange: { border: '#f59e0b', glow: '#f59e0b20', text: '#fbbf24' },
  slate:  { border: '#64748b', glow: '#64748b20', text: '#94a3b8' },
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
      className="rounded-xl p-4 relative overflow-hidden"
      style={{
        background: '#0d1526',
        border: `1px solid ${c.border}25`,
        boxShadow: `0 0 28px ${c.glow}`,
      }}
    >
      <div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ background: `linear-gradient(90deg, transparent, ${c.border}99, transparent)` }}
      />
      <p
        className="text-[10px] font-semibold uppercase tracking-[0.12em] mb-2"
        style={{ color: c.text, opacity: 0.6 }}
      >
        {title}
      </p>
      <p className="text-[2rem] font-bold leading-none text-white tabular">
        {value}
      </p>
      {showDelta && (
        <p className={cn('text-xs font-semibold mt-2 tabular', isGood ? 'text-emerald-400' : 'text-rose-400')}>
          {isPositive ? `↑ +${delta}` : `↓ ${delta}`}
        </p>
      )}
      {!showDelta && subtitle && (
        <p className="text-[11px] mt-2 leading-tight" style={{ color: c.text, opacity: 0.45 }}>
          {subtitle}
        </p>
      )}
      {showDelta && subtitle && (
        <p className="text-[10px] mt-0.5 text-white/25">{subtitle}</p>
      )}
    </div>
  )
}
