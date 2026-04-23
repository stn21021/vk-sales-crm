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
        className="px-4 py-2 text-sm font-medium rounded-lg transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
        style={{
          background: 'rgba(0,212,224,0.1)',
          color: '#00d4e0',
          border: '1px solid rgba(0,212,224,0.28)',
        }}
      >
        {isPending ? 'Синхронизация...' : 'Синхронизировать VK'}
      </button>
      {result && (
        <span className={`text-xs ${result.startsWith('Ошибка') ? 'text-rose-400' : 'text-emerald-400'}`}>
          {result}
        </span>
      )}
    </div>
  )
}
