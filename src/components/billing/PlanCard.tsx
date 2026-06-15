import { Check } from 'lucide-react'
import type { SubscriptionPlan } from '@/types/admin'

interface Props {
  plan: SubscriptionPlan
  tenantCount: number
  onEdit: (plan: SubscriptionPlan) => void
  onArchive: (plan: SubscriptionPlan) => void
}

const PLAN_COLORS: Record<string, string> = {
  Starter: 'border-slate-200',
  Growth: 'border-blue-200',
  Pro: 'border-purple-200',
  Enterprise: 'border-amber-200',
}

const PLAN_BADGE: Record<string, string> = {
  Starter: 'bg-slate-100 text-slate-600',
  Growth: 'bg-blue-100 text-blue-700',
  Pro: 'bg-purple-100 text-purple-700',
  Enterprise: 'bg-amber-100 text-amber-700',
}

export default function PlanCard({ plan, tenantCount, onEdit, onArchive }: Props) {
  return (
    <div className={`card border-2 ${PLAN_COLORS[plan.name] ?? 'border-slate-200'} flex flex-col`}>
      <div className="p-5 flex-1">
        <div className="flex items-start justify-between mb-3">
          <div>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${PLAN_BADGE[plan.name] ?? 'bg-slate-100 text-slate-600'}`}>
              {plan.name}
            </span>
            {plan.archived && (
              <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Archived</span>
            )}
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-slate-900">₹{plan.price.toLocaleString('en-IN')}</p>
            <p className="text-xs text-slate-400">/ month</p>
          </div>
        </div>

        <div className="space-y-1 mb-4">
          {plan.features.map((f) => (
            <div key={f} className="flex items-center gap-2 text-xs text-slate-600">
              <Check className="w-3 h-3 text-emerald-500 flex-shrink-0" />
              {f}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
          {[
            { label: 'Staff', value: plan.limits.maxStaff },
            { label: 'Bays', value: plan.limits.maxBays },
            { label: 'SMS/mo', value: plan.limits.smsQuota.toLocaleString() },
            { label: 'Storage', value: `${plan.limits.storageGB}GB` },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-2xs text-slate-400">{label}</p>
              <p className="text-xs font-semibold text-slate-700">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 py-3 border-t border-slate-200 flex items-center justify-between">
        <span className="text-xs text-slate-400">{tenantCount} tenant{tenantCount !== 1 ? 's' : ''}</span>
        <div className="flex gap-2">
          <button onClick={() => onEdit(plan)} className="text-2xs px-2.5 py-1 border border-slate-200 rounded text-slate-600 hover:bg-slate-50 transition-colors">
            Edit
          </button>
          {!plan.archived && (
            <button onClick={() => onArchive(plan)} className="text-2xs px-2.5 py-1 border border-red-200 rounded text-red-600 hover:bg-red-50 transition-colors">
              Archive
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
