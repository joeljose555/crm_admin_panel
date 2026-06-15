import { X, ExternalLink, MapPin, Phone, Mail, Calendar } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { CarWashTenant } from '@/types/admin'
import TenantStatusBadge from './TenantStatusBadge'
import { getHealthBg, getHealthLabel } from '@/lib/healthScore'
import { useAppSelector } from '@/store/hooks'
import { selectAllPlans } from '@/store/selectors/billingSelectors'
import { format, parseISO } from 'date-fns'

interface Props {
  tenant: CarWashTenant
  onClose: () => void
  onSuspend: () => void
  onReactivate: () => void
}

function fmt(n: number) {
  if (n >= 100_000) return `₹${(n / 100_000).toFixed(1)}L`
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`
  return `₹${n}`
}

export default function TenantDetailDrawer({ tenant, onClose, onSuspend, onReactivate }: Props) {
  const plans = useAppSelector(selectAllPlans)
  const plan = plans.find((p) => p.id === tenant.plan)

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div className="relative bg-white w-full max-w-sm shadow-2xl flex flex-col overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">{tenant.name}</h2>
            <p className="text-xs text-slate-400">Quick View</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 p-5 space-y-5">
          {/* Status + health */}
          <div className="flex items-center gap-3">
            <TenantStatusBadge status={tenant.status} />
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded ${getHealthBg(
                tenant.metadata.healthScore
              )}`}
            >
              {tenant.metadata.healthScore} — {getHealthLabel(tenant.metadata.healthScore)}
            </span>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Revenue MTD', value: fmt(tenant.metadata.revenueThisMonth) },
              { label: 'Washes MTD', value: tenant.metadata.bookingsThisMonth.toString() },
              { label: 'Total Revenue', value: fmt(tenant.metadata.totalRevenue) },
              { label: 'Total Washes', value: tenant.metadata.totalBookings.toLocaleString() },
            ].map(({ label, value }) => (
              <div key={label} className="bg-slate-50 rounded-lg p-3">
                <p className="text-2xs text-slate-400 uppercase tracking-wide">{label}</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">{value}</p>
              </div>
            ))}
          </div>

          {/* Owner info */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Owner</p>
            <p className="text-sm font-medium text-slate-800">{tenant.ownerName}</p>
            <a href={`mailto:${tenant.ownerEmail}`} className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-800">
              <Mail className="w-3.5 h-3.5" /> {tenant.ownerEmail}
            </a>
            <a href={`tel:${tenant.ownerPhone}`} className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-800">
              <Phone className="w-3.5 h-3.5" /> {tenant.ownerPhone}
            </a>
          </div>

          {/* Address */}
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Location</p>
            <p className="flex items-start gap-2 text-xs text-slate-600">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              {tenant.address.street}, {tenant.address.city}, {tenant.address.state} — {tenant.address.pincode}
            </p>
          </div>

          {/* Plan */}
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Subscription</p>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-800">{plan?.name ?? '—'}</span>
              {plan && <span className="text-sm font-semibold text-slate-900">₹{plan.price.toLocaleString('en-IN')}/mo</span>}
            </div>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Since {format(parseISO(tenant.metadata.createdAt), 'MMM d, yyyy')}
            </p>
          </div>

          {/* Suspend reason */}
          {tenant.suspendReason && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-amber-700">Suspend Reason</p>
              <p className="text-xs text-amber-600 mt-1">{tenant.suspendReason}</p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="sticky bottom-0 bg-white border-t border-slate-200 p-4 space-y-2">
          <a
            href={tenant.crmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary w-full justify-center"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open CRM
          </a>
          <Link to={`/admin/tenants/${tenant.id}`} className="btn-primary w-full justify-center">
            Full Profile
          </Link>
          {tenant.status === 'active' || tenant.status === 'trial' ? (
            <button onClick={onSuspend} className="btn-danger w-full justify-center">
              Suspend Tenant
            </button>
          ) : tenant.status === 'suspended' ? (
            <button onClick={onReactivate} className="btn-primary w-full justify-center">
              Reactivate Tenant
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
