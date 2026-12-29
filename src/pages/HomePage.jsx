import { Link } from 'react-router'
import { useVendors } from '../hooks/useVendors.js'
import { useSpecials } from '../hooks/useSpecials.js'
import { useAuth } from '../hooks/useAuth.js'
import { useOnlineStatus } from '../hooks/useOnlineStatus.js'
import VendorCard from '../components/VendorCard.jsx'
import SpecialBanner from '../components/SpecialBanner.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'

function HomePage() {
  const { vendors, loading, error, reload } = useVendors()
  const { user, profile } = useAuth()
  const { specials } = useSpecials(vendors)
  const online = useOnlineStatus()

  if (loading) return <Loading />
  if (!online && vendors.length === 0) {
    return <p className="muted">Connect once to download the menus.</p>
  }
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  const displayName = profile?.name || user?.displayName || user?.email || ''

  return (
    <>
      {specials.length > 0 && (
        <section>
          <h2 className="section-title">
            {user ? `Today's special for ${displayName}` : "Today's special"}
          </h2>
          {user ? (
            <SpecialBanner specials={specials} />
          ) : (
            <div
              className="card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
                flexWrap: 'wrap',
              }}
            >
              <p className="muted" style={{ margin: 0 }}>
                Log in to see today&apos;s special
              </p>
              <Link
                to="/login"
                className="btn btn-small"
                style={{ width: 'auto', color: '#fff', textDecoration: 'none' }}
              >
                Log in
              </Link>
            </div>
          )}
        </section>
      )}

      <section>
        <h2 className="section-title">Choose a vendor</h2>
        <div className="vendor-grid">
          {vendors.map((vendor) => (
            <VendorCard key={vendor.id} vendor={vendor} />
          ))}
        </div>
      </section>
    </>
  )
}

export default HomePage
