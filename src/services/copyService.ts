import api from '../api/api'
import type { EjemplarDetalleResponse, EjemplarRequest, EjemplarResponse } from '../types/copy'

export const createCopy = async (libroId: number, data: EjemplarRequest): Promise<EjemplarResponse> => {
  const response = await api.post<EjemplarResponse>(`/libros/${libroId}/ejemplares`, data)
  return response.data
}

export const getCopyById = async (id: number): Promise<EjemplarResponse> => {
  const response = await api.get<EjemplarResponse>(`/ejemplares/${id}`)
  return response.data
}

export const getAvailableCopiesByBookId = async (libroId: number): Promise<EjemplarResponse[]> => {
  const response = await api.get<EjemplarResponse[]>(`/libros/${libroId}/ejemplares/disponibles`)
  return response.data
}

export const getAvailableCopiesByIsbn = async (isbn: string): Promise<EjemplarResponse[]> => {
  const response = await api.get<EjemplarResponse[]>(`/libros/isbn/${isbn}/ejemplares/disponibles`)
  return response.data
}

export const getCopiesByBookId = async (libroId: number): Promise<EjemplarDetalleResponse[]> => {
  const response = await api.get<EjemplarDetalleResponse[]>(`/libros/${libroId}/ejemplares`)
  return response.data
}

export const deleteCopy = async (id: number): Promise<void> => {
  await api.delete(`/ejemplares/${id}`)
}
