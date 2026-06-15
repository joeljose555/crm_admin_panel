import apiClient from './client'
import type { CarWashTenant, TenantConfig } from '@/types/admin'

export const tenantsApi = {
  fetchAll: () => apiClient.get<CarWashTenant[]>('/tenants').then((r) => r.data),

  fetchById: (id: string) => apiClient.get<CarWashTenant>(`/tenants/${id}`).then((r) => r.data),

  create: (data: Omit<CarWashTenant, 'id'>) =>
    apiClient.post<CarWashTenant>('/tenants', data).then((r) => r.data),

  update: (id: string, data: Partial<CarWashTenant>) =>
    apiClient.patch<CarWashTenant>(`/tenants/${id}`, data).then((r) => r.data),

  suspend: (id: string, reason: string) =>
    apiClient.post(`/tenants/${id}/suspend`, { reason }).then((r) => r.data),

  reactivate: (id: string) =>
    apiClient.post(`/tenants/${id}/reactivate`).then((r) => r.data),

  delete: (id: string) =>
    apiClient.delete(`/tenants/${id}`).then((r) => r.data),

  fetchStats: (id: string) =>
    apiClient.get(`/tenants/${id}/stats`).then((r) => r.data),

  updateConfig: (id: string, config: Partial<TenantConfig>) =>
    apiClient.patch(`/tenants/${id}/config`, config).then((r) => r.data),
}
