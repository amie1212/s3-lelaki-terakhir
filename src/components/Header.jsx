import { NavLink, Link, useNavigate } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'

function Header() {
  const { count, clearCart } = useCart()
  const { user, profile, role, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    clearCart()
    navigate('/')
  }

  return (
    <header className="header">
      <Link to="/" className="logo-link">
        <h1 className="logo">CampusEats</h1>
      </Link>
      <nav className="nav">
        <NavLink to="/" end>
          Vendors
        </NavLink>
        {role === 'vendor' && <NavLink to="/dashboard">Dashboard</NavLink>}
        {role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        {role === 'student' && <NavLink to="/become-vendor">Sell food</NavLink>}
        <NavLink to="/orders">
          My Orders
        </NavLink>
        {user && <NavLink to="/favourites">Favourites</NavLink>}
        {user && <NavLink to="/promos">Promos</NavLink>}
        <NavLink to="/cart" className="cart">
          Cart <span className="badge">{count}</span>
        </NavLink>
        {user ? (
          <>
            <span className="user-name">
              Hi, {profile?.name || user.displayName || user.email}
              {role ? ` (${role})` : ''}
            </span>
            <button type="button" className="link" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <NavLink to="/login">Log in</NavLink>
        )}
      </nav>
    </header>
  )
}

export default Header
