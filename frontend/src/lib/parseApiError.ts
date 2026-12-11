import axios from 'axios'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import type { ApiErrorResponse, ParsedApiError } from '../types/api'

export function parseApiError(error: unknown): ParsedApiError {
  if (!axios.isAxiosError<ApiErrorResponse | string>(error)) {
    return {
      message: error instanceof Error ? error.message : 'Something went wrong.',
      fieldErrors: {},
    }
  }

  const data = error.response?.data
  if (typeof data === 'string') return { message: data, fieldErrors: {} }
  if (!data || typeof data !== 'object') {
    return {
      message: error.message || 'Unable to reach TripMate. Check your connection.',
      fieldErrors: {},
    }
  }

  return {
    message: data.message || data.error || 'The request could not be completed.',
    fieldErrors: data.validationErrors || {},
  }
}

export function applyApiFieldErrors<TValues extends FieldValues>(
  fieldErrors: Record<string, string>,
  setError: UseFormSetError<TValues>,
) {
  Object.entries(fieldErrors).forEach(([field, message]) => {
    setError(field as Path<TValues>, { type: 'server', message })
  })
}
