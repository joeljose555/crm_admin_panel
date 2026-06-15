import type { SubscriptionPlan } from '@/types/admin'
import { useAppSelector, useAppDispatch } from '@/store/hooks'
import { selectAllPlans } from '@/store/selectors/billingSelectors'
import { archivePlan } from '@/store/slices/billingSlice'
import { selectAllTenants } from '@/store/selectors/tenantSelectors'

export default function PlanManagerTable() {
  const dispatch = useAppDispatch()
  const plans = useAppSelector(selectAllPlans)
  const tenants = useAppSelector(selectAllTenants)

  function getTenantCount(planId: string) {
    return tenants.filter((t) => t.plan === planId && t.status === 'active').length
  }

  function handleArchive(plan: SubscriptionPlan) {
    if (window.confirm(`Archive "${plan.name}"? Existing tenants keep this plan but no new signups allowed.`)) {
      dispatch(archivePlan(plan.id))
    }
  }

  return (
    <div className="card overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            <th className="table-header">Plan</th>
            <th className="table-header">Price / Month</th>
            <th className="table-header">Active Tenants</th>
            <th className="table-header hidden md:table-cell">Limits</th>
            <th className="table-header">Status</th>
            <th className="table-header w-24">Actions</th>
          </tr>
        </thead>
        <tbody>
          {plans.map((plan) => (
            <tr key={plan.id} className="table-row">
              <td className="table-cell">
                <p className="font-semibold text-slate-900">{plan.name}</p>
                <p className="text-xs text-slate-400">{plan.features.slice(0, 1).join('')}</p>
              </td>
              <td className="table-cell font-semibold">₹{plan.price.toLocaleString('en-IN')}</td>
              <td className="table-cell text-slate-700">{getTenantCount(plan.id)}</td>
              <td className="table-cell hidden md:table-cell text-xs text-slate-500">
                {plan.limits.maxStaff} staff · {plan.limits.maxBays} bays · {plan.limits.smsQuota} SMS
              </td>
              <td className="table-cell">
                <span className={`text-2xs font-semibold px-2 py-0.5 rounded-full ${plan.archived ? 'bg-slate-100 text-slate-400' : 'bg-emerald-50 text-emerald-700'}`}>
                  {plan.archived ? 'Archived' : 'Active'}
                </span>
              </td>
              <td className="table-cell">
                {!plan.archived && (
                  <button
                    onClick={() => handleArchive(plan)}
                    className="text-2xs px-2 py-1 border border-red-200 rounded text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Archive
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
