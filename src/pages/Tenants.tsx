import { useState } from 'react'
import { LayoutGrid, List, Plus, Search, SlidersHorizontal } from 'lucide-react'
import { clsx } from 'clsx'
import { useAppSelector } from '@/store/hooks'
import { selectAllTenants, selectNetworkCityList } from '@/store/selectors/tenantSelectors'
import { selectActivePlans } from '@/store/selectors/billingSelectors'
import { useTenantFilter, type SortBy, type ViewMode } from '@/hooks/useTenantFilter'
import TenantTable from '@/components/tenants/TenantTable'
import TenantCard from '@/components/tenants/TenantCard'
import TenantDetailDrawer from '@/components/tenants/TenantDetailDrawer'
import SuspendTenantModal from '@/components/tenants/SuspendTenantModal'
import CreateTenantModal from '@/components/tenants/CreateTenantModal'
import type { CarWashTenant, TenantStatus } from '@/types/admin'

export default function Tenants() {
  const tenants = useAppSelector(selectAllTenants)
  const plans = useAppSelector(selectActivePlans)
  const cities = useAppSelector(selectNetworkCityList)

  // ── Local UI state (not in Redux — per-session ephemeral) ─────────────────
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<TenantStatus | 'all'>('all')
  const [planFilter, setPlanFilter] = useState('all')
  const [cityFilter, setCityFilter] = useState('all')
  const [sortBy, setSortBy] = useState<SortBy>('healthScore')
  const [viewMode, setViewMode] = useState<ViewMode>('table')
  const [showFilters, setShowFilters] = useState(false)

  // ── Modal/drawer state ────────────────────────────────────────────────────
  const [drawerTenant, setDrawerTenant] = useState<CarWashTenant | null>(null)
  const [suspendTarget, setSuspendTarget] = useState<CarWashTenant | null>(null)
  const [suspendMode, setSuspendMode] = useState<'suspend' | 'reactivate'>('suspend')
  const [showCreate, setShowCreate] = useState(false)

  const filtered = useTenantFilter(tenants, {
    searchQuery,
    statusFilter,
    planFilter,
    cityFilter,
    sortBy,
  })

  function handleSuspend(t: CarWashTenant) {
    setSuspendTarget(t)
    setSuspendMode('suspend')
    setDrawerTenant(null)
  }

  function handleReactivate(t: CarWashTenant) {
    setSuspendTarget(t)
    setSuspendMode('reactivate')
    setDrawerTenant(null)
  }

  const statusOptions: { value: TenantStatus | 'all'; label: string }[] = [
    { value: 'all', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'trial', label: 'Trial' },
    { value: 'suspended', label: 'Suspended' },
    { value: 'churned', label: 'Churned' },
    { value: 'pending_setup', label: 'Pending Setup' },
  ]

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">
            {filtered.length} of {tenants.length} tenant{tenants.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={clsx('btn-secondary', showFilters && 'ring-2 ring-slate-900')}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
          <div className="flex rounded-lg border border-slate-200 overflow-hidden">
            <button
              onClick={() => setViewMode('table')}
              className={clsx(
                'p-2 transition-colors',
                viewMode === 'table' ? 'bg-slate-900 text-white' : 'bg-white text-slate-400 hover:bg-slate-50'
              )}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('card')}
              className={clsx(
                'p-2 transition-colors',
                viewMode === 'card' ? 'bg-slate-900 text-white' : 'bg-white text-slate-400 hover:bg-slate-50'
              )}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            <Plus className="w-4 h-4" />
            Add Tenant
          </button>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search by name, owner, email, city…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {showFilters && (
          <div className="card p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="label">Status</label>
              <select
                className="input"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as TenantStatus | 'all')}
              >
                {statusOptions.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Plan</label>
              <select className="input" value={planFilter} onChange={(e) => setPlanFilter(e.target.value)}>
                <option value="all">All Plans</option>
                {plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">City</label>
              <select className="input" value={cityFilter} onChange={(e) => setCityFilter(e.target.value)}>
                <option value="all">All Cities</option>
                {cities.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Sort By</label>
              <select className="input" value={sortBy} onChange={(e) => setSortBy(e.target.value as SortBy)}>
                <option value="healthScore">Health Score</option>
                <option value="name">Name</option>
                <option value="revenue">Revenue MTD</option>
                <option value="status">Status</option>
                <option value="plan">Plan</option>
                <option value="createdAt">Date Added</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Tenant List */}
      {viewMode === 'table' ? (
        <TenantTable
          tenants={filtered}
          onSuspend={handleSuspend}
          onReactivate={handleReactivate}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.length === 0 ? (
            <div className="col-span-full card p-12 text-center">
              <p className="text-slate-500 text-sm">No tenants match your filters.</p>
            </div>
          ) : (
            filtered.map((tenant) => (
              <TenantCard
                key={tenant.id}
                tenant={tenant}
                onSuspend={handleSuspend}
                onReactivate={handleReactivate}
              />
            ))
          )}
        </div>
      )}

      {/* Drawer */}
      {drawerTenant && (
        <TenantDetailDrawer
          tenant={drawerTenant}
          onClose={() => setDrawerTenant(null)}
          onSuspend={() => handleSuspend(drawerTenant)}
          onReactivate={() => handleReactivate(drawerTenant)}
        />
      )}

      {/* Suspend / Reactivate Modal */}
      {suspendTarget && (
        <SuspendTenantModal
          tenant={suspendTarget}
          mode={suspendMode}
          onClose={() => setSuspendTarget(null)}
        />
      )}

      {/* Create Tenant Modal */}
      {showCreate && <CreateTenantModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
