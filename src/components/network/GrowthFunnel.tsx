import type { HealthDistribution } from '@/types/admin'

interface Props {
  distribution: HealthDistribution
}

const stages = [
  { key: 'healthy' as const, label: 'Healthy', color: 'bg-emerald-500', text: 'text-emerald-700' },
  { key: 'good' as const, label: 'Good', color: 'bg-blue-500', text: 'text-blue-700' },
  { key: 'attention' as const, label: 'Attention', color: 'bg-amber-400', text: 'text-amber-700' },
  { key: 'atRisk' as const, label: 'At Risk', color: 'bg-orange-500', text: 'text-orange-700' },
  { key: 'critical' as const, label: 'Critical', color: 'bg-red-500', text: 'text-red-700' },
]

export default function GrowthFunnel({ distribution }: Props) {
  const total = Object.values(distribution).reduce((a, b) => a + b, 0) || 1

  return (
    <div className="space-y-2">
      {stages.map(({ key, label, color, text }) => {
        const count = distribution[key]
        const pct = Math.round((count / total) * 100)
        return (
          <div key={key} className="flex items-center gap-3">
            <span className={`text-xs font-medium w-16 text-right ${text}`}>{label}</span>
            <div className="flex-1 h-5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${color} rounded-full flex items-center justify-end pr-2 transition-all`}
                style={{ width: `${Math.max(pct, 4)}%` }}
              >
                {pct > 15 && (
                  <span className="text-white text-2xs font-bold">{count}</span>
                )}
              </div>
            </div>
            {pct <= 15 && (
              <span className="text-xs font-semibold text-slate-600 w-6 text-right">{count}</span>
            )}
          </div>
        )
      })}
    </div>
  )
}
