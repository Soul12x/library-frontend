import api from '../api/api'
import type { PrestamoRequest, PrestamoResponse } from '../types/loan'

export const createLoan = async (data: PrestamoRequest): Promise<PrestamoResponse> => {
  const response = await api.post<PrestamoResponse>('/prestamos', data)
  return response.data
}

export const getLoansByUserId = async (usuarioId: number): Promise<PrestamoResponse[]> => {
  const response = await api.get<PrestamoResponse[]>(`/prestamos/usuario/${usuarioId}`)
  return response.data
}

export const getLoansByBookId = async (libroId: number): Promise<PrestamoResponse[]> => {
  const response = await api.get<PrestamoResponse[]>(`/prestamos/libro/${libroId}`)
  return response.data
}

export const returnLoan = async (id: number): Promise<PrestamoResponse> => {
  const response = await api.patch<PrestamoResponse>(`/prestamos/${id}/devolver`)
  return response.data
}
