import { useAppSelector } from '@/store/hooks'
import {
  selectNetworkStats,
  selectTopTenantsByRevenue,
  selectHealthDistribution,
  selectRevenueChartData,
  selectTenantsByCity,
} from '@/store/selectors/networkSelectors'
import { selectTrialsExpiringSoon, selectAtRiskTenants } from '@/store/selectors/tenantSelectors'
import { selectCriticalOpenTickets } from '@/store/selectors/supportSelectors'
import { selectOverdueInvoices } from '@/store/selectors/billingSelectors'

export function useNetworkStats() {
  const stats = useAppSelector(selectNetworkStats)
  const topTenants = useAppSelector(selectTopTenantsByRevenue)
  const healthDistribution = useAppSelector(selectHealthDistribution)
  const revenueChartData = useAppSelector(selectRevenueChartData)
  const tenantsByCity = useAppSelector(selectTenantsByCity)
  const trialsExpiring = useAppSelector(selectTrialsExpiringSoon)
  const atRiskTenants = useAppSelector(selectAtRiskTenants)
  const criticalTickets = useAppSelector(selectCriticalOpenTickets)
  const overdueInvoices = useAppSelector(selectOverdueInvoices)

  return {
    stats,
    topTenants,
    healthDistribution,
    revenueChartData,
    tenantsByCity,
    trialsExpiring,
    atRiskTenants,
    criticalTickets,
    overdueInvoices,
  }
}
