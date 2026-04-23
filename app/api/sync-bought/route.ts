import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { getCurrentWeekStart } from '@/lib/utils'

function normalize(s: string): string {
  return s.replace(/\s+/g, ' ').trim().toLowerCase().replace(/ё/g, 'е')
}

function matches(sheetName: string, vkName: string): boolean {
  const sheet = normalize(sheetName)
  const vk = normalize(vkName)
  if (!sheet) return false
  if (vk === sheet) return true
  if (!sheet.includes(' ') && vk.startsWith(sheet + ' ')) return true
  const words = sheet.split(' ')
  return words.every((w) => vk.includes(w))
}

// Parses "DD.MM.YYYY" → Date (UTC midnight)
function parseSheetDate(raw: string): Date | null {
  const cleaned = raw.replace(/"/g, '').trim()
  const match = cleaned.match(/^(\d{2})\.(\d{2})\.(\d{4})$/)
  if (!match) return null
  return new Date(`${match[3]}-${match[2]}-${match[1]}T00:00:00Z`)
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const token = searchParams.get('token')
  const secret = process.env.SYNC_SECRET
  const debug = searchParams.get('debug') === '1'

  if (!secret || token !== secret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const csvUrl = process.env.GOOGLE_SHEET_CSV_URL
  if (!csvUrl) {
    return NextResponse.json({ error: 'GOOGLE_SHEET_CSV_URL not set' }, { status: 500 })
  }

  try {
    const res = await fetch(csvUrl, { next: { revalidate: 0 } })
    if (!res.ok) return NextResponse.json({ error: 'Failed to fetch sheet' }, { status: 502 })

    const text = await res.text()

    const weekStart = getCurrentWeekStart()
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 7)

    // Parse name + date from each row (skip 2 header rows)
    const sheetRows = text
      .split('\n')
      .slice(2)
      .map((line) => {
        const cols = line.split(',')
        const name = (cols[0] ?? '').replace(/"/g, '').trim()
        const dateRaw = cols[3] ?? ''
        const date = parseSheetDate(dateRaw)
        return { name, date }
      })
      .filter(({ name, date }) => {
        if (name.length < 2) return false
        if (!date) return false
        // Only sales within the current Thu–Thu week
        return date >= weekStart && date < weekEnd
      })

    const sheetNames = sheetRows.map((r) => r.name)

    if (sheetNames.length === 0) return NextResponse.json({ matched: 0, week_sales: 0 })

    const supabase = createServiceClient()
    const allLeads: { id: string; vk_name: string }[] = []
    const PAGE = 1000
    for (let from = 0; ; from += PAGE) {
      const { data } = await supabase.from('leads').select('id, vk_name').range(from, from + PAGE - 1)
      if (!data || data.length === 0) break
      allLeads.push(...data)
      if (data.length < PAGE) break
    }

    const toMark: string[] = []
    const debugMatched: string[] = []
    const debugUnmatched: string[] = []

    for (const name of sheetNames) {
      const found = allLeads.find((l) => matches(name, l.vk_name))
      if (found) {
        toMark.push(found.id)
        debugMatched.push(`✓ "${name}" → "${found.vk_name}"`)
      } else {
        debugUnmatched.push(`✗ "${name}"`)
      }
    }

    if (toMark.length > 0) {
      await supabase.from('leads').update({ is_bought: true }).in('id', toMark)
    }

    if (debug) {
      const allNames = allLeads.map((l) => l.vk_name).sort()
      return NextResponse.json({
        week_sales: sheetNames.length,
        matched: toMark.length,
        found: debugMatched,
        not_found: debugUnmatched,
        all_vk_names: allNames,
      })
    }

    return NextResponse.json({ week_sales: sheetNames.length, matched: toMark.length })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
