import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'
import { applyAsVendor, subscribeToMyVendor } from '../services/vendors.js'
import { ErrorMessage, Loading } from '../components/Status.jsx'

function BecomeVendorPage() {
  const { user } = useAuth()
  const { data: myVendor, loading, error: loadError } = useSubscription(
    subscribeToMyVendor,
    [user?.uid],
  )
  const [values, setValues] = useState({ name: '', location: '', openHours: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (loading) return <Loading />
  if (loadError) return <ErrorMessage message={loadError} onRetry={() => window.location.reload()} />
  if (myVendor) {
    return myVendor.approved ? (
      <p>
        Approved. Go to your <Link to="/dashboard">dashboard</Link>.
      </p>
    ) : (
      <p className="muted">Your application is waiting for an admin.</p>
    )
  }

  const handleChange = (e) =>
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (busy) return
    const trimmed = {
      name: values.name.trim(),
      location: values.location.trim(),
      openHours: values.openHours.trim(),
    }
    if (Object.values(trimmed).some((v) => v === '')) {
      return setError('Fill in all three fields.')
    }
    setError('')
    setBusy(true)
    try {
      await applyAsVendor(user, trimmed)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Open a shop on CampusEats</h2>

      <label htmlFor="name">Shop name</label>
      <input id="name" name="name" value={values.name} onChange={handleChange} />

      <label htmlFor="location">Location</label>
      <input id="location" name="location" value={values.location} onChange={handleChange} />

      <label htmlFor="openHours">Opening hours</label>
      <input id="openHours" name="openHours" value={values.openHours} onChange={handleChange} />

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn" disabled={busy}>
        {busy ? 'Applying…' : 'Apply'}
      </button>
    </form>
  )
}

export default BecomeVendorPage
