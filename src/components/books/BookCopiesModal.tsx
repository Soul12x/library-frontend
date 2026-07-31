import { useEffect, useState, type FormEvent } from 'react'
import { createCopy, deleteCopy, getCopiesByBookId } from '../../services/copyService'
import type { EjemplarDetalleResponse } from '../../types/copy'
import type { LibroResponse } from '../../types/book'
import { getApiError } from '../../utils/apiError'

interface BookCopiesModalProps {
  book: LibroResponse
  onClose: () => void
}

function BookCopiesModal({ book, onClose }: BookCopiesModalProps) {
  const [codigoInventario, setCodigoInventario] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const [createFieldErrors, setCreateFieldErrors] = useState<Record<string, string>>({})
  const [createSuccessMessage, setCreateSuccessMessage] = useState('')

  const [copiesByBook, setCopiesByBook] = useState<EjemplarDetalleResponse[]>([])
  const [isLoadingCopies, setIsLoadingCopies] = useState(false)
  const [copiesError, setCopiesError] = useState('')
  const [hasLoadedCopies, setHasLoadedCopies] = useState(false)
  const [copiesRefreshKey, setCopiesRefreshKey] = useState(0)
  const [deletingCopyId, setDeletingCopyId] = useState<number | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [deleteSuccessMessage, setDeleteSuccessMessage] = useState('')

  useEffect(() => {
    let isModalOpen = true

    const loadCopiesByBook = async () => {
      setIsLoadingCopies(true)
      setCopiesError('')

      try {
        const copies = await getCopiesByBookId(book.id)
        if (isModalOpen) {
          setCopiesByBook(copies)
          setHasLoadedCopies(true)
        }
      } catch (error: unknown) {
        if (isModalOpen) {
          const errorDetails = getApiError(error)
          setCopiesError(errorDetails.message)
          setHasLoadedCopies(true)
        }
      } finally {
        if (isModalOpen) {
          setIsLoadingCopies(false)
        }
      }
    }

    void loadCopiesByBook()

    return () => {
      isModalOpen = false
    }
  }, [book.id, copiesRefreshKey])

  const handleCreateCopy = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedCode = codigoInventario.trim()

    if (!trimmedCode) {
      setCreateFieldErrors({ codigoInventario: 'El código de inventario es obligatorio.' })
      return
    }

    setIsCreating(true)
    setCreateError('')
    setCreateFieldErrors({})
    setCreateSuccessMessage('')

    try {
      await createCopy(book.id, { codigoInventario: trimmedCode })
      setCodigoInventario('')
      setCreateSuccessMessage('Ejemplar creado correctamente.')
      setCopiesRefreshKey((currentKey) => currentKey + 1)
    } catch (error: unknown) {
      const errorDetails = getApiError(error)
      setCreateFieldErrors(errorDetails.fieldErrors)
      if (Object.keys(errorDetails.fieldErrors).length === 0) {
        setCreateError(errorDetails.message)
      }
    } finally {
      setIsCreating(false)
    }
  }

  const handleDeleteCopy = async (copy: EjemplarDetalleResponse) => {
    if (deletingCopyId !== null) {
      return
    }

    const isConfirmed = window.confirm(`¿Deseas eliminar el ejemplar ${copy.codigoInventario}?`)

    if (!isConfirmed) {
      return
    }

    setDeletingCopyId(copy.id)
    setDeleteError('')
    setDeleteSuccessMessage('')

    try {
      await deleteCopy(copy.id)
      setDeleteSuccessMessage('Ejemplar eliminado correctamente.')
      setCopiesRefreshKey((currentKey) => currentKey + 1)
    } catch (error: unknown) {
      const errorDetails = getApiError(error)
      setDeleteError(errorDetails.message)
    } finally {
      setDeletingCopyId(null)
    }
  }

  return (
    <div className="modal-backdrop">
      <section className="modal copies-modal" role="dialog" aria-modal="true" aria-labelledby="copies-modal-title">
        <div className="modal-header">
          <div className="section-heading">
            <h2 id="copies-modal-title">Administrar ejemplares</h2>
            <p>{book.titulo}</p>
            <p>ISBN: {book.isbn} · ID del libro: {book.id}</p>
          </div>
          <button type="button" className="button-secondary modal-close-button" onClick={onClose} disabled={isCreating}>
            Cerrar
          </button>
        </div>

        <section className="copies-section" aria-labelledby="create-copy-title">
          <h3 id="create-copy-title">Crear ejemplar</h3>

          {createSuccessMessage && <p className="message message-success" role="status">{createSuccessMessage}</p>}
          {createError && <p className="message message-error" role="alert">{createError}</p>}

          <form className="user-form" onSubmit={handleCreateCopy}>
            <div className="form-field">
              <label htmlFor="codigoInventario">Código de inventario</label>
              <input id="codigoInventario" name="codigoInventario" value={codigoInventario} onChange={(event) => {
                setCodigoInventario(event.target.value)
                setCreateFieldErrors({})
              }} required />
              {createFieldErrors.codigoInventario && <span className="field-error">{createFieldErrors.codigoInventario}</span>}
            </div>
            <div className="form-actions">
              <button type="submit" disabled={isCreating}>
                {isCreating ? 'Creando...' : 'Crear ejemplar'}
              </button>
            </div>
          </form>
        </section>

        <section className="copies-section" aria-labelledby="copies-by-book-title">
          <div className="copies-section-heading">
            <h3 id="copies-by-book-title">Ejemplares del libro</h3>
            <button type="button" onClick={() => setCopiesRefreshKey((currentKey) => currentKey + 1)} disabled={isLoadingCopies}>
              {isLoadingCopies ? 'Consultando...' : 'Recargar'}
            </button>
          </div>

          {deleteSuccessMessage && <p className="message message-success" role="status">{deleteSuccessMessage}</p>}
          {deleteError && <p className="message message-error" role="alert">{deleteError}</p>}
          {copiesError && <p className="message message-error" role="alert">{copiesError}</p>}
          {isLoadingCopies && <p className="message message-loading" role="status">Consultando ejemplares...</p>}
          {hasLoadedCopies && !isLoadingCopies && !copiesError && (
            copiesByBook.length === 0 ? (
              <p className="empty-state">No hay ejemplares registrados para este libro.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Código de inventario</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {copiesByBook.map((copy) => (
                      <tr key={copy.id}>
                        <td>{copy.id}</td>
                        <td>{copy.codigoInventario}</td>
                        <td>
                          <span className={`copy-status ${copy.disponible ? 'copy-status-available' : 'copy-status-loaned'}`}>
                            {copy.disponible ? 'Disponible' : 'Prestado'}
                          </span>
                        </td>
                        <td>
                          <button type="button" className="button-danger" onClick={() => void handleDeleteCopy(copy)} disabled={deletingCopyId === copy.id}>
                            {deletingCopyId === copy.id ? 'Eliminando...' : 'Eliminar'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </section>

      </section>
    </div>
  )
}

export default BookCopiesModal
