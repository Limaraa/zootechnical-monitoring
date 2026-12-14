export default function Sidebar({
  sections,
  activeSection,
  setActiveSection,
  closeForm,
  setSuccess,
  setError,
  logout,
  role,
}) {
  const visibleSections = [
    ...sections,
    ...(role === 'Administrator'
      ? [{ id: 'users', title: 'Пользователи', icon: '👥' }]
      : []),
  ]

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-icon">🐄</span>
        <div>
          <strong>ЗооМониторинг</strong>
          <small>Система управления фермой</small>
        </div>
      </div>

      <div className="menu-caption">МЕНЮ</div>

      <nav className="navigation">
        {visibleSections.map((section) => (
          <button
            key={section.id}
            className={`nav-item ${
              activeSection === section.id ? 'active' : ''
            }`}
            onClick={() => {
              setActiveSection(section.id)
              closeForm()
              setSuccess('')
              setError('')
            }}
          >
            <span>{section.icon}</span>
            {section.title}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="connection-status">
          <span className="status-dot" />
          Подключение к системе
        </div>

        <button className="logout-button" onClick={logout}>
          Выйти из системы
        </button>
      </div>
    </aside>
  )
}
