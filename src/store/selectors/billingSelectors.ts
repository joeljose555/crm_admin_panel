import { createSelector } from '@reduxjs/toolkit'
import { isAfter, isSameMonth, parseISO } from 'date-fns'
import type { RootState } from '@/store'
import { selectActiveTenants } from './tenantSelectors'

// ── Base selectors ────────────────────────────────────────────────────────────

export const selectAllInvoices = (state: RootState) => state.billing.invoices
export const selectAllPlans = (state: RootState) => state.billing.plans
export const selectBillingLoading = (state: RootState) => state.billing.loading

// ── Invoice selectors ─────────────────────────────────────────────────────────

export const selectInvoicesByTenant = (tenantId: string) =>
  createSelector(selectAllInvoices, (invoices) =>
    invoices.filter((inv) => inv.tenantId === tenantId)
  )

export const selectOverdueInvoices = createSelector(selectAllInvoices, (invoices) => {
  const now = new Date()
  return invoices.filter(
    (inv) => inv.status === 'overdue' || (inv.status === 'pending' && isAfter(now, parseISO(inv.dueAt)))
  )
})

export const selectRevenueThisMonth = createSelector(selectAllInvoices, (invoices) => {
  const now = new Date()
  return invoices
    .filter((inv) => inv.status === 'paid' && inv.paidAt && isSameMonth(parseISO(inv.paidAt), now))
    .reduce((sum, inv) => sum + inv.amount, 0)
})

// ── Plan selectors ────────────────────────────────────────────────────────────

export const selectActivePlans = createSelector(selectAllPlans, (plans) =>
  plans.filter((p) => !p.archived)
)

export const selectPlanById = (id: string) =>
  createSelector(selectAllPlans, (plans) => plans.find((p) => p.id === id) ?? null)

// ── MRR / ARR selectors ───────────────────────────────────────────────────────

export const selectTotalMRR = createSelector(
  selectActiveTenants,
  selectAllPlans,
  (activeTenants, plans) => {
    const planMap = new Map(plans.map((p) => [p.id, p]))
    return activeTenants.reduce((sum, tenant) => {
      const plan = planMap.get(tenant.plan)
      if (!plan) return sum
      const monthly = plan.billingCycle === 'annual' ? plan.price / 12 : plan.price
      return sum + monthly
    }, 0)
  }
)

export const selectTotalARR = createSelector(selectTotalMRR, (mrr) => mrr * 12)

export const selectMRRByPlan = createSelector(
  selectActiveTenants,
  selectAllPlans,
  (activeTenants, plans) => {
    const planMap = new Map(plans.map((p) => [p.id, p]))
    const result: Record<string, number> = {}
    for (const tenant of activeTenants) {
      const plan = planMap.get(tenant.plan)
      if (!plan) continue
      const monthly = plan.billingCycle === 'annual' ? plan.price / 12 : plan.price
      result[plan.name] = (result[plan.name] ?? 0) + monthly
    }
    return result
  }
)

export const selectChurnMRRThisMonth = createSelector(
  selectAllInvoices,
  selectAllPlans,
  (invoices, plans) => {
    const now = new Date()
    const planMap = new Map(plans.map((p) => [p.id, p]))
    const churned = invoices.filter(
      (inv) => inv.status === 'void' && inv.issuedAt && isSameMonth(parseISO(inv.issuedAt), now)
    )
    return churned.reduce((sum, inv) => {
      const plan = planMap.get('plan_starter')
      return sum + (plan ? plan.price : inv.amount)
    }, 0)
  }
)
