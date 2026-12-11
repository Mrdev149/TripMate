import { apiClient } from './client'
import type { Trip, TripMember, TripRole } from '../types/api'

export interface TripInput {
  title: string
  description: string
  destination: string
  startDate: string
  endDate: string
}

export const tripsApi = {
  list: async () => (await apiClient.get<Trip[]>('/api/trips')).data,
  get: async (tripId: number) => (await apiClient.get<Trip>(`/api/trips/${tripId}`)).data,
  create: async (trip: TripInput) => (await apiClient.post<Trip>('/api/trips', trip)).data,
  update: async (tripId: number, trip: TripInput) =>
    (await apiClient.patch<Trip>(`/api/trips/${tripId}`, trip)).data,
  remove: async (tripId: number) => apiClient.delete(`/api/trips/${tripId}`),
  members: async (tripId: number) =>
    (await apiClient.get<TripMember[]>(`/api/trips/${tripId}/members`)).data,
  updateMemberRole: async (tripId: number, userId: number, role: TripRole) =>
    (await apiClient.patch<TripMember>(`/api/trips/${tripId}/members/${userId}/role`, { role }))
      .data,
  removeMember: async (tripId: number, userId: number) =>
    apiClient.delete(`/api/trips/${tripId}/members/${userId}`),
}
