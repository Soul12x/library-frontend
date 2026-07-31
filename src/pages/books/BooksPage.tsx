import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import BookCopiesModal from '../../components/books/BookCopiesModal'
import { createBook, deleteBook, getBooks, updateBook } from '../../services/bookService'
import type { LibroRequest, LibroResponse } from '../../types/book'
import { getApiError } from '../../utils/apiError'

const initialFormData: LibroRequest = {
  titulo: '',
  isbn: '',
  edicion: '',
  fechaPublicacion: '',
  autor: '',
}

function BooksPage() {
  const [books, setBooks] = useState<LibroResponse[]>([])
  const [formData, setFormData] = useState<LibroRequest>(initialFormData)
  const [editFormData, setEditFormData] = useState<LibroRequest>(initialFormData)
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [editingBook, setEditingBook] = useState<LibroResponse | null>(null)
  const [bookForCopies, setBookForCopies] = useState<LibroResponse | null>(null)
  const [deletingBookId, setDeletingBookId] = useState<number | null>(null)
  const [generalError, setGeneralError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [editGeneralError, setEditGeneralError] = useState('')
  const [editFieldErrors, setEditFieldErrors] = useState<Record<string, string>>({})
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    const loadBooks = async () => {
      try {
        const data = await getBooks()
        setBooks(data)
      } catch (error: unknown) {
        const errorDetails = getApiError(error)
        setGeneralError(errorDetails.message)
      } finally {
        setIsLoading(false)
      }
    }

    void loadBooks()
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
      const createdBook = await createBook(formData)
      setBooks((currentBooks) => [...currentBooks, createdBook])
      setFormData(initialFormData)
      setSuccessMessage('Libro creado correctamente.')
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

  const handleEdit = (book: LibroResponse) => {
    setBookForCopies(null)
    setEditingBook(book)
    setEditFormData({
      titulo: book.titulo,
      isbn: book.isbn,
      edicion: book.edicion,
      fechaPublicacion: book.fechaPublicacion,
      autor: book.autor,
    })
    setEditGeneralError('')
    setEditFieldErrors({})
  }

  const handleOpenCopies = (book: LibroResponse) => {
    if (editingBook) {
      return
    }

    setBookForCopies(book)
  }

  const handleCloseCopies = () => {
    setBookForCopies(null)
  }

  const handleCancelEdit = () => {
    setEditingBook(null)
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

    if (!editingBook) {
      return
    }

    setIsUpdating(true)
    setEditGeneralError('')
    setEditFieldErrors({})

    try {
      const updatedBook = await updateBook(editingBook.id, editFormData)
      setBooks((currentBooks) => currentBooks.map((book) => (book.id === updatedBook.id ? updatedBook : book)))
      handleCancelEdit()
      setSuccessMessage('Libro actualizado correctamente.')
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

  const handleDelete = async (book: LibroResponse) => {
    if (deletingBookId === book.id || isCreating || isUpdating) {
      return
    }

    const isConfirmed = window.confirm(`¿Deseas eliminar el libro ${book.titulo}?`)

    if (!isConfirmed) {
      return
    }

    setDeletingBookId(book.id)
    setGeneralError('')

    try {
      await deleteBook(book.id)
      setBooks((currentBooks) => currentBooks.filter((currentBook) => currentBook.id !== book.id))
      setSuccessMessage('Libro eliminado correctamente.')

      if (editingBook?.id === book.id) {
        handleCancelEdit()
      }
    } catch (error: unknown) {
      const errorDetails = getApiError(error)
      setGeneralError(errorDetails.message)
    } finally {
      setDeletingBookId(null)
    }
  }

  return (
    <main className="page-container books-page">
      {successMessage && (
        <p className="success-toast" role="status">
          {successMessage}
        </p>
      )}

      <section className="content-section" aria-labelledby="book-form-title">
        <div className="section-heading">
          <h2 id="book-form-title">Crear libro</h2>
          <p>Registra los datos de un nuevo libro de la biblioteca.</p>
        </div>

        {generalError && (
          <p className="message message-error" role="alert">
            {generalError}
          </p>
        )}

        <form className="user-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="titulo">Título</label>
            <input id="titulo" name="titulo" value={formData.titulo} onChange={handleChange} required />
            {fieldErrors.titulo && <span className="field-error">{fieldErrors.titulo}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="isbn">ISBN</label>
            <input id="isbn" name="isbn" type="text" value={formData.isbn} onChange={handleChange} required />
            {fieldErrors.isbn && <span className="field-error">{fieldErrors.isbn}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="edicion">Edición</label>
            <input id="edicion" name="edicion" value={formData.edicion} onChange={handleChange} required />
            {fieldErrors.edicion && <span className="field-error">{fieldErrors.edicion}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="fechaPublicacion">Fecha de publicación</label>
            <input id="fechaPublicacion" name="fechaPublicacion" type="date" value={formData.fechaPublicacion} onChange={handleChange} required />
            {fieldErrors.fechaPublicacion && <span className="field-error">{fieldErrors.fechaPublicacion}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="autor">Autor</label>
            <input id="autor" name="autor" value={formData.autor} onChange={handleChange} required />
            {fieldErrors.autor && <span className="field-error">{fieldErrors.autor}</span>}
          </div>

          <div className="form-actions">
            <button type="submit" disabled={isCreating}>
              {isCreating ? 'Creando libro...' : 'Crear libro'}
            </button>
          </div>
        </form>
      </section>

      <section className="content-section" aria-labelledby="books-list-title">
        <div className="section-heading">
          <h2 id="books-list-title">Libros registrados</h2>
          <p>Consulta los libros disponibles en el sistema.</p>
        </div>

        {isLoading ? (
          <p className="message message-loading" role="status">Cargando libros...</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Título</th>
                  <th>ISBN</th>
                  <th>Edición</th>
                  <th>Fecha de publicación</th>
                  <th>Autor</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {books.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="empty-state">No hay libros registrados.</td>
                  </tr>
                ) : (
                  books.map((book) => (
                    <tr key={book.id}>
                      <td>{book.id}</td>
                      <td>{book.titulo}</td>
                      <td>{book.isbn}</td>
                      <td>{book.edicion}</td>
                      <td>{book.fechaPublicacion}</td>
                      <td>{book.autor}</td>
                      <td>
                        <div className="action-buttons">
                          <button type="button" className="button-secondary" onClick={() => handleEdit(book)} disabled={isCreating || isUpdating || deletingBookId !== null || bookForCopies !== null}>
                            Editar
                          </button>
                          <button type="button" className="button-secondary" onClick={() => handleOpenCopies(book)} disabled={isCreating || isUpdating || deletingBookId !== null || editingBook !== null}>
                            Administrar ejemplares
                          </button>
                          <button type="button" className="button-danger" onClick={() => void handleDelete(book)} disabled={isCreating || isUpdating || deletingBookId === book.id || bookForCopies !== null}>
                            {deletingBookId === book.id ? 'Eliminando...' : 'Eliminar'}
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

      {editingBook && !bookForCopies && (
        <div className="modal-backdrop">
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="edit-book-title">
            <div className="section-heading">
              <h2 id="edit-book-title">Editar libro</h2>
              <p>Actualiza los datos de {editingBook.titulo}.</p>
            </div>

            {editGeneralError && (
              <p className="message message-error" role="alert">
                {editGeneralError}
              </p>
            )}

            <form className="user-form" onSubmit={handleUpdate}>
              <div className="form-field">
                <label htmlFor="edit-titulo">Título</label>
                <input id="edit-titulo" name="titulo" value={editFormData.titulo} onChange={handleEditChange} required />
                {editFieldErrors.titulo && <span className="field-error">{editFieldErrors.titulo}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="edit-isbn">ISBN</label>
                <input id="edit-isbn" name="isbn" type="text" value={editFormData.isbn} onChange={handleEditChange} required />
                {editFieldErrors.isbn && <span className="field-error">{editFieldErrors.isbn}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="edit-edicion">Edición</label>
                <input id="edit-edicion" name="edicion" value={editFormData.edicion} onChange={handleEditChange} required />
                {editFieldErrors.edicion && <span className="field-error">{editFieldErrors.edicion}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="edit-fechaPublicacion">Fecha de publicación</label>
                <input id="edit-fechaPublicacion" name="fechaPublicacion" type="date" value={editFormData.fechaPublicacion} onChange={handleEditChange} required />
                {editFieldErrors.fechaPublicacion && <span className="field-error">{editFieldErrors.fechaPublicacion}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="edit-autor">Autor</label>
                <input id="edit-autor" name="autor" value={editFormData.autor} onChange={handleEditChange} required />
                {editFieldErrors.autor && <span className="field-error">{editFieldErrors.autor}</span>}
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

      {bookForCopies && !editingBook && <BookCopiesModal book={bookForCopies} onClose={handleCloseCopies} />}
    </main>
  )
}

export default BooksPage
