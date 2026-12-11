import axios from 'axios'
import { getToken, removeToken } from '../auth/tokenStorage'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  headers: { Accept: 'application/json' },
})

apiClient.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && getToken()) {
      const requestUrl = error.config?.url ?? ''
      if (!requestUrl.startsWith('/auth/login')) {
        const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`
        removeToken()
        window.dispatchEvent(new CustomEvent('tripmate:session-expired', { detail: { returnTo } }))
      }
    }
    return Promise.reject(error)
  },
)
