import { useState } from 'react'
import { loginRequest, saveSession } from '../services/api'

const demoAccounts = [
  ['Admin', 'admin@logisticspro.com', 'Admin@123'],
  ['Manager', 'manager@logisticspro.com', 'Manager@123'],
  ['Driver', 'driver@logisticspro.com', 'Driver@123'],
]

function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ email: demoAccounts[0][1], password: demoAccounts[0][2] })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const login = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const session = await loginRequest(form.email, form.password)
      saveSession(session)
      onLogin(session)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-visual">
        <div className="route-map">
          <span className="node node-a" />
          <span className="node node-b" />
          <span className="node node-c" />
          <span className="road road-one" />
          <span className="road road-two" />
        </div>
        <div>
          <p>Live logistics command center</p>
          <h1>Move freight, drivers, and fleet decisions from one sharp dashboard.</h1>
        </div>
      </section>

      <section className="login-card">
        <div className="login-title">
          <span>LP</span>
          <div>
            <h2>Welcome back</h2>
            <p>Sign in to manage operations.</p>
          </div>
        </div>

        <form onSubmit={login} className="stack-form">
          <label>
            Email
            <input
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              type="email"
              required
            />
          </label>
          <label>
            Password
            <input
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              type="password"
              required
            />
          </label>
          {error && <div className="form-error">{error}</div>}
          <button className="button primary wide" disabled={loading} type="submit">
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="demo-grid">
          {demoAccounts.map(([role, email, password]) => (
            <button key={role} type="button" onClick={() => setForm({ email, password })}>
              <strong>{role}</strong>
              <span>{email}</span>
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}

export default LoginPage
