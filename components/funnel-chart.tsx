'use client'

interface FunnelChartProps {
  data: { name: string; value: number }[]
}

const STAGES = [
  { color: '#3b82f6', bg: '#eff6ff', glow: 'rgba(59,130,246,0.12)' },
  { color: '#8b5cf6', bg: '#f5f3ff', glow: 'rgba(139,92,246,0.12)' },
  { color: '#10b981', bg: '#ecfdf5', glow: 'rgba(16,185,129,0.12)' },
]

export function FunnelChart({ data }: FunnelChartProps) {
  if (data.every((d) => d.value === 0)) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-gray-400">
        Нет данных за текущую неделю
      </div>
    )
  }

  const max = Math.max(...data.map((d) => d.value), 1)

  return (
    <div className="space-y-0.5 py-1">
      {data.map((item, i) => {
        const pct = item.value / max
        const s = STAGES[i]
        const conv =
          i > 0 && data[i - 1].value > 0
            ? Math.round((item.value / data[i - 1].value) * 100)
            : null

        return (
          <div key={item.name}>
            {conv !== null && (
              <div className="flex items-center gap-2 py-2">
                <span className="w-[76px] shrink-0" />
                <div className="flex-1 flex items-center gap-2">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span
                    className="text-[11px] font-semibold tabular"
                    style={{
                      color: conv >= 50 ? '#059669' : conv >= 25 ? '#d97706' : '#dc2626',
                    }}
                  >
                    ↓ {conv}%
                  </span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <span className="w-[76px] shrink-0 text-right text-xs text-gray-400 font-medium">
                {item.name}
              </span>
              <div className="flex-1 h-12 rounded-lg relative overflow-hidden bg-gray-100/60">
                <div
                  className="absolute inset-y-0 left-0 rounded-lg flex items-center px-4"
                  style={{
                    width: `${Math.max(pct * 100, 7)}%`,
                    background: `linear-gradient(90deg, ${s.glow} 0%, ${s.bg} 100%)`,
                    borderLeft: `3px solid ${s.color}`,
                  }}
                >
                  <span
                    className="tabular font-bold text-xl"
                    style={{ color: s.color, lineHeight: 1 }}
                  >
                    {item.value}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
