import { cn } from '@/lib/utils'
import { STATUS_LABELS } from '@/lib/utils'
import type { AutoStatus } from '@/types'

const STATUS_STYLES: Record<AutoStatus, { bg: string; color: string }> = {
  new:      { bg: 'rgba(100,116,139,0.14)', color: '#94a3b8' },
  active:   { bg: 'rgba(59,130,246,0.14)',  color: '#60a5fa' },
  ignore:   { bg: 'rgba(239,68,68,0.14)',   color: '#f87171' },
  no_reply: { bg: 'rgba(245,158,11,0.14)',  color: '#fbbf24' },
  bought:   { bg: 'rgba(16,185,129,0.14)',  color: '#34d399' },
}

export function StatusBadge({ status }: { status: AutoStatus }) {
  const s = STATUS_STYLES[status]
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ background: s.bg, color: s.color }}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
