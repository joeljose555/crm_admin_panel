import { Link } from 'react-router-dom'
import { ArrowRight, MapPin } from 'lucide-react'
import type { CarWashTenant } from '@/types/admin'
import TenantStatusBadge from './TenantStatusBadge'
import { getHealthBg, getHealthLabel } from '@/lib/healthScore'
import { useAppSelector } from '@/store/hooks'
import { selectAllPlans } from '@/store/selectors/billingSelectors'

interface Props {
  tenant: CarWashTenant
  onSuspend: (tenant: CarWashTenant) => void
  onReactivate: (tenant: CarWashTenant) => void
}

function fmt(n: number) {
  if (n >= 100_000) return `₹${(n / 100_000).toFixed(1)}L`
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`
  return `₹${n}`
}

export default function TenantCard({ tenant, onSuspend, onReactivate }: Props) {
  const plans = useAppSelector(selectAllPlans)
  const plan = plans.find((p) => p.id === tenant.plan)

  return (
    <div className="card p-5 flex flex-col gap-4 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div
            className="w-8 h-8 rounded-lg mb-2 flex-shrink-0"
            style={{ backgroundColor: tenant.branding.primaryColor + '20' }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
              style={{ color: tenant.branding.primaryColor }}
            >
              {tenant.name[0]}
            </div>
          </div>
          <h3 className="font-semibold text-slate-900 text-sm truncate">{tenant.name}</h3>
          <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
            <MapPin className="w-3 h-3" />
            {tenant.address.city}, {tenant.address.state}
          </p>
        </div>
        <TenantStatusBadge status={tenant.status} size="sm" />
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-2xs text-slate-400 uppercase tracking-wide">Revenue MTD</p>
          <p className="text-sm font-semibold text-slate-900">{fmt(tenant.metadata.revenueThisMonth)}</p>
        </div>
        <div>
          <p className="text-2xs text-slate-400 uppercase tracking-wide">Washes MTD</p>
          <p className="text-sm font-semibold text-slate-900">
            {tenant.metadata.bookingsThisMonth.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-2xs text-slate-400 uppercase tracking-wide">Plan</p>
          <p className="text-sm font-medium text-slate-700">{plan?.name ?? '—'}</p>
        </div>
        <div>
          <p className="text-2xs text-slate-400 uppercase tracking-wide">Health</p>
          <span
            className={`inline-block text-xs font-semibold px-1.5 py-0.5 rounded ${getHealthBg(
              tenant.metadata.healthScore
            )}`}
          >
            {tenant.metadata.healthScore} — {getHealthLabel(tenant.metadata.healthScore)}
          </span>
        </div>
      </div>

      {/* Owner */}
      <p className="text-xs text-slate-500 truncate">
        Owner: <span className="font-medium text-slate-700">{tenant.ownerName}</span>
      </p>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
        {tenant.status === 'active' || tenant.status === 'trial' ? (
          <button
            onClick={() => onSuspend(tenant)}
            className="text-xs px-3 py-1.5 text-amber-700 bg-amber-50 hover:bg-amber-100 rounded font-medium transition-colors"
          >
            Suspend
          </button>
        ) : tenant.status === 'suspended' ? (
          <button
            onClick={() => onReactivate(tenant)}
            className="text-xs px-3 py-1.5 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded font-medium transition-colors"
          >
            Reactivate
          </button>
        ) : null}
        <Link
          to={`/admin/tenants/${tenant.id}`}
          className="ml-auto inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900 font-medium"
        >
          View <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  )
}
