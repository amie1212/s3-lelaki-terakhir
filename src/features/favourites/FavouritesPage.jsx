// Feature: favourites · 2416229
// Owner: 2416229
import { useState } from 'react'
import { Link } from 'react-router'
import { useCart } from '../../hooks/useCart.js'
import { useVendors } from '../../hooks/useVendors.js'
import { ErrorMessage, Loading } from '../../components/Status.jsx'
import { toCartItem } from './favourites.js'
import { useFavourites } from './useFavourites.js'

function FavouritesPage() {
  const { favourites, remove, loading, error } = useFavourites()
  const { vendors } = useVendors()
  const { addToCart, count } = useCart()
  const [addedId, setAddedId] = useState(null)
  const [actionError, setActionError] = useState(null)

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />

  const vendorById = new Map(vendors.map((v) => [v.id, v]))

  function handleReorder(fav) {
    const liveVendor = vendorById.get(fav.vendorId)
    addToCart(toCartItem(fav, liveVendor))
    setAddedId(fav.id)
  }

  async function handleRemove(itemId) {
    setActionError(null)
    try {
      await remove(itemId)
    } catch (err) {
      setActionError(err.message)
    }
  }

  return (
    <section>
      <div className="row">
        <h2 className="section-title" style={{ margin: 0 }}>
          My Favourites
        </h2>
        {count > 0 && (
          <Link to="/cart" className="btn btn-small" style={{ textDecoration: 'none', color: '#fff' }}>
            Go to cart ({count})
          </Link>
        )}
      </div>

      {actionError && <ErrorMessage message={actionError} />}

      {favourites.length === 0 ? (
        <div className="card" style={{ marginTop: '1rem' }}>
          <p className="muted">
            You have not saved any favourite items yet. Tap <strong>♡ Save</strong> on any menu item
            to reorder it quickly here.
          </p>
          <p style={{ marginTop: '0.75rem', marginBottom: 0 }}>
            <Link to="/">Browse campus shops →</Link>
          </p>
        </div>
      ) : (
        <div className="grid" style={{ marginTop: '1rem' }}>
          {favourites.map((fav) => (
            <article key={fav.id} className="card fav-card">
              <div className="row">
                {fav.category ? <p className="tag">{fav.category}</p> : <span />}
                <button
                  type="button"
                  className="link danger"
                  onClick={() => handleRemove(fav.id)}
                >
                  Remove
                </button>
              </div>
              <h3>{fav.name}</h3>
              {fav.vendorId && (
                <p className="muted">
                  From <Link to={`/vendor/${fav.vendorId}`}>{fav.vendorName || fav.vendorId}</Link>
                </p>
              )}
              {fav.description && <p className="muted">{fav.description}</p>}
              <p className="price">RM {Number(fav.price).toFixed(2)}</p>
              <button
                type="button"
                className="btn"
                onClick={() => handleReorder(fav)}
              >
                {addedId === fav.id ? 'Added to cart ✓' : 'Reorder'}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default FavouritesPage
