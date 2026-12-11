import { apiClient } from './client'
import type { Invitation, TripRole } from '../types/api'

export const invitationsApi = {
  invite: async (tripId: number, email: string, role: TripRole) =>
    (await apiClient.post<Invitation>(`/api/trips/${tripId}/invitations`, { email, role })).data,
  lookup: async (token: string) =>
    (await apiClient.get<Invitation>('/api/invitations/lookup', { params: { token } })).data,
  accept: async (tripId: number, token: string) =>
    (
      await apiClient.post<Invitation>(`/api/trips/${tripId}/invitations/accept`, null, {
        params: { token },
      })
    ).data,
  reject: async (tripId: number, token: string) =>
    (
      await apiClient.post<Invitation>(`/api/trips/${tripId}/invitations/reject`, null, {
        params: { token },
      })
    ).data,
}
