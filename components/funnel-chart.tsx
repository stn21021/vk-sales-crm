'use client'

interface FunnelChartProps {
  data: { name: string; value: number }[]
}

const STAGES = [
  { color: '#3b82f6', bg: '#dbeafe', label: '#1d4ed8' },
  { color: '#8b5cf6', bg: '#ede9fe', label: '#5b21b6' },
  { color: '#10b981', bg: '#d1fae5', label: '#065f46' },
]

// Each stage is a centered bar, getting narrower — simulates funnel shape
const WIDTHS = ['100%', '78%', '56%']

export function FunnelChart({ data }: FunnelChartProps) {
  if (data.every((d) => d.value === 0)) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-gray-400">
        Нет данных за текущую неделю
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-0 py-2">
      {data.map((item, i) => {
        const s = STAGES[i]
        const conv =
          i > 0 && data[i - 1].value > 0
            ? Math.round((item.value / data[i - 1].value) * 100)
            : null
        const convColor = conv !== null
          ? conv >= 50 ? '#059669' : conv >= 25 ? '#d97706' : '#dc2626'
          : ''

        return (
          <div key={item.name} className="w-full flex flex-col items-center">
            {conv !== null && (
              <div className="flex items-center gap-2 py-1.5 w-full justify-center">
                <div className="h-px flex-1 max-w-[80px] bg-gray-200" />
                <span className="text-xs font-bold tabular" style={{ color: convColor }}>
                  ↓ {conv}%
                </span>
                <div className="h-px flex-1 max-w-[80px] bg-gray-200" />
              </div>
            )}
            <div style={{ width: WIDTHS[i] }}>
              <div
                className="rounded-xl px-5 py-3.5 flex items-center justify-between"
                style={{ background: s.bg, borderLeft: `4px solid ${s.color}` }}
              >
                <span className="text-sm font-semibold text-gray-500">{item.name}</span>
                <span
                  className="tabular font-extrabold"
                  style={{ fontSize: '1.75rem', color: s.label, lineHeight: 1 }}
                >
                  {item.value}
                </span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
