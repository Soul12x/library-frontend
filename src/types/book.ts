export interface LibroRequest {
  titulo: string
  isbn: string
  edicion: string
  fechaPublicacion: string
  autor: string
}

export interface LibroResponse extends LibroRequest {
  id: number
}
