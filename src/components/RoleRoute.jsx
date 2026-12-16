import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { Loading } from './Status.jsx'

// UI only: the real protection is firestore.rules.
function RoleRoute({ roles }) {
  const { user, role, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (!roles.includes(role)) {
    return <p className="card">This page is for {roles.join(' or ')} accounts.</p>
  }
  return <Outlet />
}

export default RoleRoute
