import { useState } from 'react'
import { API_URL } from '../services/api'

export function useAuth() {
  const [token, setToken] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('')
  const [user, setUser] = useState(null)
  const [loginError, setLoginError] = useState('')

  async function handleLogin(event) {
    event.preventDefault()
    setLoginError('')

    try {
      const response = await fetch(`${API_URL}auth/token/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error('Проверьте логин и пароль.')
      }

      const userResponse = await fetch(`${API_URL}auth/me/`, {
        headers: {
          Authorization: `Token ${data.token}`,
        },
      })

      const userData = await userResponse.json()

      if (!userResponse.ok) {
        throw new Error('Не удалось получить данные пользователя.')
      }

      setToken(data.token)
      setUser(userData)
      setRole(userData.role)
      setUsername(userData.username)
      setPassword('')
    } catch (err) {
      setToken('')
      setUser(null)
      setRole('')
      setLoginError(err.message)
    }
  }

  function logout() {
    setToken('')
    setUsername('')
    setPassword('')
    setRole('')
    setUser(null)
    setLoginError('')
  }

  return {
    token,
    username,
    role,
    user,
    setUsername,
    password,
    setPassword,
    loginError,
    handleLogin,
    logout,
  }
}
