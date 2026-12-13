export default function LoginPage({
  username,
  setUsername,
  password,
  setPassword,
  loginError,
  handleLogin,
}) {
  return (
    <main className="login-page">
      <form className="login-card" onSubmit={handleLogin}>
        <div className="login-logo">🐄</div>

        <h1>Зоотехнический мониторинг</h1>

        <p>Войдите в систему для продолжения</p>

        <label htmlFor="username">Логин</label>
        <input
          id="username"
          type="text"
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

        {loginError && (
          <div className="error-message">{loginError}</div>
        )}

        <button className="login-button" type="submit">
          Войти
        </button>

        <span className="login-note">
          Информационная система мониторинга зоотехнических показателей
        </span>
      </form>
    </main>
  )
}
