'use client'

interface FunnelChartProps {
  data: { name: string; value: number }[]
}

const STAGES = [
  { bg: 'oklch(95% 0.03 262)',   num: 'oklch(36% 0.17 262)',   label: 'oklch(44% 0.09 262)'   },
  { bg: 'oklch(94.5% 0.025 300)', num: 'oklch(36% 0.14 300)', label: 'oklch(44% 0.08 300)'   },
  { bg: 'oklch(95% 0.03 155)',   num: 'oklch(33% 0.12 155)',   label: 'oklch(42% 0.08 155)'   },
]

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
          ? conv >= 50 ? 'oklch(45% 0.14 155)' : conv >= 25 ? 'oklch(50% 0.13 65)' : 'oklch(50% 0.18 25)'
          : ''

        return (
          <div
            key={item.name}
            className="w-full flex flex-col items-center animate-fade-up"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            {conv !== null && (
              <div className="flex items-center gap-2 py-1.5 w-full justify-center">
                <div className="h-px flex-1 max-w-[80px]" style={{ background: 'oklch(88% 0.005 250)' }} />
                <span className="text-xs font-semibold tabular" style={{ color: convColor }}>
                  {conv}%
                </span>
                <div className="h-px flex-1 max-w-[80px]" style={{ background: 'oklch(88% 0.005 250)' }} />
              </div>
            )}
            <div style={{ width: WIDTHS[i] }}>
              <div
                className="rounded-xl px-5 py-3.5 flex items-center justify-between"
                style={{ background: s.bg }}
              >
                <span className="text-sm font-semibold" style={{ color: s.label }}>{item.name}</span>
                <span className="tabular font-bold" style={{ fontSize: '1.75rem', color: s.num, lineHeight: 1 }}>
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
