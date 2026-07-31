import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { createUser, deleteUser, getUsers, updateUser } from '../../services/userService'
import type { UsuarioRequest, UsuarioResponse } from '../../types/user'
import { getApiError } from '../../utils/apiError'

const initialFormData: UsuarioRequest = {
  nombre: '',
  apellido: '',
  email: '',
  fechaNacimiento: '',
}

function UsersPage() {
  const [users, setUsers] = useState<UsuarioResponse[]>([])
  const [formData, setFormData] = useState<UsuarioRequest>(initialFormData)
  const [editFormData, setEditFormData] = useState<UsuarioRequest>(initialFormData)
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [editingUser, setEditingUser] = useState<UsuarioResponse | null>(null)
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null)
  const [generalError, setGeneralError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [editGeneralError, setEditGeneralError] = useState('')
  const [editFieldErrors, setEditFieldErrors] = useState<Record<string, string>>({})
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await getUsers()
        setUsers(data)
      } catch (error: unknown) {
        const errorDetails = getApiError(error)
        setGeneralError(errorDetails.message)
      } finally {
        setIsLoading(false)
      }
    }

    void loadUsers()
  }, [])

  useEffect(() => {
    if (!successMessage) {
      return undefined
    }

    const timeoutId = window.setTimeout(() => setSuccessMessage(''), 4000)
    return () => window.clearTimeout(timeoutId)
  }, [successMessage])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target

    setFormData((currentData) => ({ ...currentData, [name]: value }))
    setFieldErrors((currentErrors) => {
      const updatedErrors = { ...currentErrors }
      delete updatedErrors[name]
      return updatedErrors
    })
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsCreating(true)
    setGeneralError('')
    setFieldErrors({})

    try {
      const createdUser = await createUser(formData)
      setUsers((currentUsers) => [...currentUsers, createdUser])
      setFormData(initialFormData)
      setSuccessMessage('Usuario creado correctamente.')
    } catch (error: unknown) {
      const errorDetails = getApiError(error)
      setFieldErrors(errorDetails.fieldErrors)
      if (Object.keys(errorDetails.fieldErrors).length === 0) {
        setGeneralError(errorDetails.message)
      }
    } finally {
      setIsCreating(false)
    }
  }

  const handleEdit = (user: UsuarioResponse) => {
    setEditingUser(user)
    setEditFormData({
      nombre: user.nombre,
      apellido: user.apellido,
      email: user.email,
      fechaNacimiento: user.fechaNacimiento,
    })
    setEditGeneralError('')
    setEditFieldErrors({})
  }

  const handleCancelEdit = () => {
    setEditingUser(null)
    setEditFormData(initialFormData)
    setEditGeneralError('')
    setEditFieldErrors({})
  }

  const handleEditChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target

    setEditFormData((currentData) => ({ ...currentData, [name]: value }))
    setEditFieldErrors((currentErrors) => {
      const updatedErrors = { ...currentErrors }
      delete updatedErrors[name]
      return updatedErrors
    })
  }

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!editingUser) {
      return
    }

    setIsUpdating(true)
    setEditGeneralError('')
    setEditFieldErrors({})

    try {
      const updatedUser = await updateUser(editingUser.id, editFormData)
      setUsers((currentUsers) => currentUsers.map((user) => (user.id === updatedUser.id ? updatedUser : user)))
      handleCancelEdit()
      setSuccessMessage('Usuario actualizado correctamente.')
    } catch (error: unknown) {
      const errorDetails = getApiError(error)
      setEditFieldErrors(errorDetails.fieldErrors)
      if (Object.keys(errorDetails.fieldErrors).length === 0) {
        setEditGeneralError(errorDetails.message)
      }
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDelete = async (user: UsuarioResponse) => {
    if (deletingUserId === user.id || isCreating || isUpdating) {
      return
    }

    const fullName = `${user.nombre} ${user.apellido}`
    const isConfirmed = window.confirm(`¿Deseas eliminar al usuario ${fullName}?`)

    if (!isConfirmed) {
      return
    }

    setDeletingUserId(user.id)
    setGeneralError('')

    try {
      await deleteUser(user.id)
      setUsers((currentUsers) => currentUsers.filter((currentUser) => currentUser.id !== user.id))
      setSuccessMessage('Usuario eliminado correctamente.')

      if (editingUser?.id === user.id) {
        handleCancelEdit()
      }
    } catch (error: unknown) {
      const errorDetails = getApiError(error)
      setGeneralError(errorDetails.message)
    } finally {
      setDeletingUserId(null)
    }
  }

  return (
    <main className="page-container users-page">
      {successMessage && (
        <p className="success-toast" role="status">
          {successMessage}
        </p>
      )}

      <section className="content-section" aria-labelledby="user-form-title">
        <div className="section-heading">
          <h2 id="user-form-title">Crear usuario</h2>
          <p>Registra los datos de un nuevo usuario de la biblioteca.</p>
        </div>

        {generalError && (
          <p className="message message-error" role="alert">
            {generalError}
          </p>
        )}

        <form className="user-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="nombre">Nombre</label>
            <input id="nombre" name="nombre" value={formData.nombre} onChange={handleChange} required />
            {fieldErrors.nombre && <span className="field-error">{fieldErrors.nombre}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="apellido">Apellido</label>
            <input id="apellido" name="apellido" value={formData.apellido} onChange={handleChange} required />
            {fieldErrors.apellido && <span className="field-error">{fieldErrors.apellido}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="email">Correo electrónico</label>
            <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />
            {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="fechaNacimiento">Fecha de nacimiento</label>
            <input id="fechaNacimiento" name="fechaNacimiento" type="date" value={formData.fechaNacimiento} onChange={handleChange} required />
            {fieldErrors.fechaNacimiento && <span className="field-error">{fieldErrors.fechaNacimiento}</span>}
          </div>

          <div className="form-actions">
            <button type="submit" disabled={isCreating}>
              {isCreating ? 'Creando usuario...' : 'Crear usuario'}
            </button>
          </div>
        </form>
      </section>

      <section className="content-section" aria-labelledby="users-list-title">
        <div className="section-heading">
          <h2 id="users-list-title">Usuarios registrados</h2>
          <p>Consulta los usuarios disponibles en el sistema.</p>
        </div>

        {isLoading ? (
          <p className="message message-loading" role="status">Cargando usuarios...</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Apellido</th>
                  <th>Email</th>
                  <th>Fecha de nacimiento</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="empty-state">No hay usuarios registrados.</td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.nombre}</td>
                      <td>{user.apellido}</td>
                      <td>{user.email}</td>
                      <td>{user.fechaNacimiento}</td>
                      <td>
                        <div className="action-buttons">
                          <button type="button" className="button-secondary" onClick={() => handleEdit(user)} disabled={isCreating || isUpdating || deletingUserId !== null}>
                            Editar
                          </button>
                          <button type="button" className="button-danger" onClick={() => void handleDelete(user)} disabled={isCreating || isUpdating || deletingUserId === user.id}>
                            {deletingUserId === user.id ? 'Eliminando...' : 'Eliminar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editingUser && (
        <div className="modal-backdrop">
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="edit-user-title">
            <div className="section-heading">
              <h2 id="edit-user-title">Editar usuario</h2>
              <p>Actualiza los datos de {editingUser.nombre} {editingUser.apellido}.</p>
            </div>

            {editGeneralError && (
              <p className="message message-error" role="alert">
                {editGeneralError}
              </p>
            )}

            <form className="user-form" onSubmit={handleUpdate}>
              <div className="form-field">
                <label htmlFor="edit-nombre">Nombre</label>
                <input id="edit-nombre" name="nombre" value={editFormData.nombre} onChange={handleEditChange} required />
                {editFieldErrors.nombre && <span className="field-error">{editFieldErrors.nombre}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="edit-apellido">Apellido</label>
                <input id="edit-apellido" name="apellido" value={editFormData.apellido} onChange={handleEditChange} required />
                {editFieldErrors.apellido && <span className="field-error">{editFieldErrors.apellido}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="edit-email">Correo electrónico</label>
                <input id="edit-email" name="email" type="email" value={editFormData.email} onChange={handleEditChange} required />
                {editFieldErrors.email && <span className="field-error">{editFieldErrors.email}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="edit-fechaNacimiento">Fecha de nacimiento</label>
                <input id="edit-fechaNacimiento" name="fechaNacimiento" type="date" value={editFormData.fechaNacimiento} onChange={handleEditChange} required />
                {editFieldErrors.fechaNacimiento && <span className="field-error">{editFieldErrors.fechaNacimiento}</span>}
              </div>

              <div className="form-actions">
                <button type="submit" disabled={isUpdating}>
                  {isUpdating ? 'Guardando cambios...' : 'Guardar cambios'}
                </button>
                <button type="button" className="button-secondary" onClick={handleCancelEdit} disabled={isUpdating}>
                  Cancelar
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}

export default UsersPage
