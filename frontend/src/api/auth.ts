import { apiClient } from './client'
import type { AuthResponse, UserProfile } from '../types/api'

export const authApi = {
  login: async (email: string, password: string) =>
    (await apiClient.post<AuthResponse>('/auth/login', { email, password })).data,
  register: async (fullName: string, email: string, password: string) =>
    (await apiClient.post<UserProfile>('/auth/register', { fullName, email, password })).data,
  currentUser: async () => (await apiClient.get<UserProfile>('/auth/me')).data,
  changePassword: async (currentPassword: string, newPassword: string) =>
    apiClient.patch('/auth/change-password', { currentPassword, newPassword }),
}
