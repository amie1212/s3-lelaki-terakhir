import { useState } from 'react'
import { seedDemoData } from '../services/vendors.js'

function SeedPage() {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSeed() {
    setBusy(true)
    setMessage('Seeding…')
    try {
      const res = await fetch('/api/vendors.json')
      if (!res.ok) throw new Error(`Could not read vendors.json (HTTP ${res.status})`)
      const vendors = await res.json()
      await seedDemoData(vendors)
      setMessage(`Done: ${vendors.length} vendors written to Firestore.`)
    } catch (err) {
      setMessage(`Failed: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card">
      <h2 className="section-title">Seed Firestore</h2>
      <button className="btn" onClick={handleSeed} disabled={busy}>
        {busy ? 'Seeding…' : 'Load demo data'}
      </button>
      {message && <p>{message}</p>}
    </section>
  )
}

export default SeedPage
