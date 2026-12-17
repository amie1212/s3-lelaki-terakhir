import { useState } from 'react'
import { Timestamp } from 'firebase/firestore'
import { useSubscription } from '../hooks/useSubscription.js'
import {
  addMenuItem,
  deleteMenuItem,
  setItemAvailable,
  subscribeToMenu,
} from '../services/vendors.js'

const EMPTY = {
  name: '',
  description: '',
  price: '',
  category: '',
  photoUrl: '',
  special: false,
  specialEndsAt: '',
}

function MenuManager({ vendorId }) {
  const { data: menu, error: loadError } = useSubscription(subscribeToMenu, [vendorId], [])
  const [values, setValues] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target
    setValues((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  async function handleAdd(e) {
    e.preventDefault()
    if (busy) return
    const price = Number(values.price)
    if (!values.name.trim() || !Number.isFinite(price) || price <= 0) {
      return setError('Name and a price above 0 are required.')
    }
    if (values.special) {
      const endDate = new Date(values.specialEndsAt)
      if (Number.isNaN(endDate.getTime()) || endDate <= new Date()) {
        return setError('Choose a future time for the special to end.')
      }
    }
    setError('')
    setBusy(true)
    try {
      await addMenuItem(vendorId, {
        name: values.name.trim(),
        description: values.description,
        price,
        category: values.category,
        photoUrl: values.photoUrl.trim(),
        special: values.special,
        specialEndsAt: values.special
          ? Timestamp.fromDate(new Date(values.specialEndsAt))
          : null,
      })
      setValues(EMPTY)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleAvailable(item, available) {
    setError('')
    try {
      await setItemAvailable(vendorId, item.id, available)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(item) {
    setError('')
    try {
      await deleteMenuItem(vendorId, item.id)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      {loadError && (
        <p className="field-error" role="alert">
          {loadError}
        </p>
      )}
      <div className="dash-grid">
        <ul className="card cart-list">
          {menu.map((item) => (
            <li key={item.id} className="cart-line">
              <div>
                <p className="cart-name">
                  {item.name} · RM {Number(item.price).toFixed(2)}
                </p>
                <p className="muted">
                  {item.category}
                  {item.special
                    ? ` · special until ${
                        item.specialEndsAt?.toDate
                          ? item.specialEndsAt
                              .toDate()
                              .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : '—'
                      }`
                    : ''}
                </p>
              </div>
              <label>
                <input
                  type="checkbox"
                  checked={Boolean(item.available)}
                  onChange={(e) => handleAvailable(item, e.target.checked)}
                />{' '}
                Available
              </label>
              <button
                type="button"
                className="link danger"
                onClick={() => handleDelete(item)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>

        <form className="card form" onSubmit={handleAdd}>
          <h3>Add an item</h3>

          <label htmlFor="item-name">Name</label>
          <input id="item-name" name="name" value={values.name} onChange={handleChange} />

          <label htmlFor="item-description">Description</label>
          <input
            id="item-description"
            name="description"
            value={values.description}
            onChange={handleChange}
          />

          <label htmlFor="item-price">Price (RM)</label>
          <input
            id="item-price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={values.price}
            onChange={handleChange}
          />

          <label htmlFor="item-category">Category</label>
          <input
            id="item-category"
            name="category"
            value={values.category}
            onChange={handleChange}
          />

          <label htmlFor="item-photo">Photo link (optional)</label>
          <input
            id="item-photo"
            name="photoUrl"
            value={values.photoUrl}
            onChange={handleChange}
            placeholder="https://…"
          />

          <label>
            <input
              type="checkbox"
              name="special"
              checked={values.special}
              onChange={handleChange}
            />{' '}
            Today&apos;s special
          </label>
          {values.special && (
            <>
              <label htmlFor="item-special-ends">Special ends at</label>
              <input
                id="item-special-ends"
                name="specialEndsAt"
                type="datetime-local"
                value={values.specialEndsAt}
                onChange={handleChange}
              />
            </>
          )}

          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn" disabled={busy}>
            {busy ? 'Adding…' : 'Add item'}
          </button>
        </form>
      </div>
    </>
  )
}

export default MenuManager
