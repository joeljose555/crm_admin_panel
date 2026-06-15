import { Link } from 'react-router-dom'
import { AlertTriangle, Clock, ExternalLink } from 'lucide-react'
import { useNetworkStats } from '@/hooks/useNetworkStats'
import NetworkKPIStrip from '@/components/network/NetworkKPIStrip'
import RevenueChart from '@/components/network/RevenueChart'
import TenantHealthTable from '@/components/network/TenantHealthTable'
import NetworkMap from '@/components/network/NetworkMap'
import GrowthFunnel from '@/components/network/GrowthFunnel'
import { useAppSelector } from '@/store/hooks'
import { selectAllTenants } from '@/store/selectors/tenantSelectors'
import { format, parseISO } from 'date-fns'

function fmt(n: number) {
  if (n >= 100_000) return `₹${(n / 100_000).toFixed(1)}L`
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`
  return `₹${n}`
}

export default function NetworkOverview() {
  const {
    stats,
    topTenants,
    healthDistribution,
    revenueChartData,
    tenantsByCity,
    trialsExpiring,
    criticalTickets,
    overdueInvoices,
  } = useNetworkStats()

  const allTenants = useAppSelector(selectAllTenants)

  const hasAlerts = trialsExpiring.length > 0 || criticalTickets.length > 0 || overdueInvoices.length > 0

  return (
    <div className="space-y-6">
      {/* Alert Strip */}
      {hasAlerts && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <p className="text-sm font-semibold text-amber-800">Attention Required</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {trialsExpiring.length > 0 && (
                  <Link to="/admin/tenants?status=trial" className="text-xs text-amber-700 hover:text-amber-900 underline">
                    {trialsExpiring.length} trial{trialsExpiring.length !== 1 ? 's' : ''} expiring within 7 days
                  </Link>
                )}
                {criticalTickets.length > 0 && (
                  <Link to="/admin/support" className="text-xs text-amber-700 hover:text-amber-900 underline">
                    {criticalTickets.length} critical support ticket{criticalTickets.length !== 1 ? 's' : ''} open
                  </Link>
                )}
                {overdueInvoices.length > 0 && (
                  <Link to="/admin/billing" className="text-xs text-amber-700 hover:text-amber-900 underline">
                    {overdueInvoices.length} overdue invoice{overdueInvoices.length !== 1 ? 's' : ''}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* KPI Strip */}
      <NetworkKPIStrip stats={stats} />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Network Revenue</h2>
              <p className="text-xs text-slate-400">Last 6 months</p>
            </div>
          </div>
          <RevenueChart data={revenueChartData} />
        </div>

        {/* Health Distribution */}
        <div className="card p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Health Distribution</h2>
            <p className="text-xs text-slate-400">{allTenants.length} total tenants</p>
          </div>
          <GrowthFunnel distribution={healthDistribution} />
        </div>
      </div>

      {/* Top Tenants + Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top 5 tenants by revenue */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Top 5 by Revenue (MTD)</h2>
          <div className="space-y-3">
            {topTenants.map((tenant, idx) => (
              <div key={tenant.id} className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-600 text-2xs font-bold flex items-center justify-center flex-shrink-0">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-800 truncate">{tenant.name}</p>
                  <p className="text-2xs text-slate-400">{tenant.address.city}</p>
                </div>
                <span className="text-xs font-semibold text-slate-700 flex-shrink-0">
                  {fmt(tenant.metadata.revenueThisMonth)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Network Map */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900">Network Coverage</h2>
            <div className="flex gap-2">
              {tenantsByCity.slice(0, 4).map(({ city, count }) => (
                <span key={city} className="text-2xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                  {city} ({count})
                </span>
              ))}
            </div>
          </div>
          <NetworkMap tenantsByCity={tenantsByCity} />
        </div>
      </div>

      {/* Tenant Health Table */}
      <div className="card">
        <div className="flex items-center justify-between p-5 border-b border-slate-200">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Tenant Health Overview</h2>
            <p className="text-xs text-slate-400 mt-0.5">Sorted by health score (lowest first)</p>
          </div>
          <Link to="/admin/tenants" className="btn-secondary text-xs py-1.5">
            View All Tenants
          </Link>
        </div>
        <TenantHealthTable tenants={allTenants.slice(0, 10)} />
      </div>

      {/* Trials Expiring Soon */}
      {trialsExpiring.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-blue-500" />
            <h2 className="text-sm font-semibold text-slate-900">Trials Expiring Soon</h2>
          </div>
          <div className="space-y-2">
            {trialsExpiring.map((tenant) => {
              const expiresAt = tenant.subscription.trialEndsAt
              return (
                <div
                  key={tenant.id}
                  className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">{tenant.name}</p>
                    <p className="text-xs text-slate-400">{tenant.address.city}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {expiresAt && (
                      <span className="text-xs text-amber-600 font-medium">
                        Expires {format(parseISO(expiresAt), 'MMM d')}
                      </span>
                    )}
                    <Link
                      to={`/admin/tenants/${tenant.id}`}
                      className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
                    >
                      View <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
