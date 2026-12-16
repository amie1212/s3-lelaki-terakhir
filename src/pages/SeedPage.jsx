import { useState } from 'react'
import { seedDemoData } from '../services/vendors.js'

function SeedPage() {
  const [message, setMessage] = useState('')

  async function handleSeed() {
    setMessage('Seeding…')
    try {
      const res = await fetch('/api/vendors.json')
      const vendors = await res.json()
      await seedDemoData(vendors)
      setMessage(`Done: ${vendors.length} vendors written to Firestore.`)
    } catch (err) {
      setMessage(`Failed: ${err.message}`)
    }
  }

  return (
    <section className="narrow-page">
      <div className="card stack-md">
        <div>
          <h2 className="section-title">Seed Firestore</h2>
          <p className="muted">
            Populate Firestore with the demo campus vendors and sample menus from{' '}
            <code>vendors.json</code>.
          </p>
        </div>
        <div>
          <button type="button" className="btn btn-auto" onClick={handleSeed}>
            Load demo data
          </button>
        </div>
        {message && (
          <p className="status-banner" role="status">
            {message}
          </p>
        )}
      </div>
    </section>
  )
}

export default SeedPage
