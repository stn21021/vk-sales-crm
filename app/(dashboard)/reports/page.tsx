import { createClient } from '@/lib/supabase/server'
import { WeeklyReportCard } from '@/components/weekly-report-card'
import { getCurrentWeekStart, computeStatus, formatShortDate } from '@/lib/utils'
import { STATUS_LABELS } from '@/lib/utils'
import type { WeeklyReport, Lead, AutoStatus, SourceStats } from '@/types'

export const revalidate = 60

function computeSourceStats(leads: Lead[]): SourceStats {
  const s: SourceStats = { total: leads.length, new: 0, active: 0, ignore: 0, no_reply: 0, bought: 0 }
  leads.forEach((l) => { s[computeStatus(l)]++ })
  return s
}

function sourceConv(s: SourceStats) {
  return s.total > 0 ? ((s.bought / s.total) * 100).toFixed(1) : '0'
}

function sourceConvActive(s: SourceStats) {
  return s.active > 0 ? ((s.bought / s.active) * 100).toFixed(1) : '0'
}

function LiveSourceBlock({ label, badgeCls, stats }: { label: string; badgeCls: string; stats: SourceStats }) {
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

export default async function ReportsPage() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('weekly_reports')
    .select('*')
    .order('week_start', { ascending: false })
    .limit(20)
  const reports = (data ?? []) as WeeklyReport[]

  const weekStart = getCurrentWeekStart()
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 6)
  weekEnd.setHours(23, 59, 59, 999)

  const allLeads: Lead[] = []
  const PAGE = 1000
  for (let from = 0; ; from += PAGE) {
    const { data: chunk } = await supabase
      .from('leads')
      .select('*')
      .gte('week_start', weekStart.toISOString().split('T')[0])
      .range(from, from + PAGE - 1)
    if (!chunk || chunk.length === 0) break
    allLeads.push(...(chunk as Lead[]))
    if (chunk.length < PAGE) break
  }

  const vkStats = computeSourceStats(allLeads.filter(l => (l.source ?? 'vk') === 'vk'))
  const tgStats = computeSourceStats(allLeads.filter(l => l.source === 'telegram'))

  const total = allLeads.length
  const bought = allLeads.filter(l => l.is_bought).length
  const counted = { new: 0, active: 0, ignore: 0, no_reply: 0, bought: 0 }
  allLeads.forEach(l => { counted[computeStatus(l) as AutoStatus]++ })

  const convPct = total > 0 ? ((bought / total) * 100).toFixed(1) : '0'
  const convActivePct = counted.active > 0 ? ((bought / counted.active) * 100).toFixed(1) : '0'

  const weekLabel = `${formatShortDate(weekStart)} — ${formatShortDate(weekEnd)}`
  const statuses: AutoStatus[] = ['new', 'active', 'ignore', 'no_reply', 'bought']

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Отчёты</h1>
        <p className="text-sm text-slate-400 mt-0.5">Генерируются автоматически каждый четверг</p>
      </div>

      <div className="bg-white rounded-xl card-shadow overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900">{weekLabel}</p>
            <p className="text-xs text-slate-400 mt-0.5">Текущая неделя · обновляется в реальном времени</p>
          </div>
          <div className="flex gap-1.5">
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">Live</span>
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-sky-50 text-sky-700">VK</span>
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">TG</span>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-3">
            <div>
              <p className="text-xs text-slate-400">Всего диалогов</p>
              <p className="text-2xl font-bold text-slate-900 tabular">{total}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-slate-400">Конв. от всех</p>
                <p className="text-xl font-bold text-emerald-600 tabular">{convPct}%</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Конв. от диалогов</p>
                <p className="text-xl font-bold text-blue-600 tabular">{convActivePct}%</p>
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">По статусам</p>
            <div className="flex flex-wrap gap-2">
              {statuses.map((s) => (
                <div key={s} className="text-xs bg-slate-50 rounded-lg px-3 py-1.5">
                  <span className="text-slate-400">{STATUS_LABELS[s]}: </span>
                  <span className="font-semibold text-slate-900">{counted[s]}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500">По источникам</p>
            <LiveSourceBlock label="VK" badgeCls="bg-sky-50 text-sky-700" stats={vkStats} />
            <LiveSourceBlock label="Telegram" badgeCls="bg-indigo-50 text-indigo-700" stats={tgStats} />
          </div>
        </div>
      </div>

      {reports.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">Архив</p>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {reports.map((report) => (
              <WeeklyReportCard key={report.id} report={report} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
