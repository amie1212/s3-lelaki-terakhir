// Feature: favourites · 2416229
// Owner: 2416229
import { useState } from 'react'
import { HeartIcon } from '../../components/Icons.jsx'

// Heart button rendered on each menu item card for signed-in users.
function FavouriteButton({ saved, onToggle, itemName }) {
  const [busy, setBusy] = useState(false)

  async function handleClick() {
    if (busy) return
    setBusy(true)
    try {
      await onToggle()
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      className={saved ? 'fav-btn saved' : 'fav-btn'}
      onClick={handleClick}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${itemName} from favourites` : `Save ${itemName} to favourites`}
      title={saved ? 'Remove from favourites' : 'Save to favourites'}
    >
      <HeartIcon size={14} filled={saved} />
      <span>{saved ? 'Saved' : 'Save'}</span>
    </button>
  )
}

export default FavouriteButton
