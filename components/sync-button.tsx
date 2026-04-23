'use client'

import { useState, useTransition } from 'react'
import { triggerSync } from '@/lib/actions'

export function SyncButton() {
  const [isPending, startTransition] = useTransition()
  const [result, setResult] = useState<string | null>(null)

  function handleSync() {
    setResult(null)
    startTransition(async () => {
      const res = await triggerSync()
      if (res.error) {
        setResult(`Ошибка: ${res.error}`)
      } else {
        const parts = [`+${res.added} новых, обновлено ${res.updated}`]
        if ((res.newlyBought ?? 0) > 0) parts.push(`🟢 ${res.newlyBought} оплат из таблицы`)
        setResult(parts.join(' · '))
      }
    })
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleSync}
        disabled={isPending}
        className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isPending ? 'Синхронизация...' : 'Синхронизировать VK'}
      </button>
      {result && (
        <span className={`text-xs ${result.startsWith('Ошибка') ? 'text-red-500' : 'text-emerald-600'}`}>
          {result}
        </span>
      )}
    </div>
  )
}
