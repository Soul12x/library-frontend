import api from '../api/api'
import type { LibroRequest, LibroResponse } from '../types/book'

export const getBooks = async (): Promise<LibroResponse[]> => {
  const response = await api.get<LibroResponse[]>('/libros')
  return response.data
}

export const createBook = async (data: LibroRequest): Promise<LibroResponse> => {
  const response = await api.post<LibroResponse>('/libros', data)
  return response.data
}

export const updateBook = async (id: number, data: LibroRequest): Promise<LibroResponse> => {
  const response = await api.put<LibroResponse>(`/libros/${id}`, data)
  return response.data
}

export const deleteBook = async (id: number): Promise<void> => {
  await api.delete(`/libros/${id}`)
}
