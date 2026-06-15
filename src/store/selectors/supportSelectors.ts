import { createSelector } from '@reduxjs/toolkit'
import { differenceInHours, parseISO } from 'date-fns'
import type { RootState } from '@/store'

// ── Base selectors ────────────────────────────────────────────────────────────

export const selectAllTickets = (state: RootState) => state.support.tickets
export const selectSupportLoading = (state: RootState) => state.support.loading

// ── Derived selectors ─────────────────────────────────────────────────────────

export const selectOpenTickets = createSelector(selectAllTickets, (tickets) =>
  tickets.filter((t) => t.status === 'open' || t.status === 'in_progress')
)

export const selectTicketsByTenant = (tenantId: string) =>
  createSelector(selectAllTickets, (tickets) =>
    tickets.filter((t) => t.tenantId === tenantId)
  )

export const selectTicketById = (id: string) =>
  createSelector(selectAllTickets, (tickets) => tickets.find((t) => t.id === id) ?? null)

export const selectUnassignedTickets = createSelector(
  selectOpenTickets,
  (tickets) => tickets.filter((t) => !t.assignedTo)
)

export const selectCriticalOpenTickets = createSelector(selectOpenTickets, (tickets) =>
  tickets.filter((t) => t.priority === 'critical')
)

export const selectHighPriorityOpenTickets = createSelector(selectOpenTickets, (tickets) =>
  tickets.filter((t) => t.priority === 'high' || t.priority === 'critical')
)

export const selectAvgResolutionTimeHours = createSelector(selectAllTickets, (tickets) => {
  const resolved = tickets.filter((t) => t.resolvedAt && t.createdAt)
  if (resolved.length === 0) return 0
  const totalHours = resolved.reduce(
    (sum, t) => sum + differenceInHours(parseISO(t.resolvedAt!), parseISO(t.createdAt)),
    0
  )
  return Math.round(totalHours / resolved.length)
})

export const selectLogsByTenant = (tenantId: string) =>
  createSelector(
    (state: RootState) => state.activity.logs,
    (logs) => logs.filter((l) => l.targetId === tenantId)
  )
