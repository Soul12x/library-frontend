import axios from 'axios'
import type { ApiError } from '../types/apiError'

export interface ApiErrorDetails {
  message: string
  fieldErrors: Record<string, string>
}

export const getApiError = (error: unknown): ApiErrorDetails => {
  if (axios.isAxiosError<ApiError>(error)) {
    const apiError = error.response?.data

    return {
      message: apiError?.message ?? 'No fue posible comunicarse con el servidor.',
      fieldErrors: apiError?.validationErrors ?? {},
    }
  }

  return {
    message: 'Ocurrió un error inesperado. Intenta nuevamente.',
    fieldErrors: {},
  }
}
