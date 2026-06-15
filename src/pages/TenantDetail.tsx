import { useState, useEffect } from 'react'
import { useParams, useLocation, Link, Navigate } from 'react-router-dom'
import {
  ExternalLink, ArrowLeft, Phone, Mail, MapPin, Calendar,
  Building2, CreditCard, MessageSquare, Activity, Settings, Palette,
} from 'lucide-react'
import { useAppSelector } from '@/store/hooks'
import { selectTenantById } from '@/store/selectors/tenantSelectors'
import { selectInvoicesByTenant } from '@/store/selectors/billingSelectors'
import { selectTicketsByTenant, selectLogsByTenant } from '@/store/selectors/supportSelectors'
import { selectAllPlans } from '@/store/selectors/billingSelectors'
import TenantStatusBadge from '@/components/tenants/TenantStatusBadge'
import TenantConfigPanel from '@/components/tenants/TenantConfigPanel'
import { getHealthBg, getHealthLabel } from '@/lib/healthScore'
import { format, parseISO } from 'date-fns'
import { clsx } from 'clsx'

type Tab = 'overview' | 'billing' | 'support' | 'activity' | 'config' | 'branding'

const TABS: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: Building2 },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'support', label: 'Support', icon: MessageSquare },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'config', label: 'Config', icon: Settings },
  { id: 'branding', label: 'Branding', icon: Palette },
]

