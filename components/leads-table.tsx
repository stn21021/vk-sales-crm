'use client'

import { useTransition } from 'react'
import { ExternalLink, Users } from 'lucide-react'

function SourceBadge({ source }: { source: 'vk' | 'telegram' }) {
  if (source === 'telegram') {
    return <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-700 ml-1.5">TG</span>
  }
  return <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-sky-100 text-sky-700 ml-1.5">VK</span>
}
import { StatusBadge } from '@/components/status-badge'
import { markBought } from '@/lib/actions'
import { computeStatus, formatShortDate } from '@/lib/utils'
import type { Lead } from '@/types'

interface LeadsTableProps {
  leads: Lead[]
  isRop: boolean
}

export function LeadsTable({ leads, isRop }: LeadsTableProps) {
  const [, startTransition] = useTransition()

  function handleBoughtToggle(lead: Lead) {
    startTransition(async () => {
      await markBought(lead.id, !lead.is_bought)
    })
  }

  if (leads.length === 0) {
    return (
      <div className="bg-white rounded-xl card-shadow flex flex-col items-center justify-center py-16 gap-3">
        <Users className="w-10 h-10 text-slate-200" />
        <p className="text-sm font-medium text-slate-500">Лиды не найдены</p>
        <p className="text-xs text-slate-400">Попробуйте изменить фильтры или дождитесь синхронизации</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl card-shadow">
      <table className="w-full text-sm bg-white">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-100">
            <th className="text-left px-4 py-3 font-medium text-slate-500 text-xs uppercase tracking-wide">Лид</th>
            <th className="text-left px-4 py-3 font-medium text-slate-500 text-xs uppercase tracking-wide hidden sm:table-cell">Первый контакт</th>
            <th className="text-left px-4 py-3 font-medium text-slate-500 text-xs uppercase tracking-wide hidden md:table-cell">Посл. сообщение</th>
            <th className="text-left px-4 py-3 font-medium text-slate-500 text-xs uppercase tracking-wide">Статус</th>
            {isRop && <th className="text-left px-4 py-3 font-medium text-slate-500 text-xs uppercase tracking-wide">Куплено</th>}
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {leads.map((lead) => {
            const status = computeStatus(lead)
            const lastMsg = lead.last_client_msg_at && lead.last_manager_msg_at
              ? (new Date(lead.last_client_msg_at) > new Date(lead.last_manager_msg_at)
                ? lead.last_client_msg_at
                : lead.last_manager_msg_at)
              : (lead.last_client_msg_at ?? lead.last_manager_msg_at)
            return (
              <tr key={lead.id} className="hover:bg-slate-50 transition-colors duration-100">
                <td className="px-4 py-3">
                  <span className="font-medium text-slate-900">{lead.vk_name}</span>
                  <SourceBadge source={lead.source ?? 'vk'} />
                </td>
                <td className="px-4 py-3 text-slate-400 hidden sm:table-cell tabular">
                  {formatShortDate(lead.first_seen_at)}
                </td>
                <td className="px-4 py-3 text-slate-400 hidden md:table-cell tabular">
                  {formatShortDate(lastMsg)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={status} />
                </td>
                {isRop && (
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleBoughtToggle(lead)}
                      className={`btn-press px-3 py-1 text-xs rounded font-medium transition-colors ${
                        lead.is_bought
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {lead.is_bought ? 'Куплено ✓' : 'Отметить'}
                    </button>
                  </td>
                )}
                <td className="px-4 py-3">
                  <a
                    href={lead.source === 'telegram'
                      ? (lead.tg_username ? `https://t.me/${lead.tg_username}` : `tg://user?id=${lead.tg_chat_id}`)
                      : `https://${lead.vk_link}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 hover:text-blue-500 transition-colors"
                    title={lead.source === 'telegram' ? 'Открыть в Telegram' : 'Открыть в VK'}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
