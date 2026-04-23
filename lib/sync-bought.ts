import { createServiceClient } from '@/lib/supabase/server'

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

function parseSheetDate(raw: string): Date | null {
  const cleaned = raw.replace(/"/g, '').trim()
  const match = cleaned.match(/^(\d{2})\.(\d{2})\.(\d{4})$/)
  if (!match) return null
  return new Date(`${match[3]}-${match[2]}-${match[1]}T00:00:00Z`)
}

function getCurrentWeekStart(): Date {
  const now = new Date()
  const day = now.getDay()
  const offset = [3, 4, 5, 6, 0, 1, 2][day]
  const thu = new Date(now)
  thu.setDate(now.getDate() - offset)
  thu.setHours(0, 0, 0, 0)
  return thu
}

export async function runSyncBought(): Promise<{ newlyMarked: number; skipped: boolean }> {
  const csvUrl = process.env.GOOGLE_SHEET_CSV_URL
  if (!csvUrl) return { newlyMarked: 0, skipped: true }

  const res = await fetch(csvUrl, { next: { revalidate: 0 } })
  if (!res.ok) throw new Error('Failed to fetch Google Sheet')

  const text = await res.text()

  const weekStart = getCurrentWeekStart()
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 7)

  const sheetNames = text
    .split('\n')
    .slice(2)
    .map((line) => {
      const cols = line.split(',')
      const name = (cols[0] ?? '').replace(/"/g, '').trim()
      const date = parseSheetDate(cols[3] ?? '')
      return { name, date }
    })
    .filter(({ name, date }) => name.length >= 2 && date !== null && date >= weekStart && date < weekEnd)
    .map(({ name }) => name)

  if (sheetNames.length === 0) return { newlyMarked: 0, skipped: false }

  const supabase = createServiceClient()

  const allLeads: { id: string; vk_name: string; is_bought: boolean }[] = []
  const PAGE = 1000
  for (let from = 0; ; from += PAGE) {
    const { data } = await supabase.from('leads').select('id, vk_name, is_bought').range(from, from + PAGE - 1)
    if (!data || data.length === 0) break
    allLeads.push(...(data as { id: string; vk_name: string; is_bought: boolean }[]))
    if (data.length < PAGE) break
  }

  const toMark = sheetNames
    .map((name) => allLeads.find((l) => !l.is_bought && matches(name, l.vk_name)))
    .filter((l): l is { id: string; vk_name: string; is_bought: boolean } => l !== undefined)
    .map((l) => l.id)

  if (toMark.length > 0) {
    await supabase.from('leads').update({ is_bought: true }).in('id', toMark)
  }

  return { newlyMarked: toMark.length, skipped: false }
}
