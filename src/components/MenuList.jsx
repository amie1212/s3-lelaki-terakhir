import { useState } from 'react'
import { useCart } from '../hooks/useCart.js'
import { useFavourites } from '../features/favourites/useFavourites.js'
import MenuItemCard from './MenuItemCard.jsx'

function MenuList({ items, onAdd, shopClosed = false }) {
  const { addToCart } = useCart()
  const { isFavourite, toggleFavourite, signedIn } = useFavourites()
  const [favError, setFavError] = useState(null)
  const handleAdd = onAdd || addToCart

  async function handleToggleFavourite(item) {
    setFavError(null)
    try {
      await toggleFavourite(item)
    } catch (err) {
      setFavError(err.message)
    }
  }

  if (!items || items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>
  }

  return (
    <>
      {favError && <p className="field-error" style={{ marginBottom: '0.75rem' }}>{favError}</p>}
      <div className="grid">
        {items.map((item) => (
          <MenuItemCard
            key={item.id}
            item={item}
            onAdd={handleAdd}
            isFavourite={isFavourite(item.id)}
            onToggleFavourite={signedIn ? handleToggleFavourite : null}
            shopClosed={shopClosed}
          />
        ))}
      </div>
    </>
  )
}

export default MenuList
