import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

// Wraps pages that need an account. After logging in, the shopper comes back to the same page.
export default function RequireLogin() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  return user ? <Outlet /> : <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />;
}
