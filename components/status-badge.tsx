import { cn } from '@/lib/utils'
import { STATUS_LABELS } from '@/lib/utils'
import type { AutoStatus } from '@/types'

const STATUS_STYLES: Record<AutoStatus, { bg: string; text: string; dot: string }> = {
  new:      { bg: 'bg-slate-100',  text: 'text-slate-600',   dot: 'bg-slate-400'   },
  active:   { bg: 'bg-blue-50',    text: 'text-blue-700',    dot: 'bg-blue-500'    },
  ignore:   { bg: 'bg-red-50',     text: 'text-red-600',     dot: 'bg-red-500'     },
  no_reply: { bg: 'bg-amber-50',   text: 'text-amber-700',   dot: 'bg-amber-500'   },
  bought:   { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
}

export function StatusBadge({ status }: { status: AutoStatus }) {
  const s = STATUS_STYLES[status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium', s.bg, s.text)}>
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', s.dot)} />
      {STATUS_LABELS[status]}
    </span>
  )
}
