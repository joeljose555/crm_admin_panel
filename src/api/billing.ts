import apiClient from './client'
import type { Invoice, SubscriptionPlan } from '@/types/admin'

export const billingApi = {
  fetchInvoices: (tenantId?: string) => {
    const params = tenantId ? { tenantId } : {}
    return apiClient.get<Invoice[]>('/invoices', { params }).then((r) => r.data)
  },

  fetchInvoiceById: (id: string) =>
    apiClient.get<Invoice>(`/invoices/${id}`).then((r) => r.data),

  createInvoice: (data: Omit<Invoice, 'id' | 'invoiceNumber'>) =>
    apiClient.post<Invoice>('/invoices', data).then((r) => r.data),

  markPaid: (id: string) =>
    apiClient.post<Invoice>(`/invoices/${id}/pay`).then((r) => r.data),

  voidInvoice: (id: string) =>
    apiClient.post<Invoice>(`/invoices/${id}/void`).then((r) => r.data),

  fetchPlans: () =>
    apiClient.get<SubscriptionPlan[]>('/plans').then((r) => r.data),

  createPlan: (data: Omit<SubscriptionPlan, 'id'>) =>
    apiClient.post<SubscriptionPlan>('/plans', data).then((r) => r.data),

  updatePlan: (id: string, data: Partial<SubscriptionPlan>) =>
    apiClient.patch<SubscriptionPlan>(`/plans/${id}`, data).then((r) => r.data),

  archivePlan: (id: string) =>
    apiClient.post(`/plans/${id}/archive`).then((r) => r.data),
}
