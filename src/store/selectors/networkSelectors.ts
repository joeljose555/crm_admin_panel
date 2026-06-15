import { createSelector } from '@reduxjs/toolkit'
import type { NetworkStats, HealthDistribution } from '@/types/admin'
import { selectAllTenants, selectActiveTenants, selectTrialsExpiringSoon } from './tenantSelectors'
import { selectTotalMRR, selectRevenueThisMonth } from './billingSelectors'
import { selectOpenTickets } from './supportSelectors'

// ── Composite network stats ───────────────────────────────────────────────────

export const selectNetworkStats = createSelector(
  selectAllTenants,
  selectActiveTenants,
  selectTotalMRR,
  selectTrialsExpiringSoon,
  selectOpenTickets,
  selectRevenueThisMonth,
  (allTenants, activeTenants, totalMRR, trialsExpiring, openTickets, revenueThisMonth): NetworkStats => ({
    totalTenants: allTenants.length,
    activeTenants: activeTenants.length,
    totalMRR,
    networkWashesThisMonth: allTenants.reduce(
      (sum, t) => sum + t.metadata.bookingsThisMonth,
      0
    ),
    networkRevenueThisMonth: revenueThisMonth,
    trialsExpiring: trialsExpiring.length,
    openTickets: openTickets.length,
  })
)

// ── Top tenants by revenue ────────────────────────────────────────────────────

export const selectTopTenantsByRevenue = createSelector(selectActiveTenants, (tenants) =>
  [...tenants]
    .sort((a, b) => b.metadata.revenueThisMonth - a.metadata.revenueThisMonth)
    .slice(0, 5)
)

// ── Health distribution ───────────────────────────────────────────────────────

export const selectHealthDistribution = createSelector(
  selectAllTenants,
  (tenants): HealthDistribution => {
    const dist: HealthDistribution = { healthy: 0, good: 0, attention: 0, atRisk: 0, critical: 0 }
    for (const t of tenants) {
      const score = t.metadata.healthScore
      if (score >= 80) dist.healthy++
      else if (score >= 60) dist.good++
      else if (score >= 40) dist.attention++
      else if (score >= 20) dist.atRisk++
      else dist.critical++
    }
    return dist
  }
)

// ── MRR trend by month (last 6 months from metadata) ─────────────────────────

export const selectRevenueChartData = createSelector(selectActiveTenants, (tenants) => {
  const now = new Date()
  return Array.from({ length: 6 }, (_, i) => {
    const monthOffset = 5 - i
    const date = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1)
    const label = date.toLocaleString('default', { month: 'short' })
    // Use current month revenue for latest, estimate prior months
    const revenue =
      monthOffset === 0
        ? tenants.reduce((sum, t) => sum + t.metadata.revenueThisMonth, 0)
        : tenants.reduce((sum, t) => {
            const decay = 1 - (monthOffset * 0.05)
            return sum + Math.round(t.metadata.revenueThisMonth * decay)
          }, 0)
    return { month: label, revenue }
  })
})

// ── City distribution for map placeholder ────────────────────────────────────

export const selectTenantsByCity = createSelector(selectAllTenants, (tenants) => {
  const cityMap: Record<string, number> = {}
  for (const t of tenants) {
    cityMap[t.address.city] = (cityMap[t.address.city] ?? 0) + 1
  }
  return Object.entries(cityMap)
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count)
})
