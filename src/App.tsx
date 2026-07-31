import { useState } from 'react'
import Header from './components/layout/Header'
import Navigation, { type ActiveSection } from './components/layout/Navigation'
import BooksPage from './pages/books/BooksPage'
import LoansPage from './pages/loans/LoansPage'
import UsersPage from './pages/users/UsersPage'

function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('users')

  return (
    <>
      <Header />
      <Navigation activeSection={activeSection} onSectionChange={setActiveSection} />
      {activeSection === 'users' ? <UsersPage /> : activeSection === 'books' ? <BooksPage /> : <LoansPage />}
    </>
  )
}

export default App
