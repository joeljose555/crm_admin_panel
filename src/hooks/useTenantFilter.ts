import { useMemo } from 'react'
import type { CarWashTenant, TenantStatus } from '@/types/admin'

export type SortBy = 'name' | 'status' | 'plan' | 'healthScore' | 'revenue' | 'createdAt'
export type ViewMode = 'table' | 'card'

interface FilterOptions {
  searchQuery: string
  statusFilter: TenantStatus | 'all'
  planFilter: string
  cityFilter: string
  sortBy: SortBy
}

export function useTenantFilter(tenants: CarWashTenant[], options: FilterOptions) {
  const { searchQuery, statusFilter, planFilter, cityFilter, sortBy } = options

  const filtered = useMemo(() => {
    let result = [...tenants]

    // Search: name, ownerName, ownerEmail, city
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.ownerName.toLowerCase().includes(q) ||
          t.ownerEmail.toLowerCase().includes(q) ||
          t.address.city.toLowerCase().includes(q) ||
          t.slug.toLowerCase().includes(q)
      )
    }

    if (statusFilter !== 'all') {
      result = result.filter((t) => t.status === statusFilter)
    }

    if (planFilter && planFilter !== 'all') {
      result = result.filter((t) => t.plan === planFilter)
    }

    if (cityFilter && cityFilter !== 'all') {
      result = result.filter((t) => t.address.city === cityFilter)
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'status':
          return a.status.localeCompare(b.status)
        case 'plan':
          return a.plan.localeCompare(b.plan)
        case 'healthScore':
          return b.metadata.healthScore - a.metadata.healthScore
        case 'revenue':
          return b.metadata.revenueThisMonth - a.metadata.revenueThisMonth
        case 'createdAt':
          return b.metadata.createdAt.localeCompare(a.metadata.createdAt)
        default:
          return 0
      }
    })

    return result
  }, [tenants, searchQuery, statusFilter, planFilter, cityFilter, sortBy])

  return filtered
}
