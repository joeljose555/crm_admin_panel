import { createSelector } from '@reduxjs/toolkit'
import { differenceInDays, parseISO } from 'date-fns'
import type { RootState } from '@/store'
import { computeHealthScore } from '@/lib/healthScore'
import type { CarWashTenant } from '@/types/admin'

// ── Base selectors ────────────────────────────────────────────────────────────

const selectTenantsRaw = (state: RootState) => state.tenants.tenants

// ── Derived selectors ─────────────────────────────────────────────────────────

export const selectAllTenants = createSelector(selectTenantsRaw, (tenants) =>
  tenants.map((t) => ({ ...t, metadata: { ...t.metadata, healthScore: computeHealthScore(t) } }))
)

export const selectTenantById = (id: string) =>
  createSelector(selectAllTenants, (tenants) => tenants.find((t) => t.id === id) ?? null)

export const selectActiveTenants = createSelector(selectAllTenants, (tenants) =>
  tenants.filter((t) => t.status === 'active')
)

export const selectTrialTenants = createSelector(selectAllTenants, (tenants) =>
  tenants.filter((t) => t.status === 'trial')
)

export const selectSuspendedTenants = createSelector(selectAllTenants, (tenants) =>
  tenants.filter((t) => t.status === 'suspended')
)

export const selectTenantsByStatus = createSelector(selectAllTenants, (tenants) => ({
  active: tenants.filter((t) => t.status === 'active'),
  trial: tenants.filter((t) => t.status === 'trial'),
  suspended: tenants.filter((t) => t.status === 'suspended'),
  churned: tenants.filter((t) => t.status === 'churned'),
  pending_setup: tenants.filter((t) => t.status === 'pending_setup'),
}))

export const selectTenantsByPlan = createSelector(selectAllTenants, (tenants) => {
  const grouped: Record<string, CarWashTenant[]> = {}
  for (const t of tenants) {
    if (!grouped[t.plan]) grouped[t.plan] = []
    grouped[t.plan].push(t)
  }
  return grouped
})

export const selectTrialsExpiringSoon = createSelector(selectTrialTenants, (tenants) => {
  const now = new Date()
  return tenants.filter((t) => {
    if (!t.subscription.trialEndsAt) return false
    const daysUntilExpiry = differenceInDays(parseISO(t.subscription.trialEndsAt), now)
    return daysUntilExpiry >= 0 && daysUntilExpiry <= 7
  })
})

export const selectAtRiskTenants = createSelector(selectAllTenants, (tenants) =>
  tenants.filter((t) => t.metadata.healthScore < 50)
)

export const selectNetworkCityList = createSelector(selectAllTenants, (tenants) => {
  const cities = new Set(tenants.map((t) => t.address.city))
  return Array.from(cities).sort()
})

export const selectTenantsLoading = (state: RootState) => state.tenants.loading
export const selectTenantsError = (state: RootState) => state.tenants.error
