import { useState } from 'react'
import { Link } from 'react-router'
import { useVendors } from '../hooks/useVendors.js'
import { useSpecials } from '../hooks/useSpecials.js'
import { useAuth } from '../hooks/useAuth.js'
import VendorCard from '../components/VendorCard.jsx'
import SpecialBanner from '../components/SpecialBanner.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import { CloseIcon, SearchIcon, SparklesIcon } from '../components/Icons.jsx'

function HomePage() {
  const { vendors, loading, error, reload } = useVendors()
  const { user } = useAuth()
  const { specials } = useSpecials(vendors)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  const displayName = user?.displayName || user?.email || ''
  const openCount = vendors.filter((v) => v.isOpen).length
  const normalizedQuery = query.trim().toLowerCase()

  const filteredVendors = vendors.filter((vendor) => {
    if (statusFilter === 'open' && !vendor.isOpen) return false
    if (!normalizedQuery) return true
    const haystack = `${vendor.name} ${vendor.location || ''}`.toLowerCase()
    return haystack.includes(normalizedQuery)
  })

  const hasFilters = Boolean(normalizedQuery) || statusFilter !== 'all'

  return (
    <>
      <section className="hero">
        <span className="hero-eyebrow">
          <span className="hero-eyebrow-dot" aria-hidden="true" />
          IIUM Campus &middot; Live Queue
        </span>
        <h2 className="hero-title">Order ahead, skip the queue.</h2>
        <p className="hero-subtitle">
          Check live wait times across campus cafés and pick up your meal right when it&apos;s ready.
        </p>

        <div className="filter-bar">
          <div className="search-input-wrap">
            <span className="search-input-icon">
              <SearchIcon size={17} />
            </span>
            <input
              type="search"
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search shops or locations…"
              aria-label="Search shops or locations"
            />
            {query && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                <CloseIcon size={14} />
              </button>
            )}
          </div>

          <div className="pill-tabs" role="group" aria-label="Filter shops by status">
            <button
              type="button"
              className={`pill-tab${statusFilter === 'all' ? ' active' : ''}`}
              onClick={() => setStatusFilter('all')}
              aria-pressed={statusFilter === 'all'}
            >
              All <span className="tabular">({vendors.length})</span>
            </button>
            <button
              type="button"
              className={`pill-tab${statusFilter === 'open' ? ' active' : ''}`}
              onClick={() => setStatusFilter('open')}
              aria-pressed={statusFilter === 'open'}
            >
              Open now <span className="tabular">({openCount})</span>
            </button>
          </div>
        </div>
      </section>

      {specials.length > 0 && (
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">
              {user ? `Today's special for ${displayName}` : "Today's special"}
            </h2>
          </div>
          {user ? (
            <SpecialBanner specials={specials} />
          ) : (
            <div className="special-invite">
              <div className="special-invite-copy">
                <SparklesIcon size={18} className="special-invite-icon" />
                <span>Log in to unlock today&apos;s campus specials and countdown deals.</span>
              </div>
              <Link to="/login" className="btn btn-small">
                Log in
              </Link>
            </div>
          )}
        </section>
      )}

      <section className="section-block">
        <div className="section-header">
          <h2 className="section-title">Choose a vendor</h2>
          <span className="section-count">
            {hasFilters
              ? `${filteredVendors.length} of ${vendors.length} shops`
              : `${vendors.length} ${vendors.length === 1 ? 'shop' : 'shops'}`}
          </span>
        </div>

        {filteredVendors.length === 0 ? (
          <div className="card empty-state">
            <div className="empty-state-icon">
              <SearchIcon size={22} />
            </div>
            <h3>No shops match your filter</h3>
            <p className="muted">Try a different shop name, location, or switch back to all shops.</p>
            <button
              type="button"
              className="btn btn-outline btn-small"
              onClick={() => {
                setQuery('')
                setStatusFilter('all')
              }}
            >
              Clear filter
            </button>
          </div>
        ) : (
          <div className="vendor-grid">
            {filteredVendors.map((vendor) => (
              <VendorCard key={vendor.id} vendor={vendor} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}

export default HomePage
