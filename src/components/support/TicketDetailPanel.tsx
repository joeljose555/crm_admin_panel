import { X, CheckCircle, UserPlus } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import type { SupportTicket } from '@/types/admin'
import { useAppSelector, useAppDispatch } from '@/store/hooks'
import { resolveTicketWithLog } from '@/store/thunks/supportThunks'
import { clsx } from 'clsx'

interface Props {
  ticket: SupportTicket
  onClose: () => void
  onReply: () => void
}

export default function TicketDetailPanel({ ticket, onClose, onReply }: Props) {
  const dispatch = useAppDispatch()
  const currentAdminId = useAppSelector((s) => s.adminUsers.currentAdminId)
  const currentAdmin = useAppSelector((s) =>
    s.adminUsers.adminUsers.find((a) => a.id === currentAdminId)
  )
  const adminUsers = useAppSelector((s) => s.adminUsers.adminUsers)

  async function handleResolve() {
    if (!currentAdmin) return
    await dispatch(
      resolveTicketWithLog({
        ticketId: ticket.id,
        tenantName: ticket.tenantName,
        adminId: currentAdmin.id,
        adminName: currentAdmin.name,
      })
    )
  }

  return (
    <div className="card flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start justify-between p-4 border-b border-slate-200">
        <div className="flex-1 min-w-0 mr-3">
          <div className="flex items-center gap-2 mb-1">
            <span className={clsx(
              'text-2xs font-bold px-2 py-0.5 rounded-full uppercase',
              ticket.priority === 'critical' ? 'bg-red-100 text-red-700' :
              ticket.priority === 'high' ? 'bg-orange-100 text-orange-700' :
              'bg-slate-100 text-slate-500'
            )}>
              {ticket.priority}
            </span>
            <span className={clsx(
              'text-2xs font-semibold px-2 py-0.5 rounded-full',
              ticket.status === 'open' ? 'bg-blue-100 text-blue-700' :
              ticket.status === 'in_progress' ? 'bg-amber-100 text-amber-700' :
              'bg-emerald-100 text-emerald-700'
            )}>
              {ticket.status.replace('_', ' ')}
            </span>
          </div>
          <h3 className="text-sm font-semibold text-slate-900 leading-tight">{ticket.subject}</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {ticket.tenantName} · Opened {format(parseISO(ticket.createdAt), 'dd MMM yyyy')}
          </p>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded text-slate-400 flex-shrink-0">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {ticket.messages.map((msg) => (
          <div
            key={msg.id}
            className={clsx(
              'flex',
              msg.authorType === 'admin' ? 'justify-end' : 'justify-start'
            )}
          >
            <div
              className={clsx(
                'max-w-[80%] rounded-xl px-3 py-2',
                msg.authorType === 'admin'
                  ? 'bg-slate-900 text-white rounded-tr-none'
                  : 'bg-slate-100 text-slate-800 rounded-tl-none'
              )}
            >
              <p className={clsx(
                'text-2xs font-semibold mb-1',
                msg.authorType === 'admin' ? 'text-slate-300' : 'text-slate-500'
              )}>
                {msg.authorName}
              </p>
              <p className="text-xs leading-relaxed">{msg.content}</p>
              <p className={clsx(
                'text-2xs mt-1',
                msg.authorType === 'admin' ? 'text-slate-400' : 'text-slate-400'
              )}>
                {format(parseISO(msg.createdAt), 'dd MMM, HH:mm')}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
        <div className="p-4 border-t border-slate-200 flex gap-2">
          <button onClick={onReply} className="btn-primary flex-1 justify-center">
            Reply
          </button>
          <button onClick={handleResolve} className="btn-secondary">
            <CheckCircle className="w-4 h-4" />
            Resolve
          </button>
        </div>
      )}
    </div>
  )
}
