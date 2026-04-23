import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

// One-time fix: compute conversion_engaged_pct from existing status_breakdown data
export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  const secret = process.env.SYNC_SECRET
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createServiceClient()
  const { data: reports, error } = await supabase
    .from('weekly_reports')
    .select('week_start, total_new_leads, status_breakdown, conversion_engaged_pct')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  let fixed = 0
  for (const r of reports ?? []) {
    const sb = r.status_breakdown as { new: number; active: number; bought: number } | null
    if (!sb) continue
    const bought = sb.bought ?? 0
    const active = sb.active ?? 0
    if (active <= 0 || bought === 0) continue
    const pct = Math.round((bought / active) * 10000) / 100
    await supabase
      .from('weekly_reports')
      .update({ conversion_engaged_pct: pct })
      .eq('week_start', r.week_start)
    fixed++
  }

  return NextResponse.json({ fixed })
}
