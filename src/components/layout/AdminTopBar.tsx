import { Bell, Search, AlertTriangle } from 'lucide-react'
import { useAppSelector } from '@/store/hooks'
import { selectCriticalOpenTickets } from '@/store/selectors/supportSelectors'
import { selectOverdueInvoices } from '@/store/selectors/billingSelectors'

interface AdminTopBarProps {
  title: string
  subtitle?: string
}

export default function AdminTopBar({ title, subtitle }: AdminTopBarProps) {
  const currentAdminId = useAppSelector((state) => state.adminUsers.currentAdminId)
  const currentAdmin = useAppSelector((state) =>
    state.adminUsers.adminUsers.find((a) => a.id === currentAdminId)
  )
  const criticalTickets = useAppSelector(selectCriticalOpenTickets)
  const overdueInvoices = useAppSelector(selectOverdueInvoices)

  const alertCount = criticalTickets.length + overdueInvoices.length

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center px-6 gap-4">
      {/* Page title */}
      <div className="flex-1 min-w-0">
        <h1 className="text-slate-900 font-semibold text-base leading-tight truncate">{title}</h1>
        {subtitle && <p className="text-slate-500 text-xs truncate">{subtitle}</p>}
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        {/* Search placeholder */}
        <button className="flex items-center gap-2 px-3 py-1.5 text-slate-400 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors text-xs">
          <Search className="w-3.5 h-3.5" />
          <span className="hidden sm:block">Search…</span>
          <kbd className="hidden sm:block text-2xs bg-white border border-slate-200 rounded px-1 py-0.5">⌘K</kbd>
        </button>

        {/* Notifications */}
        <button className="relative p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition-colors">
          {alertCount > 0 ? (
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          ) : (
            <Bell className="w-4 h-4" />
          )}
          {alertCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-2xs font-bold rounded-full flex items-center justify-center">
              {alertCount > 9 ? '9+' : alertCount}
            </span>
          )}
        </button>

        {/* Admin avatar */}
        {currentAdmin && (
          <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
            <div className="w-7 h-7 rounded-full bg-slate-900 flex items-center justify-center">
              <span className="text-white text-2xs font-semibold">
                {currentAdmin.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </span>
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-medium text-slate-700 leading-tight">{currentAdmin.name}</p>
              <p className="text-2xs text-slate-400 capitalize">{currentAdmin.role.replace('_', ' ')}</p>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
