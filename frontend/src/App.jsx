
import { useEffect, useState } from 'react'
import './App.css'

const API_URL = 'http://127.0.0.1:8000/api/'

const sections = [
  { id: 'animals', title: 'Животные', icon: '🐄' },
  { id: 'feeds', title: 'Корма', icon: '🌾' },
  { id: 'feedings', title: 'Кормление', icon: '🥣' },
  { id: 'milk-records', title: 'Удои молока', icon: '🥛' },
  { id: 'reproduction', title: 'Воспроизводство', icon: '🐮' },
  { id: 'weight-records', title: 'Взвешивание', icon: '⚖️' },
]

const columns = {
  animals: [
    ['ear_tag', 'Инвентарный номер'],
    ['name', 'Кличка'],
    ['breed', 'Порода'],
    ['birth_date', 'Дата рождения'],
    ['sex', 'Пол'],
    ['status', 'Статус'],
  ],
  feeds: [
    ['id', 'ID'],
    ['name', 'Название'],
    ['feed_type', 'Тип корма'],
  ],
  feedings: [
    ['id', 'ID'],
    ['animal', 'Животное'],
    ['feed', 'Корм'],
    ['quantity', 'Количество, кг'],
    ['feeding_date', 'Дата кормления'],
  ],
  'milk-records': [
    ['id', 'ID'],
    ['animal', 'Животное'],
    ['record_date', 'Дата'],
    ['morning_yield', 'Утренний удой, л'],
    ['evening_yield', 'Вечерний удой, л'],
    ['daily_yield', 'Удой за день, л'],
  ],
  reproduction: [
    ['id', 'ID'],
    ['animal', 'Животное'],
    ['event_type', 'Событие'],
    ['event_date', 'Дата'],
    ['result', 'Результат'],
  ],
  'weight-records': [
    ['id', 'ID'],
    ['animal', 'Животное'],
    ['weight_date', 'Дата'],
    ['weight', 'Вес, кг'],
  ],
}

function App() {
  const [token, setToken] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [activeSection, setActiveSection] = useState('animals')
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [loginError, setLoginError] = useState('')

  const currentSection = sections.find(
    (section) => section.id === activeSection
  )

  async function handleLogin(event) {
    event.preventDefault()
    setLoginError('')

    try {
      const response = await fetch(`${API_URL}auth/token/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error('Проверьте логин и пароль.')
      }

      setToken(data.token)
      setPassword('')
    } catch (err) {
      setLoginError(err.message)
    }
  }

  useEffect(() => {
    if (!token) return

    async function loadRecords() {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(`${API_URL}${activeSection}/`, {
          headers: { Authorization: `Token ${token}` },
        })

        if (!response.ok) {
          throw new Error(`Ошибка загрузки данных: ${response.status}`)
        }

        const data = await response.json()
        setRecords(Array.isArray(data) ? data : data.results || [])
      } catch (err) {
        setError(err.message)
        setRecords([])
      } finally {
        setLoading(false)
      }
    }

    loadRecords()
  }, [token, activeSection])

  function logout() {
    setToken('')
    setRecords([])
    setUsername('')
    setActiveSection('animals')
  }

  if (!token) {
    return (
      <main className="login-page">
        <form className="login-card" onSubmit={handleLogin}>
          <div className="login-logo">🐄</div>
          <h1>ЗооМониторинг</h1>
          <p>Информационная система мониторинга зоотехнических показателей</p>

          <label htmlFor="username">Имя пользователя</label>
          <input
            id="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Введите логин"
            required
          />

          <label htmlFor="password">Пароль</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Введите пароль"
            required
          />

          {loginError && <div className="error-message">{loginError}</div>}

          <button className="login-button" type="submit">
            Войти в систему
          </button>
          <span className="login-note">Авторизация через Django REST API</span>
        </form>
      </main>
    )
  }

  return (
    <div className="app-layout">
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
          {sections.map((section) => (
            <button
              key={section.id}
              className={`nav-item ${
                activeSection === section.id ? 'active' : ''
              }`}
              onClick={() => setActiveSection(section.id)}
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

      <main className="main-content">
        <header className="topbar">
          <span>Мониторинг фермы</span>
          <span className="user-label">Пользователь: {username}</span>
        </header>

        <section className="page-content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">УПРАВЛЕНИЕ ДАННЫМИ</p>
              <h1>{currentSection?.title}</h1>
              <p className="page-description">
                Просмотр и мониторинг зоотехнических показателей
              </p>
            </div>
            <div className="record-count">
              <strong>{records.length}</strong>
              <span>Записей</span>
            </div>
          </div>

          <section className="data-card">
            <div className="card-heading">
              <div>
                <h2>Список записей</h2>
                <p>Данные загружаются из базы через API</p>
              </div>
            </div>

            {loading && <div className="empty-state">Загрузка данных...</div>}

            {error && <div className="error-message">{error}</div>}

            {!loading && !error && records.length === 0 && (
              <div className="empty-state">
                <span>📋</span>
                <strong>Записей пока нет</strong>
                <p>Добавленные данные появятся в этом разделе.</p>
              </div>
            )}

            {!loading && !error && records.length > 0 && (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      {columns[activeSection].map(([key, title]) => (
                        <th key={key}>{title}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((record) => (
                      <tr key={record.id}>
                        {columns[activeSection].map(([key]) => (
                          <td key={key}>
                            {record[key] === null || record[key] === undefined
                              ? '—'
                              : typeof record[key] === 'object'
                                ? record[key].name || record[key].ear_tag || record[key].id
                                : String(record[key])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </section>
      </main>
    </div>
  )
}

export default App
