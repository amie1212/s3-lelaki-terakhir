// Feature: favourites · 2416229
// Owner: 2416229
// Reviewed and fixed by 2417175: reorder now checks the live menu and shop.
import { useState } from 'react'
import { Link } from 'react-router'
import { useCart } from '../../hooks/useCart.js'
import { useVendors } from '../../hooks/useVendors.js'
import { ErrorMessage, Loading } from '../../components/Status.jsx'
import { getLiveMenuItem, toCartItem } from './favourites.js'
import { useFavourites } from './useFavourites.js'

function FavouritesPage() {
  const { favourites, remove, loading, error } = useFavourites()
  const {
    vendors,
    loading: vendorsLoading,
    error: vendorsError,
    reload: reloadVendors,
  } = useVendors()
  const { addToCart, count } = useCart()
  const [addedId, setAddedId] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState(null)

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />

  const vendorById = new Map(vendors.map((v) => [v.id, v]))

  async function handleReorder(fav) {
    if (busyId) return
    setActionError(null)
    const liveVendor = vendorById.get(fav.vendorId)
    if (!liveVendor) {
      setActionError('That shop is no longer available.')
      return
    }
    if (liveVendor.isOpen === false) {
      setActionError('That shop is closed right now.')
      return
    }

    setBusyId(fav.id)
    try {
      const liveItem = await getLiveMenuItem(fav)
      if (!liveItem || liveItem.available === false) {
        setActionError(`"${fav.name}" is sold out or no longer on the menu.`)
        return
      }
      const livePrice = Number(liveItem.price)
      if (!Number.isFinite(livePrice) || livePrice <= 0) {
        setActionError(`"${fav.name}" has no valid price right now.`)
        return
      }
      addToCart(toCartItem(fav, liveVendor, liveItem))
      setAddedId(fav.id)
    } catch (err) {
      setActionError(`Could not check the live menu: ${err.message}`)
    } finally {
      setBusyId(null)
    }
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

      {vendorsError && (
        <ErrorMessage
          message={vendorsError}
          onRetry={reloadVendors}
        />
      )}
      {actionError && <ErrorMessage message={actionError} prefix="" />}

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
          {favourites.map((fav) => {
            const liveVendor = vendorById.get(fav.vendorId)
            const shopGone =
              !vendorsLoading && !vendorsError && !liveVendor
            const shopClosed =
              !vendorsLoading && !vendorsError && liveVendor?.isOpen === false
            const reorderDisabled =
              vendorsLoading ||
              Boolean(vendorsError) ||
              Boolean(busyId) ||
              shopGone ||
              shopClosed

            return (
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
                  disabled={reorderDisabled}
                  onClick={() => handleReorder(fav)}
                >
                  {busyId === fav.id
                    ? 'Checking…'
                    : addedId === fav.id
                      ? 'Added to cart ✓'
                      : vendorsLoading
                        ? 'Checking shop…'
                        : 'Reorder'}
                </button>
                {shopGone && (
                  <p className="field-error" role="alert">
                    This shop is no longer available.
                  </p>
                )}
                {shopClosed && (
                  <p className="field-error" role="alert">
                    This shop is closed right now.
                  </p>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default FavouritesPage
