import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { SupportTicket, TicketMessage } from '@/types/admin'

interface SupportState {
  tickets: SupportTicket[]
  loading: boolean
}

const initialState: SupportState = {
  tickets: [],
  loading: false,
}

const supportSlice = createSlice({
  name: 'support',
  initialState,
  reducers: {
    // ── Initialization ────────────────────────────────────────────────────────
    setTickets(state, action: PayloadAction<SupportTicket[]>) {
      state.tickets = action.payload
    },

    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload
    },

    // ── Ticket management ─────────────────────────────────────────────────────
    addTicket(state, action: PayloadAction<SupportTicket>) {
      state.tickets.unshift(action.payload)
    },

    updateTicketStatus(
      state,
      action: PayloadAction<{ id: string; status: SupportTicket['status']; updatedAt: string }>
    ) {
      const { id, status, updatedAt } = action.payload
      const idx = state.tickets.findIndex((t) => t.id === id)
      if (idx !== -1) {
        state.tickets[idx].status = status
        state.tickets[idx].updatedAt = updatedAt
      }
    },

    assignTicket(
      state,
      action: PayloadAction<{ id: string; assignedTo: string; assignedToName: string }>
    ) {
      const { id, assignedTo, assignedToName } = action.payload
      const idx = state.tickets.findIndex((t) => t.id === id)
      if (idx !== -1) {
        state.tickets[idx].assignedTo = assignedTo
        state.tickets[idx].assignedToName = assignedToName
      }
    },

    addMessage(
      state,
      action: PayloadAction<{ ticketId: string; message: TicketMessage }>
    ) {
      const { ticketId, message } = action.payload
      const idx = state.tickets.findIndex((t) => t.id === ticketId)
      if (idx !== -1) {
        state.tickets[idx].messages.push(message)
        state.tickets[idx].updatedAt = message.createdAt
      }
    },

    closeTicket(
      state,
      action: PayloadAction<{ id: string; resolvedAt: string }>
    ) {
      const { id, resolvedAt } = action.payload
      const idx = state.tickets.findIndex((t) => t.id === id)
      if (idx !== -1) {
        state.tickets[idx].status = 'resolved'
        state.tickets[idx].resolvedAt = resolvedAt
        state.tickets[idx].updatedAt = resolvedAt
      }
    },

    escalatePriority(
      state,
      action: PayloadAction<{ id: string; priority: SupportTicket['priority'] }>
    ) {
      const { id, priority } = action.payload
      const idx = state.tickets.findIndex((t) => t.id === id)
      if (idx !== -1) {
        state.tickets[idx].priority = priority
      }
    },
  },
})

export const {
  setTickets,
  setLoading,
  addTicket,
  updateTicketStatus,
  assignTicket,
  addMessage,
  closeTicket,
  escalatePriority,
} = supportSlice.actions

export default supportSlice.reducer
