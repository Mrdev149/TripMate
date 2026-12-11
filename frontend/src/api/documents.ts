import { apiClient } from './client'
import type { TripDocument } from '../types/api'

export const documentsApi = {
  list: async (tripId: number) =>
    (await apiClient.get<TripDocument[]>(`/api/trips/${tripId}/documents`)).data,
  upload: async (tripId: number, file: File, onUploadProgress?: (percent: number) => void) => {
    const formData = new FormData()
    formData.append('file', file)
    return (
      await apiClient.post<TripDocument>(`/api/trips/${tripId}/documents`, formData, {
        onUploadProgress: (event) => {
          if (event.total) onUploadProgress?.(Math.round((event.loaded * 100) / event.total))
        },
      })
    ).data
  },
  download: async (tripId: number, documentId: number) =>
    (
      await apiClient.get<Blob>(`/api/trips/${tripId}/documents/${documentId}/download`, {
        responseType: 'blob',
      })
    ).data,
  remove: async (tripId: number, documentId: number) =>
    apiClient.delete(`/api/trips/${tripId}/documents/${documentId}`),
}
