import { apiClient } from './client'
import type { Activity, Itinerary } from '../types/api'

export interface ItineraryInput {
  date: string
  note: string
}

export interface ActivityInput {
  title: string
  description: string
  location: string
  startTime: string
  endTime: string
  estimatedCost: number
  displayOrder: number
}

const base = (tripId: number) => `/api/trips/${tripId}/itineraries`

export const itinerariesApi = {
  list: async (tripId: number) => (await apiClient.get<Itinerary[]>(base(tripId))).data,
  create: async (tripId: number, input: ItineraryInput) =>
    (await apiClient.post<Itinerary>(base(tripId), input)).data,
  update: async (tripId: number, itineraryId: number, input: ItineraryInput) =>
    (await apiClient.put<Itinerary>(`${base(tripId)}/${itineraryId}`, input)).data,
  remove: async (tripId: number, itineraryId: number) =>
    apiClient.delete(`${base(tripId)}/${itineraryId}`),
  createActivity: async (tripId: number, itineraryId: number, input: ActivityInput) =>
    (await apiClient.post<Activity>(`${base(tripId)}/${itineraryId}/activities`, input)).data,
  updateActivity: async (
    tripId: number,
    itineraryId: number,
    activityId: number,
    input: ActivityInput,
  ) =>
    (
      await apiClient.put<Activity>(
        `${base(tripId)}/${itineraryId}/activities/${activityId}`,
        input,
      )
    ).data,
  removeActivity: async (tripId: number, itineraryId: number, activityId: number) =>
    apiClient.delete(`${base(tripId)}/${itineraryId}/activities/${activityId}`),
}
