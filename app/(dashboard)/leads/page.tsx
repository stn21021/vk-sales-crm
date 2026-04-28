import { createClient } from '@/lib/supabase/server'
import { LeadsTable } from '@/components/leads-table'
import { computeStatus } from '@/lib/utils'
import type { Lead, AutoStatus } from '@/types'

export const revalidate = 0

interface SearchParams {
  status?: string
  page?: string
  q?: string
}

const PAGE_SIZE = 50

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const supabase = await createClient()

  const page = Number(params.page ?? 1)
  const offset = (page - 1) * PAGE_SIZE

  const { data: { user } } = await supabase.auth.getUser()
  const { data: manager } = user
    ? await supabase.from('managers').select('role').eq('id', user.id).single()
    : { data: null }
  const isRop = manager?.role === 'rop'

  let query = supabase
    .from('leads')
    .select('*', { count: 'exact' })
    .order('first_seen_at', { ascending: false })

  if (params.q) query = query.ilike('vk_name', `%${params.q}%`)

  const allLeads: Lead[] = []
  let totalCount = 0
  const PAGE = 1000
  for (let from = 0; ; from += PAGE) {
    const { data, count } = await query.range(from, from + PAGE - 1)
    if (from === 0) totalCount = count ?? 0
    if (!data || data.length === 0) break
    allLeads.push(...(data as Lead[]))
    if (data.length < PAGE) break
  }

  // Filter by auto-status client-side (status is computed, not stored)
  let filtered = (allLeads ?? []) as Lead[]
  if (params.status) {
    filtered = filtered.filter((l) => computeStatus(l) === params.status as AutoStatus)
  }

  const total = params.status ? filtered.length : (totalCount ?? 0)
  const paginated = filtered.slice(offset, offset + PAGE_SIZE)
  const totalPages = Math.ceil(total / PAGE_SIZE)

  const statuses: { value: string; label: string }[] = [
    { value: '', label: 'Все статусы' },
    { value: 'new', label: 'Новый' },
    { value: 'active', label: 'Активный' },
    { value: 'ignore', label: 'Игнор' },
    { value: 'no_reply', label: 'Молчанка' },
    { value: 'bought', label: 'Куплено' },
  ]

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Лиды</h1>
          <p className="text-sm text-slate-400 mt-0.5">{total} диалогов</p>
        </div>
      </div>

      <form className="bg-white rounded-xl card-shadow p-3 flex flex-wrap gap-2">
        <input
          name="q"
          defaultValue={params.q}
          placeholder="Поиск по имени..."
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm w-48 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-colors"
        />
        <select
          name="status"
          defaultValue={params.status ?? ''}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-colors"
        >
          {statuses.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <button
          type="submit"
          className="btn-press px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
        >
          Применить
        </button>
        <a href="/leads" className="px-4 py-2 text-slate-500 text-sm rounded-lg hover:bg-slate-50 transition-colors">
          Сбросить
        </a>
      </form>

      <LeadsTable leads={paginated} isRop={isRop} />

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1.5">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <a
              key={p}
              href={`/leads?${new URLSearchParams({ ...params, page: String(p) })}`}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                p === page ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {p}
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
