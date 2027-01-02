// Feature: favourites · 2416229
// Owner: 2416229

// Heart button rendered on each menu item card for signed-in users.
// Fires the Firestore write without awaiting so offline toggles update at once.
function FavouriteButton({ saved, onToggle, itemName }) {
  return (
    <button
      type="button"
      className={saved ? 'fav-btn saved' : 'fav-btn'}
      onClick={onToggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${itemName} from favourites` : `Save ${itemName} to favourites`}
      title={saved ? 'Remove from favourites' : 'Save to favourites'}
    >
      {saved ? '♥ Saved' : '♡ Save'}
    </button>
  )
}

export default FavouriteButton
