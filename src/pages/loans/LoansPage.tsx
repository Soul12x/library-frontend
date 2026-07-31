import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { getBooks } from '../../services/bookService'
import { getAvailableCopiesByIsbn } from '../../services/copyService'
import { createLoan, getLoansByBookId, getLoansByUserId, returnLoan } from '../../services/loanService'
import { getUsers } from '../../services/userService'
import type { LibroResponse } from '../../types/book'
import type { EjemplarResponse } from '../../types/copy'
import type { PrestamoRequest, PrestamoResponse } from '../../types/loan'
import type { UsuarioResponse } from '../../types/user'
import { getApiError } from '../../utils/apiError'

interface LoanFormData {
  usuarioId: string
  libroId: string
  ejemplarId: string
  fechaPrestamo: string
  fechaDevolucion: string
}

type LoanQuerySource = 'user' | 'book'

const getCurrentLocalDate = (): string => {
  const currentDate = new Date()
  const year = currentDate.getFullYear()
  const month = String(currentDate.getMonth() + 1).padStart(2, '0')
  const day = String(currentDate.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const initialLoanFormData = (): LoanFormData => ({
  usuarioId: '',
  libroId: '',
  ejemplarId: '',
  fechaPrestamo: getCurrentLocalDate(),
  fechaDevolucion: '',
})

interface LoansTableProps {
  loans: PrestamoResponse[]
  emptyMessage: string
  returningLoanId: number | null
  onReturnLoan: (loan: PrestamoResponse) => Promise<void>
}

function LoansTable({ loans, emptyMessage, returningLoanId, onReturnLoan }: LoansTableProps) {
  if (loans.length === 0) {
    return <p className="empty-state">{emptyMessage}</p>
  }

  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Usuario</th>
            <th>Ejemplar</th>
            <th>Libro</th>
            <th>Fecha de préstamo</th>
            <th>Fecha de devolución</th>
            <th>Fecha de entrega</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {loans.map((loan) => (
            <tr key={loan.id}>
              <td>{loan.id}</td>
              <td>{loan.usuario.nombre} {loan.usuario.apellido}</td>
              <td>{loan.ejemplar.codigoInventario} — {loan.ejemplar.id}</td>
              <td>{loan.libro.titulo} — {loan.libro.isbn}</td>
              <td>{loan.fechaPrestamo}</td>
              <td>{loan.fechaDevolucion}</td>
              <td>{loan.fechaEntrega ?? '—'}</td>
              <td><span className={`loan-status loan-status-${loan.estadoPrestamo.toLowerCase()}`}>{loan.estadoPrestamo}</span></td>
              <td>
                {loan.estadoPrestamo === 'DEVUELTO' ? (
                  <span className="loan-returned-label">Devuelto</span>
                ) : (
                  <button type="button" className="button-secondary" onClick={() => void onReturnLoan(loan)} disabled={returningLoanId === loan.id}>
                    {returningLoanId === loan.id ? 'Devolviendo...' : 'Marcar como devuelto'}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function LoansPage() {
  const [users, setUsers] = useState<UsuarioResponse[]>([])
  const [books, setBooks] = useState<LibroResponse[]>([])
  const [isLoadingUsers, setIsLoadingUsers] = useState(true)
  const [isLoadingBooks, setIsLoadingBooks] = useState(true)
  const [usersLoadError, setUsersLoadError] = useState('')
  const [booksLoadError, setBooksLoadError] = useState('')

  const [loanFormData, setLoanFormData] = useState<LoanFormData>(initialLoanFormData)
  const [availableCopiesForLoan, setAvailableCopiesForLoan] = useState<EjemplarResponse[]>([])
  const [isLoadingCopiesForLoan, setIsLoadingCopiesForLoan] = useState(false)
  const [copiesForLoanError, setCopiesForLoanError] = useState('')
  const [isSubmittingLoan, setIsSubmittingLoan] = useState(false)
  const [loanError, setLoanError] = useState('')
  const [loanFieldErrors, setLoanFieldErrors] = useState<Record<string, string>>({})
  const [loanSuccessMessage, setLoanSuccessMessage] = useState('')

  const [isbnSearchValue, setIsbnSearchValue] = useState('')
  const [isbnSearchResults, setIsbnSearchResults] = useState<EjemplarResponse[]>([])
  const [isSearchingIsbn, setIsSearchingIsbn] = useState(false)
  const [isbnSearchError, setIsbnSearchError] = useState('')
  const [hasSearchedIsbn, setHasSearchedIsbn] = useState(false)

  const [userQueryId, setUserQueryId] = useState('')
  const [userLoans, setUserLoans] = useState<PrestamoResponse[]>([])
  const [isLoadingUserLoans, setIsLoadingUserLoans] = useState(false)
  const [userLoansError, setUserLoansError] = useState('')
  const [hasQueriedUserLoans, setHasQueriedUserLoans] = useState(false)

  const [bookQueryId, setBookQueryId] = useState('')
  const [bookLoans, setBookLoans] = useState<PrestamoResponse[]>([])
  const [isLoadingBookLoans, setIsLoadingBookLoans] = useState(false)
  const [bookLoansError, setBookLoansError] = useState('')
  const [hasQueriedBookLoans, setHasQueriedBookLoans] = useState(false)

  const [returningLoanId, setReturningLoanId] = useState<number | null>(null)
  const [returnError, setReturnError] = useState('')
  const [returnSuccessMessage, setReturnSuccessMessage] = useState('')

  useEffect(() => {
    const loadUsers = async () => {
      try {
        setUsers(await getUsers())
      } catch (error: unknown) {
        setUsersLoadError(getApiError(error).message)
      } finally {
        setIsLoadingUsers(false)
      }
    }

    void loadUsers()
  }, [])

  useEffect(() => {
    const loadBooks = async () => {
      try {
        setBooks(await getBooks())
      } catch (error: unknown) {
        setBooksLoadError(getApiError(error).message)
      } finally {
        setIsLoadingBooks(false)
      }
    }

    void loadBooks()
  }, [])

  useEffect(() => {
    if (!loanSuccessMessage && !returnSuccessMessage) {
      return undefined
    }

    const timeoutId = window.setTimeout(() => {
      setLoanSuccessMessage('')
      setReturnSuccessMessage('')
    }, 4000)

    return () => window.clearTimeout(timeoutId)
  }, [loanSuccessMessage, returnSuccessMessage])

  const loadAvailableCopiesForLoan = async (isbn: string) => {
    setIsLoadingCopiesForLoan(true)
    setCopiesForLoanError('')

    try {
      setAvailableCopiesForLoan(await getAvailableCopiesByIsbn(isbn))
    } catch (error: unknown) {
      setAvailableCopiesForLoan([])
      setCopiesForLoanError(getApiError(error).message)
    } finally {
      setIsLoadingCopiesForLoan(false)
    }
  }

  const loadUserLoans = async (usuarioId: number) => {
    setIsLoadingUserLoans(true)
    setUserLoansError('')

    try {
      setUserLoans(await getLoansByUserId(usuarioId))
      setHasQueriedUserLoans(true)
    } catch (error: unknown) {
      setUserLoansError(getApiError(error).message)
      setUserLoans([])
      setHasQueriedUserLoans(true)
    } finally {
      setIsLoadingUserLoans(false)
    }
  }

  const loadBookLoans = async (libroId: number) => {
    setIsLoadingBookLoans(true)
    setBookLoansError('')

    try {
      setBookLoans(await getLoansByBookId(libroId))
      setHasQueriedBookLoans(true)
    } catch (error: unknown) {
      setBookLoansError(getApiError(error).message)
      setBookLoans([])
      setHasQueriedBookLoans(true)
    } finally {
      setIsLoadingBookLoans(false)
    }
  }

  const handleLoanInputChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target
    setLoanFormData((currentData) => ({ ...currentData, [name]: value }))
    setLoanFieldErrors((currentErrors) => {
      const updatedErrors = { ...currentErrors }
      delete updatedErrors[name]
      return updatedErrors
    })
  }

  const handleBookSelection = (event: ChangeEvent<HTMLSelectElement>) => {
    const selectedBookId = event.target.value
    const selectedBook = books.find((book) => book.id === Number(selectedBookId))

    setLoanFormData((currentData) => ({ ...currentData, libroId: selectedBookId, ejemplarId: '' }))
    setAvailableCopiesForLoan([])
    setCopiesForLoanError('')
    setLoanFieldErrors((currentErrors) => {
      const updatedErrors = { ...currentErrors }
      delete updatedErrors.libroId
      delete updatedErrors.ejemplarId
      return updatedErrors
    })

    if (selectedBook) {
      void loadAvailableCopiesForLoan(selectedBook.isbn)
    }
  }

  const handleCreateLoan = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors: Record<string, string> = {}
    const currentLocalDate = getCurrentLocalDate()

    if (!loanFormData.usuarioId) validationErrors.usuarioId = 'Selecciona un usuario.'
    if (!loanFormData.libroId) validationErrors.libroId = 'Selecciona un libro.'
    if (!loanFormData.ejemplarId) validationErrors.ejemplarId = 'Selecciona un ejemplar disponible.'
    if (!loanFormData.fechaPrestamo) {
      validationErrors.fechaPrestamo = 'Selecciona la fecha de préstamo.'
    } else if (loanFormData.fechaPrestamo > currentLocalDate) {
      validationErrors.fechaPrestamo = 'La fecha de préstamo no puede ser posterior a la fecha actual.'
    }
    if (!loanFormData.fechaDevolucion) {
      validationErrors.fechaDevolucion = 'Selecciona la fecha de devolución.'
    } else if (loanFormData.fechaPrestamo && loanFormData.fechaDevolucion < loanFormData.fechaPrestamo) {
      validationErrors.fechaDevolucion = 'La fecha de devolución no puede ser anterior a la fecha de préstamo.'
    }

    if (Object.keys(validationErrors).length > 0) {
      setLoanFieldErrors(validationErrors)
      return
    }

    const requestData: PrestamoRequest = {
      usuarioId: Number(loanFormData.usuarioId),
      ejemplarId: Number(loanFormData.ejemplarId),
      fechaPrestamo: loanFormData.fechaPrestamo,
      fechaDevolucion: loanFormData.fechaDevolucion,
    }

    setIsSubmittingLoan(true)
    setLoanError('')
    setLoanFieldErrors({})
    setLoanSuccessMessage('')

    try {
      await createLoan(requestData)
      setLoanFormData(initialLoanFormData())
      setAvailableCopiesForLoan([])
      setCopiesForLoanError('')
      setLoanFieldErrors({})
      setLoanSuccessMessage('Préstamo registrado correctamente.')
    } catch (error: unknown) {
      const errorDetails = getApiError(error)
      setLoanFieldErrors(errorDetails.fieldErrors)
      if (Object.keys(errorDetails.fieldErrors).length === 0) {
        setLoanError(errorDetails.message)
      }
    } finally {
      setIsSubmittingLoan(false)
    }
  }

  const handleIsbnSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedIsbn = isbnSearchValue.trim()

    if (!trimmedIsbn) {
      setIsbnSearchError('Ingresa un ISBN para realizar la búsqueda.')
      setIsbnSearchResults([])
      setHasSearchedIsbn(false)
      return
    }

    setIsSearchingIsbn(true)
    setIsbnSearchError('')

    try {
      setIsbnSearchResults(await getAvailableCopiesByIsbn(trimmedIsbn))
      setHasSearchedIsbn(true)
    } catch (error: unknown) {
      setIsbnSearchResults([])
      setIsbnSearchError(getApiError(error).message)
      setHasSearchedIsbn(true)
    } finally {
      setIsSearchingIsbn(false)
    }
  }

  const handleUserLoansSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!userQueryId) {
      setUserLoansError('Selecciona un usuario para consultar sus préstamos.')
      return
    }

    void loadUserLoans(Number(userQueryId))
  }

  const handleBookLoansSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!bookQueryId) {
      setBookLoansError('Selecciona un libro para consultar sus préstamos.')
      return
    }

    void loadBookLoans(Number(bookQueryId))
  }

  const handleReturnLoan = async (loan: PrestamoResponse, source: LoanQuerySource) => {
    if (returningLoanId !== null || loan.estadoPrestamo === 'DEVUELTO') {
      return
    }

    const isConfirmed = window.confirm(`¿Deseas marcar como devuelto el préstamo ${loan.id}?`)
    if (!isConfirmed) {
      return
    }

    setReturningLoanId(loan.id)
    setReturnError('')
    setReturnSuccessMessage('')

    try {
      const returnedLoan = await returnLoan(loan.id)
      setUserLoans((currentLoans) => currentLoans.map((currentLoan) => (currentLoan.id === returnedLoan.id ? returnedLoan : currentLoan)))
      setBookLoans((currentLoans) => currentLoans.map((currentLoan) => (currentLoan.id === returnedLoan.id ? returnedLoan : currentLoan)))
      setReturnSuccessMessage('Préstamo devuelto correctamente.')

      if (source === 'user' && userQueryId) {
        await loadUserLoans(Number(userQueryId))
      }
      if (source === 'book' && bookQueryId) {
        await loadBookLoans(Number(bookQueryId))
      }

      const selectedBookForLoan = books.find((book) => book.id === Number(loanFormData.libroId))
      if (selectedBookForLoan && selectedBookForLoan.id === returnedLoan.libro.id) {
        await loadAvailableCopiesForLoan(selectedBookForLoan.isbn)
      }
    } catch (error: unknown) {
      setReturnError(getApiError(error).message)
    } finally {
      setReturningLoanId(null)
    }
  }

  const selectedUserForQuery = users.find((user) => user.id === Number(userQueryId))
  const selectedBookForQuery = books.find((book) => book.id === Number(bookQueryId))
  const successMessage = returnSuccessMessage || loanSuccessMessage
  const getBookTitle = (libroId: number) => books.find((book) => book.id === libroId)?.titulo ?? '—'

  return (
    <main className="page-container loans-page">
      {successMessage && <p className="success-toast" role="status">{successMessage}</p>}
      {returnError && <p className="message message-error" role="alert">{returnError}</p>}

      <section className="content-section" aria-labelledby="create-loan-title">
        <div className="section-heading">
          <h2 id="create-loan-title">Registrar préstamo</h2>
          <p>Selecciona un usuario, un libro y uno de sus ejemplares disponibles.</p>
        </div>

        {usersLoadError && <p className="message message-error" role="alert">{usersLoadError}</p>}
        {booksLoadError && <p className="message message-error" role="alert">{booksLoadError}</p>}
        {loanError && <p className="message message-error" role="alert">{loanError}</p>}

        <form className="user-form" onSubmit={handleCreateLoan}>
          <div className="form-field">
            <label htmlFor="loan-user">Usuario</label>
            <select id="loan-user" name="usuarioId" value={loanFormData.usuarioId} onChange={handleLoanInputChange} disabled={isLoadingUsers} required>
              <option value="">{isLoadingUsers ? 'Cargando usuarios...' : 'Selecciona un usuario'}</option>
              {users.map((user) => <option key={user.id} value={user.id}>{user.nombre} {user.apellido} — {user.email}</option>)}
            </select>
            {loanFieldErrors.usuarioId && <span className="field-error">{loanFieldErrors.usuarioId}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="loan-book">Libro</label>
            <select id="loan-book" name="libroId" value={loanFormData.libroId} onChange={handleBookSelection} disabled={isLoadingBooks} required>
              <option value="">{isLoadingBooks ? 'Cargando libros...' : 'Selecciona un libro'}</option>
              {books.map((book) => <option key={book.id} value={book.id}>{book.titulo} — {book.isbn}</option>)}
            </select>
            {loanFieldErrors.libroId && <span className="field-error">{loanFieldErrors.libroId}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="loan-copy">Ejemplar disponible</label>
            <select id="loan-copy" name="ejemplarId" value={loanFormData.ejemplarId} onChange={handleLoanInputChange} disabled={!loanFormData.libroId || isLoadingCopiesForLoan || availableCopiesForLoan.length === 0} required>
              <option value="">{isLoadingCopiesForLoan ? 'Consultando ejemplares...' : 'Selecciona un ejemplar'}</option>
              {availableCopiesForLoan.map((copy) => <option key={copy.id} value={copy.id}>{copy.codigoInventario} — {copy.id}</option>)}
            </select>
            {loanFieldErrors.ejemplarId && <span className="field-error">{loanFieldErrors.ejemplarId}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="fechaPrestamo">Fecha de préstamo</label>
            <input id="fechaPrestamo" name="fechaPrestamo" type="date" value={loanFormData.fechaPrestamo} onChange={handleLoanInputChange} max={getCurrentLocalDate()} required />
            {loanFieldErrors.fechaPrestamo && <span className="field-error">{loanFieldErrors.fechaPrestamo}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="fechaDevolucion">Fecha de devolución</label>
            <input id="fechaDevolucion" name="fechaDevolucion" type="date" value={loanFormData.fechaDevolucion} onChange={handleLoanInputChange} required />
            {loanFieldErrors.fechaDevolucion && <span className="field-error">{loanFieldErrors.fechaDevolucion}</span>}
          </div>

          <div className="form-actions">
            <button type="submit" disabled={isSubmittingLoan}>{isSubmittingLoan ? 'Registrando...' : 'Registrar préstamo'}</button>
          </div>
        </form>

        {copiesForLoanError && <p className="message message-error" role="alert">{copiesForLoanError}</p>}
        {loanFormData.libroId && !isLoadingCopiesForLoan && !copiesForLoanError && availableCopiesForLoan.length === 0 && <p className="empty-state">No hay ejemplares disponibles para este libro.</p>}
      </section>

      <section className="content-section" aria-labelledby="isbn-search-title">
        <div className="section-heading">
          <h2 id="isbn-search-title">Consultar ejemplares disponibles por ISBN</h2>
          <p>Busca ejemplares disponibles sin afectar el formulario de registro.</p>
        </div>

        <form className="loan-query-form" onSubmit={handleIsbnSearch}>
          <div className="form-field">
            <label htmlFor="isbn-search">ISBN</label>
            <input id="isbn-search" type="text" value={isbnSearchValue} onChange={(event) => setIsbnSearchValue(event.target.value)} required />
          </div>
          <button type="submit" disabled={isSearchingIsbn}>{isSearchingIsbn ? 'Buscando...' : 'Buscar'}</button>
        </form>

        {isbnSearchError && <p className="message message-error" role="alert">{isbnSearchError}</p>}
        {hasSearchedIsbn && !isSearchingIsbn && !isbnSearchError && (
          isbnSearchResults.length === 0 ? <p className="empty-state">No hay ejemplares disponibles para este ISBN.</p> : (
            <div className="table-container">
              <table>
                <thead><tr><th>ID</th><th>Código de inventario</th><th>ID del libro</th><th>Libro</th></tr></thead>
                <tbody>{isbnSearchResults.map((copy) => <tr key={copy.id}><td>{copy.id}</td><td>{copy.codigoInventario}</td><td>{copy.libroId}</td><td>{getBookTitle(copy.libroId)}</td></tr>)}</tbody>
              </table>
            </div>
          )
        )}
      </section>

      <section className="content-section" aria-labelledby="loans-by-user-title">
        <div className="section-heading">
          <h2 id="loans-by-user-title">Préstamos por usuario</h2>
          <p>Consulta los préstamos registrados para un usuario.</p>
        </div>

        <form className="loan-query-form" onSubmit={handleUserLoansSubmit}>
          <div className="form-field">
            <label htmlFor="query-user">Usuario</label>
            <select id="query-user" value={userQueryId} onChange={(event) => setUserQueryId(event.target.value)} disabled={isLoadingUsers}>
              <option value="">Selecciona un usuario</option>
              {users.map((user) => <option key={user.id} value={user.id}>{user.nombre} {user.apellido} — {user.email}</option>)}
            </select>
          </div>
          <button type="submit" disabled={isLoadingUserLoans}>{isLoadingUserLoans ? 'Consultando...' : 'Consultar préstamos'}</button>
        </form>

        {selectedUserForQuery && <p className="query-selection">Usuario consultado: {selectedUserForQuery.nombre} {selectedUserForQuery.apellido}</p>}
        {userLoansError && <p className="message message-error" role="alert">{userLoansError}</p>}
        {isLoadingUserLoans && <p className="message message-loading" role="status">Consultando préstamos...</p>}
        {hasQueriedUserLoans && !isLoadingUserLoans && !userLoansError && <LoansTable loans={userLoans} emptyMessage="Este usuario no tiene préstamos registrados." returningLoanId={returningLoanId} onReturnLoan={(loan) => handleReturnLoan(loan, 'user')} />}
      </section>

      <section className="content-section" aria-labelledby="loans-by-book-title">
        <div className="section-heading">
          <h2 id="loans-by-book-title">Préstamos por libro</h2>
          <p>Consulta los préstamos registrados para un libro.</p>
        </div>

        <form className="loan-query-form" onSubmit={handleBookLoansSubmit}>
          <div className="form-field">
            <label htmlFor="query-book">Libro</label>
            <select id="query-book" value={bookQueryId} onChange={(event) => setBookQueryId(event.target.value)} disabled={isLoadingBooks}>
              <option value="">Selecciona un libro</option>
              {books.map((book) => <option key={book.id} value={book.id}>{book.titulo} — {book.isbn}</option>)}
            </select>
          </div>
          <button type="submit" disabled={isLoadingBookLoans}>{isLoadingBookLoans ? 'Consultando...' : 'Consultar préstamos'}</button>
        </form>

        {selectedBookForQuery && <p className="query-selection">Libro consultado: {selectedBookForQuery.titulo} — {selectedBookForQuery.isbn}</p>}
        {bookLoansError && <p className="message message-error" role="alert">{bookLoansError}</p>}
        {isLoadingBookLoans && <p className="message message-loading" role="status">Consultando préstamos...</p>}
        {hasQueriedBookLoans && !isLoadingBookLoans && !bookLoansError && <LoansTable loans={bookLoans} emptyMessage="Este libro no tiene préstamos registrados." returningLoanId={returningLoanId} onReturnLoan={(loan) => handleReturnLoan(loan, 'book')} />}
      </section>
    </main>
  )
}

export default LoansPage
