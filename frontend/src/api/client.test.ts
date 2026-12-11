import { AxiosError, AxiosHeaders, type AxiosAdapter, type AxiosResponse } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from './client'
import { getToken, setToken } from '../auth/tokenStorage'

describe('API client unauthorized responses', () => {
  afterEach(() => {
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it('clears the token and emits a return path for expired authenticated requests', async () => {
    const originalAdapter = apiClient.defaults.adapter
    setToken('expired-secret-token')
    const eventHandler = vi.fn()
    window.addEventListener('tripmate:session-expired', eventHandler)
    const adapter: AxiosAdapter = (config) => {
      const response: AxiosResponse = {
        data: { message: 'Unauthorized' },
        status: 401,
        statusText: 'Unauthorized',
        headers: new AxiosHeaders(),
        config,
      }
      return Promise.reject(
        new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, response),
      )
    }
    apiClient.defaults.adapter = adapter

    await expect(apiClient.get('/api/private')).rejects.toBeInstanceOf(AxiosError)

    expect(getToken()).toBeNull()
    expect(eventHandler).toHaveBeenCalledOnce()
    const expiredEvent = eventHandler.mock.calls[0][0] as CustomEvent<{ returnTo: string }>
    expect(expiredEvent.detail.returnTo).toBe('/')
    expect(expiredEvent.detail.returnTo).not.toContain('expired-secret-token')
    window.removeEventListener('tripmate:session-expired', eventHandler)
    apiClient.defaults.adapter = originalAdapter
  })
})
