import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { clsx } from 'clsx'
import { useAppSelector } from '@/store/hooks'
import { selectAllTickets, selectOpenTickets } from '@/store/selectors/supportSelectors'
import TicketTable from '@/components/support/TicketTable'
import TicketDetailPanel from '@/components/support/TicketDetailPanel'
import TicketReplyComposer from '@/components/support/TicketReplyComposer'
import type { SupportTicket } from '@/types/admin'

type Filter = 'all' | 'open' | 'in_progress' | 'resolved' | 'critical'

export default function Support() {
  const { ticketId } = useParams<{ ticketId?: string }>()
  const allTickets = useAppSelector(selectAllTickets)

  const [filter, setFilter] = useState<Filter>('all')
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null)
  const [showReply, setShowReply] = useState(false)

  // Auto-select from URL param
  useEffect(() => {
    if (ticketId) {
      const found = allTickets.find((t) => t.id === ticketId)
      if (found) setSelectedTicket(found)
    }
  }, [ticketId, allTickets])

  // Keep selectedTicket in sync after state changes
  useEffect(() => {
    if (selectedTicket) {
      const updated = allTickets.find((t) => t.id === selectedTicket.id)
      if (updated) setSelectedTicket(updated)
    }
  }, [allTickets])

  const filtered = allTickets.filter((t) => {
    if (filter === 'all') return true
    if (filter === 'critical') return t.priority === 'critical'
    return t.status === filter
  })

  const filterOptions: { value: Filter; label: string; count?: number }[] = [
    { value: 'all', label: 'All', count: allTickets.length },
    { value: 'open', label: 'Open', count: allTickets.filter((t) => t.status === 'open').length },
    { value: 'in_progress', label: 'In Progress', count: allTickets.filter((t) => t.status === 'in_progress').length },
    { value: 'resolved', label: 'Resolved', count: allTickets.filter((t) => t.status === 'resolved').length },
    { value: 'critical', label: 'Critical', count: allTickets.filter((t) => t.priority === 'critical').length },
  ]

  return (
    <div className="space-y-4">
      {/* Filter tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 pb-0">
        {filterOptions.map(({ value, label, count }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={clsx(
              'flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap',
              filter === value
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            )}
          >
            {label}
            {count !== undefined && count > 0 && (
              <span className={clsx(
                'text-2xs px-1.5 py-0.5 rounded-full font-bold',
                filter === value ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500'
              )}>
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Split pane layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Ticket list */}
        <div className="lg:col-span-2">
          <TicketTable
            tickets={filtered}
            selectedId={selectedTicket?.id}
            onSelect={(t) => {
              setSelectedTicket(t)
              setShowReply(false)
            }}
          />
        </div>

        {/* Ticket detail */}
        <div className="lg:col-span-3 space-y-3">
          {selectedTicket ? (
            <>
              <TicketDetailPanel
                ticket={selectedTicket}
                onClose={() => { setSelectedTicket(null); setShowReply(false) }}
                onReply={() => setShowReply(true)}
              />
              {showReply && (
                <TicketReplyComposer
                  ticketId={selectedTicket.id}
                  onClose={() => setShowReply(false)}
                />
              )}
            </>
          ) : (
            <div className="card h-64 flex items-center justify-center text-slate-400 text-sm">
              Select a ticket to view details
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
