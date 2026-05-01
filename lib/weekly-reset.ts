import { createServiceClient } from '@/lib/supabase/server'
import { computeStatus, getCurrentWeekStart } from '@/lib/utils'
import type { Lead, SourceStats } from '@/types'

function computeSourceStats(leads: Lead[]): SourceStats {
  const s: SourceStats = { total: leads.length, new: 0, active: 0, ignore: 0, no_reply: 0, bought: 0 }
  leads.forEach((l) => { s[computeStatus(l)]++ })
  return s
}

export async function runWeeklyReset(): Promise<{ ok: boolean; archived: number }> {
  const supabase = createServiceClient()

  const weekStart = getCurrentWeekStart()
  const prevWeekStart = new Date(weekStart)
  prevWeekStart.setDate(weekStart.getDate() - 7)
  const prevWeekEnd = new Date(weekStart)
  prevWeekEnd.setSeconds(prevWeekEnd.getSeconds() - 1)

  const prevWeekStartStr = prevWeekStart.toISOString().split('T')[0]

  // Only fetch leads from the week being archived
  const all: Lead[] = []
  const PAGE = 1000
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .eq('week_start', prevWeekStartStr)
      .range(from, from + PAGE - 1)
    if (error) throw new Error(error.message)
    if (!data || data.length === 0) break
    all.push(...(data as Lead[]))
    if (data.length < PAGE) break
  }

  const total = all.length
  const bought = all.filter((l) => l.is_bought).length
  const conversionPct = total > 0 ? Math.round((bought / total) * 10000) / 100 : 0

  const counted = { new: 0, active: 0, ignore: 0, no_reply: 0, bought: 0 }
  all.forEach((l) => { counted[computeStatus(l)]++ })

  const conversionEngagedPct = counted.active > 0 ? Math.round((bought / counted.active) * 10000) / 100 : 0

  const vkLeads = all.filter((l) => (l.source ?? 'vk') === 'vk')
  const tgLeads = all.filter((l) => l.source === 'telegram')
  const source_breakdown = {
    vk: computeSourceStats(vkLeads),
    telegram: computeSourceStats(tgLeads),
  }

  await supabase.from('weekly_reports').upsert(
    {
      week_start: prevWeekStartStr,
      week_end: prevWeekEnd.toISOString().split('T')[0],
      total_new_leads: total,
      conversion_pct: conversionPct,
      conversion_engaged_pct: conversionEngagedPct,
      status_breakdown: counted,
      source_breakdown,
      manager_breakdown: [],
    },
    { onConflict: 'week_start' }
  )

  // Delete only the archived week's leads — current week's leads stay intact
  const { error: deleteError } = await supabase
    .from('leads')
    .delete()
    .eq('week_start', prevWeekStartStr)
  if (deleteError) throw new Error(deleteError.message)

  return { ok: true, archived: total }
}
