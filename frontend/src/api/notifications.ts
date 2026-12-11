import { apiClient } from './client'
import type { NotificationItem } from '../types/api'

export const notificationsApi = {
  list: async () => (await apiClient.get<NotificationItem[]>('/api/notifications')).data,
  markRead: async (id: number) =>
    (await apiClient.patch<NotificationItem>(`/api/notifications/${id}/read`)).data,
}
