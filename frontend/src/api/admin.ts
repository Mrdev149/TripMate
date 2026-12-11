import { apiClient } from './client'
import type { AccountStatus, UserProfile } from '../types/api'

export interface AdminUserInput {
  fullName: string
  email: string
}

export const adminApi = {
  listUsers: async () => (await apiClient.get<UserProfile[]>('/api/admin/users')).data,
  getUser: async (id: number) => (await apiClient.get<UserProfile>(`/api/admin/users/${id}`)).data,
  updateUser: async (id: number, input: AdminUserInput) =>
    (await apiClient.patch<UserProfile>(`/api/admin/users/${id}`, input)).data,
  updateStatus: async (id: number, status: AccountStatus) =>
    (await apiClient.patch<UserProfile>(`/api/admin/users/${id}/status`, { status })).data,
  resetPassword: async (id: number, newPassword: string) =>
    apiClient.patch(`/api/admin/users/${id}/reset-password`, { newPassword }),
  remove: async (id: number) => apiClient.delete(`/api/admin/users/${id}`),
}
