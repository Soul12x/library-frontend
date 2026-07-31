export interface PrestamoRequest {
  usuarioId: number
  ejemplarId: number
  fechaPrestamo: string
  fechaDevolucion: string
}

export interface PrestamoUsuario {
  id: number
  nombre: string
  apellido: string
}

export interface PrestamoEjemplar {
  id: number
  codigoInventario: string
}

export interface PrestamoLibro {
  id: number
  titulo: string
  isbn: string
}

export type EstadoPrestamo = 'ACTIVO' | 'VENCIDO' | 'DEVUELTO'

export interface PrestamoResponse {
  id: number
  usuario: PrestamoUsuario
  ejemplar: PrestamoEjemplar
  libro: PrestamoLibro
  fechaPrestamo: string
  fechaDevolucion: string
  fechaEntrega: string | null
  estadoPrestamo: EstadoPrestamo
}
