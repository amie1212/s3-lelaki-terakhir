import { useState } from 'react'
import { useCart } from '../hooks/useCart.js'
import { useFavourites } from '../features/favourites/useFavourites.js'
import MenuItemCard from './MenuItemCard.jsx'

function MenuList({ items, onAdd }) {
  const { addToCart } = useCart()
  const { isFavourite, toggleFavourite, signedIn } = useFavourites()
  const [favError, setFavError] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('All')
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
    return (
      <div className="card empty-state">
        <h3>No items on this menu yet</h3>
        <p className="muted">Check back soon once the vendor adds dishes.</p>
      </div>
    )
  }

  const uniqueCategories = [...new Set(items.map((item) => item.category?.trim()).filter(Boolean))]
  const categories = ['All', ...uniqueCategories]
  const activeCategory = categories.includes(selectedCategory) ? selectedCategory : 'All'
  const visibleItems =
    activeCategory === 'All'
      ? items
      : items.filter((item) => item.category?.trim() === activeCategory)

  return (
    <>
      {favError && (
        <p className="field-error mb-md" role="alert">
          {favError}
        </p>
      )}

      <div className="menu-toolbar">
        {uniqueCategories.length >= 2 ? (
          <div className="pill-tabs" role="group" aria-label="Filter menu by category">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={`pill-tab${activeCategory === category ? ' active' : ''}`}
                onClick={() => setSelectedCategory(category)}
                aria-pressed={activeCategory === category}
              >
                {category}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <span className="section-count">
          {visibleItems.length} {visibleItems.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      <div className="grid">
        {visibleItems.map((item) => (
          <MenuItemCard
            key={item.id}
            item={item}
            onAdd={handleAdd}
            isFavourite={isFavourite(item.id)}
            onToggleFavourite={signedIn ? handleToggleFavourite : null}
          />
        ))}
      </div>
    </>
  )
}

export default MenuList