function fmt(n: number) {
  if (n >= 100_000) return `₹${(n / 100_000).toFixed(1)}L`
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`
  return `₹${n}`
}

function InvoiceStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    paid: 'bg-emerald-50 text-emerald-700',
    pending: 'bg-blue-50 text-blue-700',
    overdue: 'bg-red-50 text-red-700',
    void: 'bg-slate-100 text-slate-500',
  }
  return (
    <span className={`text-2xs font-semibold px-2 py-0.5 rounded-full ${map[status] ?? 'bg-slate-100 text-slate-500'}`}>
      {status}
    </span>
  )
}

export default function TenantDetail() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()

  const tenant = useAppSelector(selectTenantById(id ?? ''))
  const invoices = useAppSelector(selectInvoicesByTenant(id ?? ''))
  const tickets = useAppSelector(selectTicketsByTenant(id ?? ''))
  const logs = useAppSelector(selectLogsByTenant(id ?? ''))
  const plans = useAppSelector(selectAllPlans)

  // Detect tab from URL path segment
  const defaultTab: Tab = location.pathname.endsWith('/config')
    ? 'config'
    : location.pathname.endsWith('/billing')
      ? 'billing'
      : 'overview'

  const [activeTab, setActiveTab] = useState<Tab>(defaultTab)

  useEffect(() => {
    setActiveTab(defaultTab)
  }, [location.pathname])

  if (!tenant) {
    return <Navigate to="/admin/tenants" replace />
  }

  const plan = plans.find((p) => p.id === tenant.plan)

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link to="/admin/tenants" className="hover:text-slate-800 flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          Tenants
        </Link>
        <span>/</span>
        <span className="text-slate-800 font-medium">{tenant.name}</span>
      </div>

      {/* Header */}
      <div className="card p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold flex-shrink-0"
              style={{ backgroundColor: tenant.branding.primaryColor + '20', color: tenant.branding.primaryColor }}
            >
              {tenant.name[0]}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl font-bold text-slate-900">{tenant.name}</h1>
                <TenantStatusBadge status={tenant.status} />
                <span className={`text-xs font-semibold px-2 py-0.5 rounded ${getHealthBg(tenant.metadata.healthScore)}`}>
                  Health: {tenant.metadata.healthScore} — {getHealthLabel(tenant.metadata.healthScore)}
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1">
                {tenant.ownerName} · {tenant.ownerEmail}
              </p>
              <div className="flex items-center gap-4 mt-2 flex-wrap">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {tenant.address.city}, {tenant.address.state}
                </span>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Phone className="w-3 h-3" /> {tenant.ownerPhone}
                </span>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Since {format(parseISO(tenant.metadata.createdAt), 'MMM yyyy')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={tenant.crmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <ExternalLink className="w-4 h-4" />
              Open CRM
            </a>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map(({ id: tabId, label, icon: Icon }) => (
            <button
              key={tabId}
              onClick={() => setActiveTab(tabId)}
              className={clsx(
                'flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors',
                activeTab === tabId
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-700 hover:border-slate-300'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Revenue MTD', value: fmt(tenant.metadata.revenueThisMonth) },
            { label: 'Washes MTD', value: tenant.metadata.bookingsThisMonth.toLocaleString() },
            { label: 'Total Revenue', value: fmt(tenant.metadata.totalRevenue) },
            { label: 'Total Washes', value: tenant.metadata.totalBookings.toLocaleString() },
          ].map(({ label, value }) => (
            <div key={label} className="card p-4">
              <p className="text-xs text-slate-400 uppercase tracking-wide">{label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
            </div>
          ))}
          <div className="card p-4 md:col-span-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Subscription</p>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-700">Plan</span>
              <span className="text-sm font-semibold text-slate-900">{plan?.name ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-700">Monthly Price</span>
              <span className="text-sm font-semibold text-slate-900">
                ₹{plan?.price.toLocaleString('en-IN') ?? '—'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-700">Status</span>
              <span className="text-sm font-semibold capitalize text-slate-900">
                {tenant.subscription.status.replace('_', ' ')}
              </span>
            </div>
          </div>
          <div className="card p-4 md:col-span-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Contact</p>
            <div className="space-y-2">
              <p className="text-sm text-slate-700 flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                {tenant.ownerEmail}
              </p>
              <p className="text-sm text-slate-700 flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-400" />
                {tenant.ownerPhone}
              </p>
              <p className="text-sm text-slate-700 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-400" />
                {tenant.address.street}, {tenant.address.city}
              </p>
            </div>
          </div>
          {tenant.suspendReason && (
            <div className="col-span-full card p-4 border-amber-200 bg-amber-50">
              <p className="text-xs font-semibold text-amber-700 uppercase">Suspended</p>
              <p className="text-sm text-amber-800 mt-1">{tenant.suspendReason}</p>
              {tenant.suspendedAt && (
                <p className="text-xs text-amber-600 mt-1">
                  Since {format(parseISO(tenant.suspendedAt), 'MMM d, yyyy')}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'billing' && (
        <div className="space-y-4">
          {invoices.length === 0 ? (
            <div className="card p-10 text-center text-slate-400 text-sm">No invoices yet.</div>
          ) : (
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="table-header">Invoice #</th>
                    <th className="table-header">Amount</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Issued</th>
                    <th className="table-header">Due</th>
                    <th className="table-header">Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="table-row">
                      <td className="table-cell font-mono text-xs">{inv.invoiceNumber}</td>
                      <td className="table-cell font-semibold">₹{inv.amount.toLocaleString('en-IN')}</td>
                      <td className="table-cell"><InvoiceStatusBadge status={inv.status} /></td>
                      <td className="table-cell text-slate-400 text-xs">{format(parseISO(inv.issuedAt), 'dd MMM yyyy')}</td>
                      <td className="table-cell text-slate-400 text-xs">{format(parseISO(inv.dueAt), 'dd MMM yyyy')}</td>
                      <td className="table-cell text-slate-400 text-xs">
                        {inv.paidAt ? format(parseISO(inv.paidAt), 'dd MMM yyyy') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'support' && (
        <div className="space-y-3">
          {tickets.length === 0 ? (
            <div className="card p-10 text-center text-slate-400 text-sm">No support tickets.</div>
          ) : (
            tickets.map((ticket) => (
              <div key={ticket.id} className="card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{ticket.subject}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {format(parseISO(ticket.createdAt), 'dd MMM yyyy')} · {ticket.messages.length} message{ticket.messages.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className={`text-2xs font-semibold px-2 py-0.5 rounded-full ${
                      ticket.priority === 'critical' ? 'bg-red-100 text-red-700' :
                      ticket.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                      'bg-slate-100 text-slate-600'
                    }`}>{ticket.priority}</span>
                    <span className={`text-2xs font-semibold px-2 py-0.5 rounded-full ${
                      ticket.status === 'open' ? 'bg-blue-100 text-blue-700' :
                      ticket.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-slate-100 text-slate-600'
                    }`}>{ticket.status.replace('_', ' ')}</span>
                  </div>
                </div>
                <Link to={`/admin/support/${ticket.id}`} className="text-xs text-slate-500 hover:text-slate-800 mt-2 inline-block">
                  View ticket →
                </Link>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="card overflow-hidden">
          {logs.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-sm">No activity for this tenant.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {logs.slice(0, 50).map((log) => (
                <div key={log.id} className="px-4 py-3 flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-slate-300 mt-2 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700">
                      <span className="font-medium">{log.performedByName}</span>
                      {' '}—{' '}
                      <span className="font-mono text-xs text-slate-500">{log.action}</span>
                    </p>
                    {log.metadata && (
                      <p className="text-xs text-slate-400 mt-0.5 truncate">
                        {JSON.stringify(log.metadata)}
                      </p>
                    )}
                  </div>
                  <span className="text-2xs text-slate-400 flex-shrink-0">
                    {format(parseISO(log.performedAt), 'dd MMM, HH:mm')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'config' && (
        <div className="card">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">Feature Flags</h2>
            <p className="text-xs text-slate-400 mt-0.5">Toggle features for this tenant. Changes apply immediately.</p>
          </div>
          <div className="p-2">
            <TenantConfigPanel tenant={tenant} />
          </div>
        </div>
      )}

      {activeTab === 'branding' && (
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Branding Settings</h2>
          <div className="space-y-4 max-w-md">
            <div>
              <label className="label">Business Name</label>
              <input className="input" defaultValue={tenant.branding.businessName} readOnly />
            </div>
            <div>
              <label className="label">Tagline</label>
              <input className="input" defaultValue={tenant.branding.tagline ?? ''} readOnly />
            </div>
            <div>
              <label className="label">Primary Colour</label>
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg border border-slate-200"
                  style={{ backgroundColor: tenant.branding.primaryColor }}
                />
                <span className="text-sm font-mono text-slate-700">{tenant.branding.primaryColor}</span>
              </div>
            </div>
            {tenant.branding.logoUrl && (
              <div>
                <label className="label">Logo URL</label>
                <input className="input" defaultValue={tenant.branding.logoUrl} readOnly />
              </div>
            )}
            <p className="text-xs text-slate-400">
              Branding is managed by the tenant through their CRM. Admins can view but not override from this panel.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
