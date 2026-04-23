import { formatShortDate } from '@/lib/utils'
import { STATUS_LABELS } from '@/lib/utils'
import type { WeeklyReport, AutoStatus, SourceStats } from '@/types'

function sourceConv(s: SourceStats) {
  return s.total > 0 ? ((s.bought / s.total) * 100).toFixed(1) : '0'
}

function sourceConvActive(s: SourceStats) {
  return s.active > 0 ? ((s.bought / s.active) * 100).toFixed(1) : '0'
}

function SourceBlock({ label, color, stats }: { label: string; color: 'sky' | 'blue'; stats: SourceStats }) {
  const bg = color === 'sky' ? 'bg-sky-50 border-sky-100' : 'bg-blue-50 border-blue-100'
  const badge = color === 'sky' ? 'bg-sky-100 text-sky-700' : 'bg-blue-100 text-blue-700'

  return (
    <div className={`rounded-lg border p-3 ${bg}`}>
      <div className="flex items-center justify-between mb-2">
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badge}`}>{label}</span>
        <span className="text-xs text-gray-500">{stats.total} диал.</span>
      </div>
      <div className="grid grid-cols-3 gap-1 text-center text-xs mb-2">
        {([
          ['Новых', stats.new],
          ['Акт.', stats.active],
          ['Игнор', stats.ignore],
          ['Молч.', stats.no_reply],
          ['Купл.', stats.bought],
        ] as [string, number][]).map(([l, v]) => (
          <div key={l} className="bg-white rounded px-1 py-1">
            <p className="text-gray-400">{l}</p>
            <p className="font-bold text-gray-900">{v}</p>
          </div>
        ))}
        <div className="bg-white rounded px-1 py-1">
          <p className="text-gray-400">Конв.</p>
          <p className="font-bold text-green-600">{sourceConv(stats)}%</p>
        </div>
      </div>
      <p className="text-xs text-gray-400 text-right">от актив.: {sourceConvActive(stats)}%</p>
    </div>
  )
}

export function WeeklyReportCard({ report }: { report: WeeklyReport }) {
  const statuses: AutoStatus[] = ['new', 'active', 'ignore', 'no_reply', 'bought']
  const sb = report.source_breakdown
  const hasSourceData = sb?.vk != null && sb?.telegram != null

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="bg-blue-600 px-5 py-3 flex items-center justify-between">
        <p className="text-white font-semibold text-sm">
          {formatShortDate(report.week_start)} — {formatShortDate(report.week_end)}
        </p>
        <div className="flex gap-1.5">
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-sky-100 text-sky-700">VK</span>
          {hasSourceData && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-900">TG</span>
          )}
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="space-y-3">
          <div>
            <p className="text-xs text-gray-500">Всего диалогов</p>
            <p className="text-2xl font-bold text-gray-900">{report.total_new_leads}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-gray-500">Конв. от всех</p>
              <p className="text-xl font-bold text-green-600">{report.conversion_pct}%</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Конв. от диалогов</p>
              <p className="text-xl font-bold text-blue-600">{report.conversion_engaged_pct ?? 0}%</p>
            </div>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-gray-500 mb-2">По статусам</p>
          <div className="flex flex-wrap gap-2">
            {statuses.map((s) => (
              <div key={s} className="text-xs bg-gray-50 rounded-lg px-3 py-1.5">
                <span className="text-gray-500">{STATUS_LABELS[s]}: </span>
                <span className="font-semibold text-gray-900">{report.status_breakdown[s] ?? 0}</span>
              </div>
            ))}
          </div>
        </div>

        {hasSourceData ? (
          <div className="space-y-2">
            <p className="text-xs font-medium text-gray-500">По источникам</p>
            <SourceBlock label="VK" color="sky" stats={sb!.vk} />
            <SourceBlock label="Telegram" color="blue" stats={sb!.telegram} />
          </div>
        ) : (
          <p className="text-xs text-gray-400 italic">Разбивка по источникам появится в следующем отчёте</p>
        )}
      </div>
    </div>
  )
}
