export interface UsuarioRequest {
  nombre: string
  apellido: string
  email: string
  fechaNacimiento: string
}

export interface UsuarioResponse extends UsuarioRequest {
  id: number
}
