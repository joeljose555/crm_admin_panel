import { useState } from 'react'
import { clsx } from 'clsx'
import { useAppSelector, useAppDispatch } from '@/store/hooks'
import { selectAllInvoices, selectActivePlans, selectMRRByPlan } from '@/store/selectors/billingSelectors'
import { selectAllTenants } from '@/store/selectors/tenantSelectors'
import { archivePlan } from '@/store/slices/billingSlice'
import BillingOverviewKPIs from '@/components/billing/BillingOverviewKPIs'
import InvoiceTable from '@/components/billing/InvoiceTable'
import PlanCard from '@/components/billing/PlanCard'
import type { SubscriptionPlan, Invoice } from '@/types/admin'

type Tab = 'invoices' | 'plans'
type InvoiceFilter = 'all' | 'pending' | 'overdue' | 'paid' | 'void'

export default function Billing() {
  const dispatch = useAppDispatch()
  const [activeTab, setActiveTab] = useState<Tab>('invoices')
  const [invoiceFilter, setInvoiceFilter] = useState<InvoiceFilter>('all')
  const [searchTenant, setSearchTenant] = useState('')

  const allInvoices = useAppSelector(selectAllInvoices)
  const plans = useAppSelector(selectActivePlans)
  const tenants = useAppSelector(selectAllTenants)
  const mrrByPlan = useAppSelector(selectMRRByPlan)

  function getTenantCount(planId: string) {
    return tenants.filter((t) => t.plan === planId && t.status === 'active').length
  }

  const filtered = allInvoices.filter((inv: Invoice) => {
    const matchesStatus = invoiceFilter === 'all' || inv.status === invoiceFilter
    const tenant = tenants.find((t) => t.id === inv.tenantId)
    const matchesTenant = !searchTenant || (tenant?.name.toLowerCase().includes(searchTenant.toLowerCase()) ?? false)
    return matchesStatus && matchesTenant
  })

  function handleArchivePlan(plan: SubscriptionPlan) {
    if (window.confirm(`Archive plan "${plan.name}"? No new tenants can select it.`)) {
      dispatch(archivePlan(plan.id))
    }
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'invoices', label: 'Invoices' },
    { id: 'plans', label: 'Plans' },
  ]

  const statusFilters: { value: InvoiceFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'overdue', label: 'Overdue' },
    { value: 'paid', label: 'Paid' },
    { value: 'void', label: 'Void' },
  ]

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <BillingOverviewKPIs />

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-1">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={clsx(
              'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors',
              activeTab === id
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'invoices' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <input
              className="input w-64"
              placeholder="Search by tenant name…"
              value={searchTenant}
              onChange={(e) => setSearchTenant(e.target.value)}
            />
            <div className="flex rounded-lg border border-slate-200 overflow-hidden">
              {statusFilters.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setInvoiceFilter(value)}
                  className={clsx(
                    'px-3 py-1.5 text-xs font-medium transition-colors',
                    invoiceFilter === value
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-500 hover:bg-slate-50'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-400 ml-auto">
              {filtered.length} invoice{filtered.length !== 1 ? 's' : ''}
            </span>
          </div>

          <InvoiceTable invoices={filtered} showTenant />
        </div>
      )}

      {activeTab === 'plans' && (
        <div className="space-y-4">
          {/* MRR breakdown */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">MRR by Plan</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {plans.map((p) => (
                <div key={p.id} className="text-center">
                  <p className="text-2xs text-slate-400 uppercase tracking-wide">{p.name}</p>
                  <p className="text-lg font-bold text-slate-900 mt-1">
                    ₹{((mrrByPlan[p.name] ?? 0) / 1000).toFixed(0)}K
                  </p>
                  <p className="text-xs text-slate-400">{getTenantCount(p.id)} tenants</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {plans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                tenantCount={getTenantCount(plan.id)}
                onEdit={() => {}}
                onArchive={handleArchivePlan}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
