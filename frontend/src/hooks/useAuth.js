import { useState } from 'react'
import { API_URL } from '../services/api'

export function useAuth() {
  const [token, setToken] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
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

      setToken(data.token)
      setPassword('')
    } catch (err) {
      setLoginError(err.message)
    }
  }

  function logout() {
    setToken('')
    setUsername('')
    setPassword('')
    setLoginError('')
  }

  return {
    token,
    username,
    setUsername,
    password,
    setPassword,
    loginError,
    handleLogin,
    logout,
  }
}
