import { createAsyncThunk } from '@reduxjs/toolkit'
import { closeTicket, addMessage, updateTicketStatus, assignTicket, escalatePriority } from '@/store/slices/supportSlice'
import { logAction } from '@/store/slices/activitySlice'
import type { TicketMessage, SupportTicket } from '@/types/admin'
import type { RootState } from '@/store'

// ── resolveTicketWithLog ──────────────────────────────────────────────────────

interface ResolveTicketPayload {
  ticketId: string
  tenantName: string
  adminId: string
  adminName: string
}

export const resolveTicketWithLog = createAsyncThunk<void, ResolveTicketPayload, { state: RootState }>(
  'support/resolveTicket',
  async ({ ticketId, tenantName, adminId, adminName }, { dispatch }) => {
    const resolvedAt = new Date().toISOString()
    dispatch(closeTicket({ id: ticketId, resolvedAt }))

    dispatch(
      logAction({
        action: 'support.ticket_resolved',
        performedBy: adminId,
        performedByName: adminName,
        targetType: 'ticket',
        targetId: ticketId,
        targetName: `Ticket from ${tenantName}`,
        metadata: { resolvedAt },
      })
    )
  }
)

// ── replyToTicket ─────────────────────────────────────────────────────────────

interface ReplyTicketPayload {
  ticketId: string
  message: TicketMessage
}

export const replyToTicket = createAsyncThunk<void, ReplyTicketPayload, { state: RootState }>(
  'support/reply',
  async ({ ticketId, message }, { dispatch }) => {
    dispatch(addMessage({ ticketId, message }))
    dispatch(updateTicketStatus({ id: ticketId, status: 'in_progress', updatedAt: message.createdAt }))
  }
)

// ── assignTicketWithLog ───────────────────────────────────────────────────────

interface AssignTicketPayload {
  ticketId: string
  assignedTo: string
  assignedToName: string
  adminId: string
  adminName: string
  tenantName: string
}

export const assignTicketWithLog = createAsyncThunk<void, AssignTicketPayload, { state: RootState }>(
  'support/assignTicket',
  async ({ ticketId, assignedTo, assignedToName, adminId, adminName, tenantName }, { dispatch }) => {
    dispatch(assignTicket({ id: ticketId, assignedTo, assignedToName }))

    dispatch(
      logAction({
        action: 'support.ticket_assigned',
        performedBy: adminId,
        performedByName: adminName,
        targetType: 'ticket',
        targetId: ticketId,
        targetName: `Ticket from ${tenantName}`,
        metadata: { assignedTo, assignedToName },
      })
    )
  }
)

// ── changeTicketPriority ──────────────────────────────────────────────────────

interface EscalatePayload {
  ticketId: string
  priority: SupportTicket['priority']
  adminId: string
  adminName: string
}

export const escalateTicket = createAsyncThunk<void, EscalatePayload, { state: RootState }>(
  'support/escalate',
  async ({ ticketId, priority, adminId, adminName }, { dispatch }) => {
    dispatch(escalatePriority({ id: ticketId, priority }))

    dispatch(
      logAction({
        action: 'support.ticket_escalated',
        performedBy: adminId,
        performedByName: adminName,
        targetType: 'ticket',
        targetId: ticketId,
        metadata: { priority },
      })
    )
  }
)
