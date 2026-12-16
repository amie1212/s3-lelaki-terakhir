import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'
import { applyAsVendor, subscribeToMyVendor } from '../services/vendors.js'
import { Loading } from '../components/Status.jsx'
import { CheckIcon, ClockIcon } from '../components/Icons.jsx'

function BecomeVendorPage() {
  const { user } = useAuth()
  const { data: myVendor, loading } = useSubscription(subscribeToMyVendor, [user?.uid])
  const [values, setValues] = useState({ name: '', location: '', openHours: '' })
  const [error, setError] = useState('')

  if (loading) return <Loading />
  if (myVendor) {
    return myVendor.approved ? (
      <div className="card empty-state">
        <div className="empty-state-icon">
          <CheckIcon size={22} />
        </div>
        <h2>Your shop is approved</h2>
        <p className="muted">Manage your menu, queue times, and incoming orders from your dashboard.</p>
        <Link to="/dashboard" className="btn btn-small">
          Go to dashboard
        </Link>
      </div>
    ) : (
      <div className="card empty-state">
        <div className="empty-state-icon">
          <ClockIcon size={22} />
        </div>
        <h2>Application submitted</h2>
        <p className="muted">Your shop application is waiting for an admin to review and approve it.</p>
        <Link to="/" className="btn btn-outline btn-small">
          Back to shops
        </Link>
      </div>
    )
  }

  const handleChange = (e) =>
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (Object.values(values).some((v) => v.trim() === '')) {
      return setError('Fill in all three fields.')
    }
    try {
      await applyAsVendor(user, values)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="narrow-page">
      <form className="card form" onSubmit={handleSubmit}>
        <h2>Open a shop on CampusEats</h2>
        <p className="muted">Share your campus café details and an admin will approve your listing.</p>

        <label htmlFor="name">Shop name</label>
        <input
          id="name"
          name="name"
          value={values.name}
          onChange={handleChange}
          placeholder="e.g. Kafe Mahallah Faruq"
        />

        <label htmlFor="location">Location</label>
        <input
          id="location"
          name="location"
          value={values.location}
          onChange={handleChange}
          placeholder="e.g. Mahallah Faruq, Level 1"
        />

        <label htmlFor="openHours">Opening hours</label>
        <input
          id="openHours"
          name="openHours"
          value={values.openHours}
          onChange={handleChange}
          placeholder="e.g. 08:00 – 21:00"
        />

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn">
          Apply
        </button>
      </form>
    </section>
  )
}

export default BecomeVendorPage
