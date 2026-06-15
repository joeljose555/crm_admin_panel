import apiClient from './client'
import type { SupportTicket, TicketMessage } from '@/types/admin'

export const supportApi = {
  fetchTickets: (tenantId?: string) => {
    const params = tenantId ? { tenantId } : {}
    return apiClient.get<SupportTicket[]>('/tickets', { params }).then((r) => r.data)
  },

  fetchTicketById: (id: string) =>
    apiClient.get<SupportTicket>(`/tickets/${id}`).then((r) => r.data),

  createTicket: (data: Omit<SupportTicket, 'id' | 'messages' | 'createdAt' | 'updatedAt'>) =>
    apiClient.post<SupportTicket>('/tickets', data).then((r) => r.data),

  updateStatus: (id: string, status: SupportTicket['status']) =>
    apiClient.patch(`/tickets/${id}/status`, { status }).then((r) => r.data),

  assign: (id: string, assignedTo: string) =>
    apiClient.patch(`/tickets/${id}/assign`, { assignedTo }).then((r) => r.data),

  addMessage: (id: string, message: Omit<TicketMessage, 'id' | 'createdAt'>) =>
    apiClient.post<TicketMessage>(`/tickets/${id}/messages`, message).then((r) => r.data),

  escalate: (id: string, priority: SupportTicket['priority']) =>
    apiClient.patch(`/tickets/${id}/priority`, { priority }).then((r) => r.data),
}
