import { format, parseISO } from 'date-fns'
import type { SupportTicket } from '@/types/admin'
import { clsx } from 'clsx'

interface Props {
  tickets: SupportTicket[]
  selectedId?: string
  onSelect: (ticket: SupportTicket) => void
}

function PriorityBadge({ priority }: { priority: SupportTicket['priority'] }) {
  const map: Record<SupportTicket['priority'], string> = {
    low: 'bg-slate-100 text-slate-500',
    medium: 'bg-blue-50 text-blue-600',
    high: 'bg-orange-50 text-orange-600',
    critical: 'bg-red-100 text-red-700',
  }
  return (
    <span className={`text-2xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${map[priority]}`}>
      {priority}
    </span>
  )
}

function StatusBadge({ status }: { status: SupportTicket['status'] }) {
  const map: Record<SupportTicket['status'], string> = {
    open: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-amber-100 text-amber-700',
    resolved: 'bg-emerald-100 text-emerald-700',
    closed: 'bg-slate-100 text-slate-500',
  }
  return (
    <span className={`text-2xs font-semibold px-2 py-0.5 rounded-full ${map[status]}`}>
      {status.replace('_', ' ')}
    </span>
  )
}

export default function TicketTable({ tickets, selectedId, onSelect }: Props) {
  if (tickets.length === 0) {
    return <div className="card p-10 text-center text-slate-400 text-sm">No tickets found.</div>
  }

  return (
    <div className="card overflow-hidden">
      <div className="divide-y divide-slate-100">
        {tickets.map((ticket) => (
          <div
            key={ticket.id}
            onClick={() => onSelect(ticket)}
            className={clsx(
              'px-4 py-3.5 cursor-pointer hover:bg-slate-50 transition-colors',
              selectedId === ticket.id && 'bg-slate-50 border-l-2 border-l-slate-900'
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <PriorityBadge priority={ticket.priority} />
                  <StatusBadge status={ticket.status} />
                </div>
                <p className="text-sm font-semibold text-slate-800 truncate">{ticket.subject}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {ticket.tenantName} · {ticket.messages.length} message{ticket.messages.length !== 1 ? 's' : ''}
                  {ticket.assignedToName && ` · ${ticket.assignedToName}`}
                </p>
              </div>
              <span className="text-2xs text-slate-400 flex-shrink-0 mt-1">
                {format(parseISO(ticket.updatedAt), 'dd MMM')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
