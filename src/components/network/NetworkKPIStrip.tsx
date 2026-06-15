import { Building2, TrendingUp, CreditCard, Car, TriangleAlert, MessageSquare } from 'lucide-react'
import type { NetworkStats } from '@/types/admin'

interface Props {
  stats: NetworkStats
}

function fmt(n: number) {
  if (n >= 10_000_000) return `₹${(n / 10_000_000).toFixed(1)}Cr`
  if (n >= 100_000) return `₹${(n / 100_000).toFixed(1)}L`
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`
  return `₹${n.toLocaleString('en-IN')}`
}

function fmtCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return n.toString()
}

interface KPICardProps {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  sub?: string
  color?: string
}

function KPICard({ icon: Icon, label, value, sub, color = 'text-slate-900' }: KPICardProps) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</p>
          <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
        </div>
        <div className="p-2 bg-slate-100 rounded-lg">
          <Icon className="w-5 h-5 text-slate-600" />
        </div>
      </div>
    </div>
  )
}

export default function NetworkKPIStrip({ stats }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
      <KPICard
        icon={Building2}
        label="Total Tenants"
        value={stats.totalTenants.toString()}
        sub={`${stats.activeTenants} active`}
      />
      <KPICard
        icon={TrendingUp}
        label="Monthly MRR"
        value={fmt(stats.totalMRR)}
        sub={`ARR ${fmt(stats.totalMRR * 12)}`}
      />
      <KPICard
        icon={CreditCard}
        label="Revenue (MTD)"
        value={fmt(stats.networkRevenueThisMonth)}
      />
      <KPICard
        icon={Car}
        label="Washes (MTD)"
        value={fmtCount(stats.networkWashesThisMonth)}
        sub="across network"
      />
      <KPICard
        icon={TriangleAlert}
        label="Trials Expiring"
        value={stats.trialsExpiring.toString()}
        sub="within 7 days"
        color={stats.trialsExpiring > 0 ? 'text-amber-600' : 'text-slate-900'}
      />
      <KPICard
        icon={MessageSquare}
        label="Open Tickets"
        value={stats.openTickets.toString()}
        color={stats.openTickets > 3 ? 'text-red-600' : 'text-slate-900'}
      />
    </div>
  )
}
