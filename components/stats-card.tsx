import { cn } from '@/lib/utils'

const ACCENT = {
  blue:   { border: '#3b82f6', bg: '#eff6ff', text: '#1d4ed8', num: '#1e40af' },
  green:  { border: '#10b981', bg: '#ecfdf5', text: '#059669', num: '#065f46' },
  red:    { border: '#ef4444', bg: '#fef2f2', text: '#dc2626', num: '#991b1b' },
  orange: { border: '#f59e0b', bg: '#fffbeb', text: '#d97706', num: '#92400e' },
  slate:  { border: '#94a3b8', bg: '#f8fafc', text: '#475569', num: '#1e293b' },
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
        background: c.bg,
        border: `1px solid ${c.border}30`,
        boxShadow: `0 1px 3px rgba(0,0,0,0.04)`,
      }}
    >
      <div
        className="absolute top-0 left-0 right-0 h-[3px] rounded-t-xl"
        style={{ background: c.border }}
      />
      <p
        className="text-[10px] font-semibold uppercase tracking-[0.12em] mb-2"
        style={{ color: c.text }}
      >
        {title}
      </p>
      <p className="text-[2rem] font-bold leading-none tabular" style={{ color: c.num }}>
        {value}
      </p>
      {showDelta && (
        <p className={cn('text-xs font-semibold mt-2 tabular', isGood ? 'text-emerald-600' : 'text-red-500')}>
          {isPositive ? `↑ +${delta}` : `↓ ${delta}`}
        </p>
      )}
      {!showDelta && subtitle && (
        <p className="text-[11px] mt-2 leading-tight" style={{ color: c.text, opacity: 0.7 }}>
          {subtitle}
        </p>
      )}
      {showDelta && subtitle && (
        <p className="text-[10px] mt-0.5 text-gray-400">{subtitle}</p>
      )}
    </div>
  )
}
