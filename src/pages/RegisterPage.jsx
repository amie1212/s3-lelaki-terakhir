import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { authErrorMessage } from '../authErrors.js'
import { useOnlineStatus } from '../hooks/useOnlineStatus.js'

function RegisterPage() {
  const { register } = useAuth()
  const online = useOnlineStatus()
  const navigate = useNavigate()
  const location = useLocation()
  const goTo = location.state?.from ?? '/' // where the guest was going

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!online) return
    setError('')
    if (name.trim().length < 3) {
      setError('Enter your name (at least 3 characters).')
      return
    }
    setBusy(true)
    try {
      await register(name.trim(), email, password)
      navigate(goTo, { replace: true })
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth-page">
      <form className="card form" onSubmit={handleSubmit}>
        <h2>Create an account</h2>

        <label htmlFor="name">Name</label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          required
        />

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        {!online && (
          <p className="field-error" role="alert">
            You need a connection to register.
          </p>
        )}

        <button type="submit" className="btn" disabled={busy || !online}>
          {busy ? 'Creating…' : 'Register'}
        </button>

        <p className="muted">
          Already registered?{' '}
          <Link to="/login" state={location.state}>
            Log in
          </Link>
        </p>
      </form>
    </section>
  )
}

export default RegisterPage
