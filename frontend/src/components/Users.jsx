import { useCallback, useEffect, useState } from 'react'
import { API_URL, getList, getErrorMessage } from '../services/api'

const emptyForm = {
  username: '',
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  role: 'Zootechnician',
}

const roles = [
  { value: 'Administrator', label: 'Администратор' },
  { value: 'Zootechnician', label: 'Зоотехник' },
  { value: 'FarmManager', label: 'Руководитель фермы' },
]

export default function Users({ token, currentUser }) {
  const [users, setUsers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}users/`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Не удалось загрузить пользователей.')
        )
      }

      setUsers(getList(data))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (!token) return

    const timer = setTimeout(() => {
      loadUsers()
    }, 0)

    return () => clearTimeout(timer)
  }, [token, loadUsers])

  function openCreateForm() {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  function openEditForm(user) {
    setForm({
      username: user.username,
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      email: user.email || '',
      password: '',
      role: user.role || 'Zootechnician',
    })

    setEditingId(user.id)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  function closeForm() {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function saveUser(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    const payload = {
      username: form.username.trim(),
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim(),
      role: form.role,
    }

    if (form.password) {
      payload.password = form.password
    }

    try {
      const response = await fetch(
        editingId
          ? `${API_URL}users/${editingId}/`
          : `${API_URL}users/`,
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Не удалось сохранить пользователя.')
        )
      }

      setSuccess(
        editingId
          ? 'Данные пользователя успешно обновлены.'
          : 'Новый пользователь успешно создан.'
      )

      closeForm()
      await loadUsers()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function toggleUserStatus(user) {
    const action = user.is_active ? 'заблокировать' : 'разблокировать'

    if (!window.confirm(`Вы действительно хотите ${action} пользователя ${user.username}?`)) {
      return
    }

    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `${API_URL}users/${user.id}/`,
        {
          method: user.is_active ? 'DELETE' : 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
          ...(user.is_active
            ? {}
            : {
                body: JSON.stringify({
                  is_active: true,
                }),
              }),
        }
      )

      if (!response.ok) {
        const data = await response.json()

        throw new Error(
          getErrorMessage(data, 'Не удалось изменить статус пользователя.')
        )
      }

      setSuccess(
        user.is_active
          ? 'Пользователь заблокирован.'
          : 'Пользователь разблокирован.'
      )

      await loadUsers()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="users-management">
      <div className="page-heading">
        <div>
          <p className="eyebrow">АДМИНИСТРИРОВАНИЕ</p>
          <h1>Пользователи системы</h1>
          <p className="page-description">
            Управление учётными записями и ролями сотрудников фермы
          </p>
        </div>

        <div className="record-count">
          <strong>{users.length}</strong>
          <span>Пользователей</span>
        </div>
      </div>

      <section className="data-card">
        <div className="card-heading">
          <div>
            <h2>Список пользователей</h2>
            <p>Управление доступом к системе</p>
          </div>

          <button
            className="login-button"
            type="button"
            onClick={openCreateForm}
          >
            + Добавить пользователя
          </button>
        </div>

        {success && (
          <div className="success-message">{success}</div>
        )}

        {error && (
          <div className="error-message">{error}</div>
        )}

        {showForm && (
          <form className="record-form" onSubmit={saveUser}>
            <h3>
              {editingId
                ? 'Редактирование пользователя'
                : 'Новая учётная запись'}
            </h3>

            <label>
              Логин *
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
                required
                disabled={Boolean(editingId)}
              />
            </label>

            <label>
              Имя
              <input
                name="first_name"
                value={form.first_name}
                onChange={handleChange}
              />
            </label>

            <label>
              Фамилия
              <input
                name="last_name"
                value={form.last_name}
                onChange={handleChange}
              />
            </label>

            <label>
              Электронная почта
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
              />
            </label>

            <label>
              Роль *
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                required
              >
                {roles.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              {editingId
                ? 'Новый пароль (оставьте пустым, чтобы не менять)'
                : 'Пароль *'}

              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required={!editingId}
                minLength={8}
                autoComplete="new-password"
              />
            </label>

            <div className="form-actions">
              <button
                className="login-button"
                type="submit"
                disabled={saving}
              >
                {saving ? 'Сохранение...' : 'Сохранить'}
              </button>

              <button
                className="logout-button"
                type="button"
                onClick={closeForm}
                disabled={saving}
              >
                Отмена
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p>Загрузка пользователей...</p>
        ) : users.length === 0 ? (
          <p>Пользователи не найдены.</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Логин</th>
                  <th>Имя</th>
                  <th>Фамилия</th>
                  <th>Электронная почта</th>
                  <th>Роль</th>
                  <th>Статус</th>
                  <th>Действия</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.username}</td>
                    <td>{user.first_name || '-'}</td>
                    <td>{user.last_name || '-'}</td>
                    <td>{user.email || '-'}</td>

                    <td>
                      {roles.find(
                        (role) => role.value === user.role
                      )?.label || user.role}
                    </td>

                    <td>
                      {user.is_active ? 'Активен' : 'Заблокирован'}
                    </td>

                    <td>
                      <div className="user-actions">
                        <button
                          type="button"
                          className="login-button"
                          disabled={user.id === currentUser?.id}
                          onClick={() => openEditForm(user)}
                        >
                          Изменить
                        </button>

                        <button
                          type="button"
                          className="logout-button"
                          disabled={user.id === currentUser?.id}
                          onClick={() => toggleUserStatus(user)}
                        >
                          {user.is_active
                            ? 'Заблокировать'
                            : 'Разблокировать'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
