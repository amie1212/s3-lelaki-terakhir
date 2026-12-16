import { useEffect, useRef, useState } from 'react'
import FavouriteButton from '../features/favourites/FavouriteButton.jsx'
import { CheckIcon, PlusIcon, SparklesIcon } from './Icons.jsx'

function MenuItemCard({ item, onAdd, isFavourite = false, onToggleFavourite = null }) {
  const [justAdded, setJustAdded] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  function handleAddClick() {
    onAdd(item)
    setJustAdded(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setJustAdded(false), 1200)
  }

  return (
    <article className="card menu-card">
      {item.photoUrl && <img className="photo" src={item.photoUrl} alt={item.name} />}

      <div className="menu-card-top">
        <div className="menu-card-tags">
          {item.category && <span className="tag">{item.category}</span>}
          {item.popular && (
            <span className="tag tag-amber">
              <SparklesIcon size={12} />
              Popular
            </span>
          )}
        </div>
        {onToggleFavourite && (
          <FavouriteButton
            saved={isFavourite}
            onToggle={() => onToggleFavourite(item)}
            itemName={item.name}
          />
        )}
      </div>

      <div className="menu-card-body">
        <h3>{item.name}</h3>
        {item.description && <p className="muted">{item.description}</p>}
      </div>

      <div className="menu-card-footer">
        <p className="price">RM {Number(item.price).toFixed(2)}</p>
        <button
          type="button"
          className={`btn btn-add${justAdded ? ' added' : ''}`}
          disabled={!item.available}
          onClick={handleAddClick}
        >
          {!item.available ? (
            'Sold out'
          ) : justAdded ? (
            <>
              <CheckIcon size={15} />
              Added
            </>
          ) : (
            <>
              <PlusIcon size={15} />
              Add
            </>
          )}
        </button>
      </div>
    </article>
  )
}

export default MenuItemCard
