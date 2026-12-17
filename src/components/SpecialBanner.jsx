import { useState, useEffect } from 'react'
import { Link } from 'react-router'

const pad = (n) => String(n).padStart(2, '0')

// specialEndsAt is a Firestore Timestamp; fall back to 22:00 if a shop has not set one.
function endTime(special) {
  if (special.specialEndsAt?.toDate) return special.specialEndsAt.toDate()
  const end = new Date()
  end.setHours(22, 0, 0, 0)
  return end
}

function formatLeft(end, now) {
  const diff = end - now
  if (diff <= 0) return 'Ended'
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}

function SpecialBanner({ specials }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  if (!specials || specials.length === 0) return null

  return (
    <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
      {specials.map((special) => {
        const left = formatLeft(endTime(special), now)
        const ended = left === 'Ended'
        return (
        <Link
          key={`${special.vendorId}-${special.id}`}
          to={`/vendor/${special.vendorId}`}
          className="card"
          style={{
            borderLeft: '4px solid var(--green)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            textDecoration: 'none',
            color: 'inherit',
          }}
        >
          <div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span className="tag">Daily Special</span>
              <span className="muted" style={{ fontSize: '0.85rem' }}>
                {special.vendorName}
              </span>
            </div>
            <h3 style={{ margin: '0.35rem 0' }}>{special.name}</h3>
            <p className="muted" style={{ margin: 0 }}>
              {special.description}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p className="price" style={{ margin: 0, color: 'var(--green)' }}>
              RM {Number(special.price).toFixed(2)}
            </p>
            <p className="muted" style={{ margin: '0.2rem 0', fontWeight: 600 }}>
              {ended ? 'Offer ended' : `Ends in: ${left}`}
            </p>
            {!ended && (
              <span style={{ fontSize: '0.85rem', color: 'var(--green)', fontWeight: 600 }}>
                Order now →
              </span>
            )}
          </div>
        </Link>
        )
      })}
    </div>
  )
}

export default SpecialBanner
