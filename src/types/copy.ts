export interface EjemplarRequest {
  codigoInventario: string
}

export interface EjemplarResponse {
  id: number
  codigoInventario: string
  libroId: number
}

export interface EjemplarDetalleResponse {
  id: number
  codigoInventario: string
  libroId: number
  disponible: boolean
}
