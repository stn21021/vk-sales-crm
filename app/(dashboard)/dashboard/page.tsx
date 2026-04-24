import { createClient } from '@/lib/supabase/server'
import { StatsCard } from '@/components/stats-card'
import { FunnelChart } from '@/components/funnel-chart'
import { StatusBadge } from '@/components/status-badge'
import { SyncButton } from '@/components/sync-button'
import { getCurrentWeekStart, computeStatus, formatShortDate } from '@/lib/utils'
import type { Lead } from '@/types'
import Link from 'next/link'

export const revalidate = 60

export default async function DashboardPage() {
  const supabase = await createClient()

  const weekStart = getCurrentWeekStart()
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 6)
  weekEnd.setHours(23, 59, 59, 999)

  const allLeadsRaw: Lead[] = []
  const PAGE = 1000
  for (let from = 0; ; from += PAGE) {
    const { data } = await supabase
      .from('leads')
      .select('*')
      .gte('week_start', weekStart.toISOString().split('T')[0])
      .range(from, from + PAGE - 1)
    if (!data || data.length === 0) break
    allLeadsRaw.push(...(data as Lead[]))
    if (data.length < PAGE) break
  }
  const leads = allLeadsRaw

  const all = leads as Lead[]
  const total = all.length

  let newCount = 0, activeCount = 0, ignoreCount = 0, noReplyCount = 0, boughtCount = 0
  all.forEach((l) => {
    const s = computeStatus(l)
    if (s === 'new') newCount++
    else if (s === 'active') activeCount++
    else if (s === 'ignore') ignoreCount++
    else if (s === 'no_reply') noReplyCount++
    else if (s === 'bought') boughtCount++
  })

  const conversionPct = total > 0 ? ((boughtCount / total) * 100).toFixed(1) : '0'
  const conversionEngagedPct = activeCount > 0 ? ((boughtCount / activeCount) * 100).toFixed(1) : '0'

  function sourceStats(leads: Lead[]) {
    let n = 0, a = 0, ig = 0, nr = 0, b = 0
    leads.forEach((l) => {
      const s = computeStatus(l)
      if (s === 'new') n++
      else if (s === 'active') a++
      else if (s === 'ignore') ig++
      else if (s === 'no_reply') nr++
      else if (s === 'bought') b++
    })
    const t = leads.length
    return {
      total: t, new: n, active: a, ignore: ig, no_reply: nr, bought: b,
      conv: t > 0 ? ((b / t) * 100).toFixed(1) : '0',
      convActive: a > 0 ? ((b / a) * 100).toFixed(1) : '0',
    }
  }

  const vkStats = sourceStats(all.filter(l => (l.source ?? 'vk') === 'vk'))
  const tgStats = sourceStats(all.filter(l => l.source === 'telegram'))

  const { data: lastReport } = await supabase
    .from('weekly_reports')
    .select('total_new_leads, status_breakdown')
    .order('week_start', { ascending: false })
    .limit(1)
    .single()

  const prev = lastReport?.status_breakdown as { new: number; active: number; ignore: number; no_reply: number; bought: number } | null
  const prevTotal = lastReport?.total_new_leads ?? 0

  const funnelData = [
    { name: 'Новых', value: newCount },
    { name: 'Активных', value: activeCount },
    { name: 'Куплено', value: boughtCount },
  ]

  const recentLeads = all
    .sort((a, b) => new Date(b.first_seen_at).getTime() - new Date(a.first_seen_at).getTime())
    .slice(0, 10)

  const weekLabel = `${formatShortDate(weekStart)} — ${formatShortDate(weekEnd)}`

  const cardStyle = {
    background: '#ffffff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 8px 24px rgba(0,0,0,0.05)',
    border: 'none',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Дашборд</h1>
          <p className="text-sm text-gray-400">Неделя: {weekLabel}</p>
        </div>
        <SyncButton />
      </div>

      <div className="stats-grid grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatsCard title="Всего" value={total} subtitle="диалогов" accent="slate" delta={prev ? total - prevTotal : undefined} />
        <StatsCard title="Новых" value={newCount} subtitle="без ответа менеджера" accent="blue" delta={prev ? newCount - prev.new : undefined} />
        <StatsCard title="Активных" value={activeCount} subtitle="двусторонний диалог" accent="blue" delta={prev ? activeCount - prev.active : undefined} />
        <StatsCard title="Игнор" value={ignoreCount} subtitle="клиент не отвечает" accent="orange" delta={prev ? ignoreCount - prev.ignore : undefined} invertDelta />
        <StatsCard title="Молчанка" value={noReplyCount} subtitle="менеджер не отвечает" accent="orange" delta={prev ? noReplyCount - prev.no_reply : undefined} invertDelta />
        <StatsCard title="Куплено" value={boughtCount} subtitle={`${conversionPct}% от всех · ${conversionEngagedPct}% от диалогов`} accent="green" delta={prev ? boughtCount - prev.bought : undefined} />
      </div>

      <div className="grid sm:grid-cols-2 gap-4 animate-fade-up" style={{ animationDelay: '240ms' }}>
        {[
          { label: 'VK', stats: vkStats, color: '#0ea5e9', bg: '#f0f9ff' },
          { label: 'Telegram', stats: tgStats, color: '#6366f1', bg: '#eef2ff' },
        ].map(({ label, stats, color, bg }) => (
          <div key={label} className="rounded-xl p-5" style={cardStyle}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-gray-700">{label}</p>
              <span
                className="text-xs font-medium px-2 py-0.5 rounded-full tabular"
                style={{ background: bg, color }}
              >
                {stats.total} диалогов
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center mb-3">
              {[
                { label: 'Новых', value: stats.new },
                { label: 'Активных', value: stats.active },
                { label: 'Игнор', value: stats.ignore },
                { label: 'Молчанка', value: stats.no_reply },
                { label: 'Куплено', value: stats.bought },
              ].map(({ label: l, value }) => (
                <div key={l} className="bg-gray-50 rounded-lg p-2">
                  <p className="text-xs text-gray-400">{l}</p>
                  <p className="text-lg font-bold text-gray-900 tabular">{value}</p>
                </div>
              ))}
              <div className="bg-emerald-50 rounded-lg p-2">
                <p className="text-xs text-gray-400">Конв.</p>
                <p className="text-lg font-bold text-emerald-600 tabular">{stats.conv}%</p>
              </div>
            </div>
            <p className="text-xs text-gray-400 text-right">от активных: {stats.convActive}%</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 animate-fade-up" style={{ animationDelay: '300ms' }}>
        <div className="rounded-xl p-5" style={cardStyle}>
          <p className="text-sm font-semibold text-gray-700 mb-4">Воронка продаж</p>
          <FunnelChart data={funnelData} />
        </div>

        <div className="rounded-xl p-5" style={cardStyle}>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold text-gray-700">Последние лиды</p>
            <Link href="/leads" className="text-xs text-blue-600 hover:text-blue-800 transition-colors">
              Все лиды →
            </Link>
          </div>
          {recentLeads.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">Нет лидов на этой неделе</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentLeads.map((lead) => (
                <div key={lead.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{lead.vk_name}</p>
                    <p className="text-xs text-gray-400">{formatShortDate(lead.first_seen_at)}</p>
                  </div>
                  <StatusBadge status={computeStatus(lead)} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
