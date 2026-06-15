import { TrendingUp, FileText, AlertCircle, DollarSign } from 'lucide-react'
import { useAppSelector } from '@/store/hooks'
import {
  selectTotalMRR,
  selectTotalARR,
  selectRevenueThisMonth,
  selectOverdueInvoices,
} from '@/store/selectors/billingSelectors'

function fmt(n: number) {
  if (n >= 10_000_000) return `₹${(n / 10_000_000).toFixed(2)}Cr`
  if (n >= 100_000) return `₹${(n / 100_000).toFixed(1)}L`
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`
  return `₹${n.toLocaleString('en-IN')}`
}

export default function BillingOverviewKPIs() {
  const mrr = useAppSelector(selectTotalMRR)
  const arr = useAppSelector(selectTotalARR)
  const revenueThisMonth = useAppSelector(selectRevenueThisMonth)
  const overdueInvoices = useAppSelector(selectOverdueInvoices)

  const metrics = [
    { icon: TrendingUp, label: 'MRR', value: fmt(mrr), sub: `ARR ${fmt(arr)}`, color: 'text-slate-900' },
    { icon: DollarSign, label: 'Revenue (MTD)', value: fmt(revenueThisMonth), color: 'text-slate-900' },
    { icon: FileText, label: 'Overdue Invoices', value: overdueInvoices.length.toString(), sub: overdueInvoices.length > 0 ? `${fmt(overdueInvoices.reduce((s, i) => s + i.amount, 0))} outstanding` : undefined, color: overdueInvoices.length > 0 ? 'text-red-600' : 'text-slate-900' },
    { icon: AlertCircle, label: 'Overdue Amount', value: fmt(overdueInvoices.reduce((s, i) => s + i.amount, 0)), color: overdueInvoices.length > 0 ? 'text-red-600' : 'text-slate-900' },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map(({ icon: Icon, label, value, sub, color }) => (
        <div key={label} className="card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</p>
              <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
              {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
            </div>
            <div className="p-2 bg-slate-100 rounded-lg">
              <Icon className="w-5 h-5 text-slate-600" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
