import { formatShortDate } from '@/lib/utils'
import { STATUS_LABELS } from '@/lib/utils'
import type { WeeklyReport, AutoStatus, SourceStats } from '@/types'

function sourceConv(s: SourceStats) {
  return s.total > 0 ? ((s.bought / s.total) * 100).toFixed(1) : '0'
}

function sourceConvActive(s: SourceStats) {
  return s.active > 0 ? ((s.bought / s.active) * 100).toFixed(1) : '0'
}

function SourceBlock({ label, badgeCls, stats }: { label: string; badgeCls: string; stats: SourceStats }) {
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
      <div className="flex items-center justify-between mb-2">
        <span className={`text-xs font-semibold px-2 py-0.5 rounded ${badgeCls}`}>{label}</span>
        <span className="text-xs text-slate-400">{stats.total} диал.</span>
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
            <p className="text-slate-400">{l}</p>
            <p className="font-bold text-slate-900">{v}</p>
          </div>
        ))}
        <div className="bg-white rounded px-1 py-1">
          <p className="text-slate-400">Конв.</p>
          <p className="font-bold text-emerald-600">{sourceConv(stats)}%</p>
        </div>
      </div>
      <p className="text-xs text-slate-400 text-right">от актив.: {sourceConvActive(stats)}%</p>
    </div>
  )
}

export function WeeklyReportCard({ report }: { report: WeeklyReport }) {
  const statuses: AutoStatus[] = ['new', 'active', 'ignore', 'no_reply', 'bought']
  const sb = report.source_breakdown
  const hasSourceData = sb?.vk != null && sb?.telegram != null

  return (
    <div className="bg-white rounded-xl card-shadow overflow-hidden">
      <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            {formatShortDate(report.week_start)} — {formatShortDate(report.week_end)}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">Еженедельный отчёт</p>
        </div>
        <div className="flex gap-1.5">
          <span className="text-xs font-medium px-2 py-0.5 rounded bg-sky-50 text-sky-700">VK</span>
          {hasSourceData && (
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">TG</span>
          )}
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="space-y-3">
          <div>
            <p className="text-xs text-slate-400">Всего диалогов</p>
            <p className="text-2xl font-bold text-slate-900 tabular">{report.total_new_leads}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-slate-400">Конв. от всех</p>
              <p className="text-xl font-bold text-emerald-600 tabular">{report.conversion_pct}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Конв. от диалогов</p>
              <p className="text-xl font-bold text-blue-600 tabular">{report.conversion_engaged_pct ?? 0}%</p>
            </div>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500 mb-2">По статусам</p>
          <div className="flex flex-wrap gap-2">
            {statuses.map((s) => (
              <div key={s} className="text-xs bg-slate-50 rounded-lg px-3 py-1.5">
                <span className="text-slate-400">{STATUS_LABELS[s]}: </span>
                <span className="font-semibold text-slate-900">{report.status_breakdown[s] ?? 0}</span>
              </div>
            ))}
          </div>
        </div>

        {hasSourceData ? (
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500">По источникам</p>
            <SourceBlock label="VK" badgeCls="bg-sky-50 text-sky-700" stats={sb!.vk} />
            <SourceBlock label="Telegram" badgeCls="bg-indigo-50 text-indigo-700" stats={sb!.telegram} />
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">Разбивка по источникам появится в следующем отчёте</p>
        )}
      </div>
    </div>
  )
}
