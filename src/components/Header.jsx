import { useState } from 'react'
import { NavLink, Link, useLocation, useNavigate } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import { BagIcon, BrandMark, CloseIcon, MenuIcon } from './Icons.jsx'

function getInitial(user) {
  const source = user?.displayName || user?.email || 'U'
  return source.trim().charAt(0).toUpperCase()
}

function Header() {
  const { count } = useCart()
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [openPath, setOpenPath] = useState(null)
  const menuOpen = openPath === location.pathname

  function toggleMenu() {
    setOpenPath((prev) => (prev === location.pathname ? null : location.pathname))
  }

  function closeMenu() {
    setOpenPath(null)
  }

  async function handleLogout() {
    setOpenPath(null)
    await logout()
    navigate('/')
  }

  const displayName = user?.displayName || user?.email || ''

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo-link" onClick={closeMenu}>
          <BrandMark size={28} />
          <h1 className="logo">CampusEats</h1>
        </Link>

        <nav className="nav" aria-label="Main navigation">
          <div className="nav-links">
            <NavLink to="/" end>
              Vendors
            </NavLink>
            {role === 'vendor' && <NavLink to="/dashboard">Dashboard</NavLink>}
            {role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
            {role === 'student' && <NavLink to="/become-vendor">Sell food</NavLink>}
            <NavLink to="/orders">My Orders</NavLink>
            {user && <NavLink to="/favourites">Favourites</NavLink>}
            {user && <NavLink to="/promos">Promos</NavLink>}
          </div>

          <div className="header-actions">
            <NavLink to="/cart" className="cart" aria-label={`Cart with ${count} items`}>
              <BagIcon size={16} />
              <span>Cart</span>
              <span className="badge">{count}</span>
            </NavLink>

            {user ? (
              <>
                <span className="user-chip" title={role ? `${displayName} (${role})` : displayName}>
                  <span className="user-avatar" aria-hidden="true">
                    {getInitial(user)}
                  </span>
                  <span className="user-name">{displayName}</span>
                  {role && <span className="user-role">· {role}</span>}
                </span>
                <button type="button" className="nav-logout" onClick={handleLogout}>
                  Log out
                </button>
              </>
            ) : (
              <NavLink to="/login" className="nav-login">
                Log in
              </NavLink>
            )}
          </div>
        </nav>

        <div className="mobile-quick-actions">
          <NavLink
            to="/cart"
            className="cart"
            aria-label={`Cart with ${count} items`}
            onClick={closeMenu}
          >
            <BagIcon size={16} />
            <span className="badge">{count}</span>
          </NavLink>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={toggleMenu}
          >
            {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      <div id="mobile-nav-drawer" className={`mobile-drawer${menuOpen ? ' open' : ''}`}>
        <nav className="mobile-drawer-links" aria-label="Mobile navigation">
          <NavLink to="/" end onClick={closeMenu}>
            Vendors
          </NavLink>
          {role === 'vendor' && (
            <NavLink to="/dashboard" onClick={closeMenu}>
              Dashboard
            </NavLink>
          )}
          {role === 'admin' && (
            <NavLink to="/admin" onClick={closeMenu}>
              Admin
            </NavLink>
          )}
          {role === 'student' && (
            <NavLink to="/become-vendor" onClick={closeMenu}>
              Sell food
            </NavLink>
          )}
          <NavLink to="/orders" onClick={closeMenu}>
            My Orders
          </NavLink>
          {user && (
            <NavLink to="/favourites" onClick={closeMenu}>
              Favourites
            </NavLink>
          )}
          {user && (
            <NavLink to="/promos" onClick={closeMenu}>
              Promos
            </NavLink>
          )}
        </nav>

        <div className="mobile-drawer-footer">
          {user ? (
            <>
              <span className="user-chip">
                <span className="user-avatar" aria-hidden="true">
                  {getInitial(user)}
                </span>
                <span className="user-name">{displayName}</span>
                {role && <span className="user-role">· {role}</span>}
              </span>
              <button type="button" className="btn btn-outline btn-small" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <Link to="/login" className="btn" onClick={closeMenu}>
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
