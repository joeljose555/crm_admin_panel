import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { CarWashTenant } from '@/types/admin'
import TenantStatusBadge from '@/components/tenants/TenantStatusBadge'
import { getHealthBg, getHealthLabel } from '@/lib/healthScore'

interface Props {
  tenants: CarWashTenant[]
}

function HealthBar({ score }: { score: number }) {
  const pct = Math.min(100, Math.max(0, score))
  const color =
    score >= 80 ? 'bg-emerald-500' :
    score >= 60 ? 'bg-blue-500' :
    score >= 40 ? 'bg-amber-400' :
    score >= 20 ? 'bg-orange-500' :
    'bg-red-500'

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-xs font-semibold px-1.5 py-0.5 rounded ${getHealthBg(score)}`}>
        {score}
      </span>
    </div>
  )
}

function fmt(n: number) {
  if (n >= 100_000) return `₹${(n / 100_000).toFixed(1)}L`
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`
  return `₹${n}`
}

export default function TenantHealthTable({ tenants }: Props) {
  const sorted = [...tenants].sort((a, b) => a.metadata.healthScore - b.metadata.healthScore)

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            <th className="table-header">Tenant</th>
            <th className="table-header">Status</th>
            <th className="table-header">Health Score</th>
            <th className="table-header hidden md:table-cell">Revenue MTD</th>
            <th className="table-header hidden lg:table-cell">Washes MTD</th>
            <th className="table-header w-10"></th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((tenant) => (
            <tr key={tenant.id} className="table-row">
              <td className="table-cell">
                <div>
                  <p className="font-medium text-slate-900">{tenant.name}</p>
                  <p className="text-xs text-slate-400">{tenant.address.city}</p>
                </div>
              </td>
              <td className="table-cell">
                <TenantStatusBadge status={tenant.status} size="sm" />
              </td>
              <td className="table-cell w-48">
                <HealthBar score={tenant.metadata.healthScore} />
              </td>
              <td className="table-cell hidden md:table-cell text-slate-600">
                {fmt(tenant.metadata.revenueThisMonth)}
              </td>
              <td className="table-cell hidden lg:table-cell text-slate-600">
                {tenant.metadata.bookingsThisMonth.toLocaleString()}
              </td>
              <td className="table-cell">
                <Link
                  to={`/admin/tenants/${tenant.id}`}
                  className="p-1.5 hover:bg-slate-100 rounded-md inline-flex text-slate-400 hover:text-slate-700 transition-colors"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
