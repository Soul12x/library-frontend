import api from '../api/api'
import type { UsuarioRequest, UsuarioResponse } from '../types/user'

export const getUsers = async (): Promise<UsuarioResponse[]> => {
  const response = await api.get<UsuarioResponse[]>('/usuarios')
  return response.data
}

export const createUser = async (data: UsuarioRequest): Promise<UsuarioResponse> => {
  const response = await api.post<UsuarioResponse>('/usuarios', data)
  return response.data
}

export const updateUser = async (id: number, data: UsuarioRequest): Promise<UsuarioResponse> => {
  const response = await api.put<UsuarioResponse>(`/usuarios/${id}`, data)
  return response.data
}

export const deleteUser = async (id: number): Promise<void> => {
  await api.delete(`/usuarios/${id}`)
}
