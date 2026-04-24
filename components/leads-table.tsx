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
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <Users className="w-10 h-10" style={{ color: 'oklch(88% 0.008 250)' }} />
        <p className="text-sm font-medium text-gray-500">Лиды не найдены</p>
        <p className="text-xs text-gray-400">Попробуйте изменить фильтры или дождитесь синхронизации</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="text-left px-4 py-3 font-medium text-gray-600">Лид</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600 hidden sm:table-cell">Первый контакт</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Посл. сообщение</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Статус</th>
            {isRop && <th className="text-left px-4 py-3 font-medium text-gray-600">Куплено</th>}
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {leads.map((lead) => {
            const status = computeStatus(lead)
            const lastMsg = lead.last_client_msg_at && lead.last_manager_msg_at
              ? (new Date(lead.last_client_msg_at) > new Date(lead.last_manager_msg_at)
                ? lead.last_client_msg_at
                : lead.last_manager_msg_at)
              : (lead.last_client_msg_at ?? lead.last_manager_msg_at)
            return (
              <tr key={lead.id} className="hover:bg-gray-50 transition-colors duration-100">
                <td className="px-4 py-3">
                  <span className="font-medium text-gray-900">{lead.vk_name}</span>
                  <SourceBadge source={lead.source ?? 'vk'} />
                </td>
                <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">
                  {formatShortDate(lead.first_seen_at)}
                </td>
                <td className="px-4 py-3 text-gray-500 hidden md:table-cell">
                  {formatShortDate(lastMsg)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={status} />
                </td>
                {isRop && (
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleBoughtToggle(lead)}
                      className={`px-3 py-1 text-xs rounded-lg font-medium transition-colors ${
                        lead.is_bought
                          ? 'bg-green-600 text-white hover:bg-green-700'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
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
                    className="text-blue-500 hover:text-blue-700"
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
