import { Link } from 'react-router-dom'
import { ArrowRight, Phone, Mail } from 'lucide-react'
import type { CarWashTenant } from '@/types/admin'
import TenantStatusBadge from './TenantStatusBadge'
import { getHealthBg } from '@/lib/healthScore'
import { useAppSelector } from '@/store/hooks'
import { selectAllPlans } from '@/store/selectors/billingSelectors'
import { format, parseISO } from 'date-fns'

interface Props {
  tenants: CarWashTenant[]
  onSuspend: (tenant: CarWashTenant) => void
  onReactivate: (tenant: CarWashTenant) => void
}

function fmt(n: number) {
  if (n >= 100_000) return `₹${(n / 100_000).toFixed(1)}L`
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`
  return `₹${n}`
}

export default function TenantTable({ tenants, onSuspend, onReactivate }: Props) {
  const plans = useAppSelector(selectAllPlans)
  const planMap = new Map(plans.map((p) => [p.id, p]))

  if (tenants.length === 0) {
    return (
      <div className="card p-12 text-center">
        <p className="text-slate-500 text-sm">No tenants match your filters.</p>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="table-header">Tenant</th>
              <th className="table-header">Status</th>
              <th className="table-header">Plan</th>
              <th className="table-header hidden md:table-cell">Health</th>
              <th className="table-header hidden lg:table-cell">Revenue MTD</th>
              <th className="table-header hidden xl:table-cell">City</th>
              <th className="table-header hidden xl:table-cell">Since</th>
              <th className="table-header w-20">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tenants.map((tenant) => {
              const plan = planMap.get(tenant.plan)
              return (
                <tr key={tenant.id} className="table-row group">
                  <td className="table-cell">
                    <div className="max-w-[200px]">
                      <p className="font-semibold text-slate-900 truncate">{tenant.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-slate-400 flex items-center gap-1 truncate">
                          <Mail className="w-3 h-3" />
                          {tenant.ownerEmail}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">
                    <TenantStatusBadge status={tenant.status} size="sm" />
                  </td>
                  <td className="table-cell">
                    {plan ? (
                      <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        {plan.name}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="table-cell hidden md:table-cell">
                    <span
                      className={`text-xs font-semibold px-1.5 py-0.5 rounded ${getHealthBg(
                        tenant.metadata.healthScore
                      )}`}
                    >
                      {tenant.metadata.healthScore}
                    </span>
                  </td>
                  <td className="table-cell hidden lg:table-cell text-slate-600">
                    {fmt(tenant.metadata.revenueThisMonth)}
                  </td>
                  <td className="table-cell hidden xl:table-cell text-slate-500">
                    {tenant.address.city}
                  </td>
                  <td className="table-cell hidden xl:table-cell text-slate-400 text-xs">
                    {format(parseISO(tenant.metadata.createdAt), 'MMM yyyy')}
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1">
                      {tenant.status === 'active' || tenant.status === 'trial' ? (
                        <button
                          onClick={() => onSuspend(tenant)}
                          className="text-2xs px-2 py-1 text-amber-700 bg-amber-50 hover:bg-amber-100 rounded font-medium transition-colors"
                        >
                          Suspend
                        </button>
                      ) : tenant.status === 'suspended' ? (
                        <button
                          onClick={() => onReactivate(tenant)}
                          className="text-2xs px-2 py-1 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded font-medium transition-colors"
                        >
                          Reactivate
                        </button>
                      ) : null}
                      <Link
                        to={`/admin/tenants/${tenant.id}`}
                        className="p-1.5 hover:bg-slate-100 rounded-md text-slate-400 hover:text-slate-700 transition-colors"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
