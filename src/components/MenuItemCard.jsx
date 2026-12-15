import FavouriteButton from '../features/favourites/FavouriteButton.jsx'

function MenuItemCard({ item, onAdd, isFavourite = false, onToggleFavourite = null }) {
  return (
    <article className="card menu-card">
      {item.photoUrl ? (
        <img className="photo" src={item.photoUrl} alt={item.name} />
      ) : (
        <div className="thumb" aria-hidden="true">{item.name.charAt(0)}</div>
      )}
      <div className="row menu-card-head">
        <p className="tag">{item.category}</p>
        {onToggleFavourite && (
          <FavouriteButton
            saved={isFavourite}
            onToggle={() => onToggleFavourite(item)}
            itemName={item.name}
          />
        )}
      </div>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>
      <button
        className="btn"
        disabled={!item.available}
        onClick={() => onAdd(item)}
      >
        {item.available ? 'Add to cart' : 'Sold out'}
      </button>
    </article>
  )
}

export default MenuItemCard
