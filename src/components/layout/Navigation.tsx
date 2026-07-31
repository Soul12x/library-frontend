export type ActiveSection = 'users' | 'books' | 'loans'

interface NavigationProps {
  activeSection: ActiveSection
  onSectionChange: (section: ActiveSection) => void
}

function Navigation({ activeSection, onSectionChange }: NavigationProps) {
  return (
    <nav className="navigation" aria-label="Navegación principal">
      <div className="page-container navigation-content">
        <button type="button" className={`navigation-link ${activeSection === 'users' ? 'navigation-link-active' : ''}`} onClick={() => onSectionChange('users')} aria-current={activeSection === 'users' ? 'page' : undefined}>
          Usuarios
        </button>
        <button type="button" className={`navigation-link ${activeSection === 'books' ? 'navigation-link-active' : ''}`} onClick={() => onSectionChange('books')} aria-current={activeSection === 'books' ? 'page' : undefined}>
          Libros
        </button>
        <button type="button" className={`navigation-link ${activeSection === 'loans' ? 'navigation-link-active' : ''}`} onClick={() => onSectionChange('loans')} aria-current={activeSection === 'loans' ? 'page' : undefined}>
          Préstamos
        </button>
      </div>
    </nav>
  )
}

export default Navigation
