'use client'

interface FunnelChartProps {
  data: { name: string; value: number }[]
}

const STAGES = [
  { color: '#00d4e0', glow: 'rgba(0,212,224,0.22)' },
  { color: '#818cf8', glow: 'rgba(129,140,248,0.22)' },
  { color: '#34d399', glow: 'rgba(52,211,153,0.22)' },
]

export function FunnelChart({ data }: FunnelChartProps) {
  if (data.every((d) => d.value === 0)) {
    return (
      <div className="flex items-center justify-center h-48 text-sm" style={{ color: 'rgba(255,255,255,0.25)' }}>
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
                  <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
                  <span
                    className="text-[11px] font-semibold tabular"
                    style={{
                      color: conv >= 50 ? '#34d399' : conv >= 25 ? '#fbbf24' : '#f87171',
                    }}
                  >
                    ↓ {conv}%
                  </span>
                  <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <span
                className="w-[76px] shrink-0 text-right text-xs"
                style={{ color: 'rgba(255,255,255,0.38)' }}
              >
                {item.name}
              </span>
              <div
                className="flex-1 h-12 rounded-lg relative overflow-hidden"
                style={{ background: 'rgba(255,255,255,0.03)' }}
              >
                <div
                  className="absolute inset-y-0 left-0 rounded-lg flex items-center px-4"
                  style={{
                    width: `${Math.max(pct * 100, 7)}%`,
                    background: `linear-gradient(90deg, ${s.glow} 0%, ${s.color}12 100%)`,
                    borderLeft: `3px solid ${s.color}`,
                    boxShadow: `inset 0 0 24px ${s.glow}`,
                  }}
                >
                  <span
                    className="tabular"
                    style={{
                      color: s.color,
                      fontSize: '1.25rem',
                      fontWeight: 700,
                      lineHeight: 1,
                      textShadow: `0 0 16px ${s.color}`,
                    }}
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
