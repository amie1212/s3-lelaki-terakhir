import { useState, useEffect } from 'react'
import { Link } from 'react-router'
import { ArrowRightIcon, ClockIcon, SparklesIcon } from './Icons.jsx'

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
    <div className="specials-grid">
      {specials.map((special) => (
        <Link key={special.id} to={`/vendor/${special.vendorId}`} className="card special-card">
          <div>
            <div className="special-eyebrow">
              <span className="tag tag-amber">
                <SparklesIcon size={13} />
                Daily Special
              </span>
              <span className="special-vendor">{special.vendorName}</span>
            </div>
            <h3 className="special-title">{special.name}</h3>
            {special.description && <p className="special-desc">{special.description}</p>}
          </div>

          <div className="special-right">
            <p className="special-price">RM {Number(special.price).toFixed(2)}</p>
            <span className="special-countdown">
              <ClockIcon size={13} />
              Ends in {formatLeft(endTime(special), now)}
            </span>
            <span className="special-cta">
              Order now
              <ArrowRightIcon size={14} />
            </span>
          </div>
        </Link>
      ))}
    </div>
  )
}

export default SpecialBanner
