import { cn } from '@/lib/utils'
import { STATUS_LABELS } from '@/lib/utils'
import type { AutoStatus } from '@/types'

const STATUS_STYLES: Record<AutoStatus, string> = {
  new:      'bg-slate-100 text-slate-600',
  active:   'bg-blue-50 text-blue-700',
  ignore:   'bg-red-50 text-red-600',
  no_reply: 'bg-amber-50 text-amber-700',
  bought:   'bg-emerald-50 text-emerald-700',
}

export function StatusBadge({ status }: { status: AutoStatus }) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', STATUS_STYLES[status])}>
      {STATUS_LABELS[status]}
    </span>
  )
}
