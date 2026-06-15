import { format, parseISO } from 'date-fns'
import { useAppSelector } from '@/store/hooks'
import { clsx } from 'clsx'

const ACTION_COLOR: Record<string, string> = {
  'tenant.created': 'bg-emerald-100 text-emerald-700',
  'tenant.suspended': 'bg-amber-100 text-amber-700',
  'tenant.reactivated': 'bg-blue-100 text-blue-700',
  'tenant.config_updated': 'bg-slate-100 text-slate-600',
  'billing.invoice_paid': 'bg-emerald-100 text-emerald-700',
  'billing.plan_changed': 'bg-purple-100 text-purple-700',
  'billing.invoice_voided': 'bg-red-100 text-red-700',
  'support.ticket_created': 'bg-blue-100 text-blue-700',
  'support.ticket_resolved': 'bg-emerald-100 text-emerald-700',
  'announcement.sent': 'bg-indigo-100 text-indigo-700',
  'admin.login': 'bg-slate-100 text-slate-600',
}

export default function ActivityLogTable() {
  const logs = useAppSelector((s) => s.activity.logs)

  return (
    <div className="card overflow-hidden">
      <div className="divide-y divide-slate-100">
        {logs.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">No activity logs yet.</div>
        ) : (
          logs.slice(0, 100).map((log) => (
            <div key={log.id} className="px-4 py-3 flex items-start gap-4">
              <span className={clsx(
                'text-2xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0 mt-0.5',
                ACTION_COLOR[log.action] ?? 'bg-slate-100 text-slate-600'
              )}>
                {log.action}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-700">
                  <span className="font-semibold">{log.performedByName}</span>
                  {log.targetName && (
                    <> on <span className="font-medium">{log.targetName}</span></>
                  )}
                </p>
                {log.metadata && Object.keys(log.metadata).length > 0 && (
                  <p className="text-2xs text-slate-400 mt-0.5 truncate">
                    {JSON.stringify(log.metadata)}
                  </p>
                )}
              </div>
              <span className="text-2xs text-slate-400 flex-shrink-0">
                {format(parseISO(log.performedAt), 'dd MMM, HH:mm')}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
