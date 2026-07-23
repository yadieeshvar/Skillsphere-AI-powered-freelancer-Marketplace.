import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

/**
 * ProtectedRoute
 *
 * Props:
 *   role            - single required role string (e.g. "freelancer" | "client" | "admin")
 *   allowedRoles    - array of allowed role strings (alternative to single role)
 *   redirectTo      - custom redirect path when not authenticated
 *   children        - the page to render when access is granted
 *
 * Redirect logic when role mismatch:
 *   - Freelancer visiting client-only pages → /dashboard/freelancer
 *   - Client visiting freelancer-only pages → /dashboard/client
 *   - Admin fallback → /dashboard/admin
 */
export default function ProtectedRoute({ children, role, allowedRoles, redirectTo }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const location = useLocation();

  // Not logged in → send to login
  if (!isAuthenticated) {
    const fallback = redirectTo || `/login?returnTo=${encodeURIComponent(location.pathname)}`;
    return <Navigate to={fallback} replace />;
  }

  // Build the set of roles that are allowed
  const permitted = allowedRoles ?? (role ? [role] : null);

  // Role check — if a restriction exists and user's role is not in it
  if (permitted && !permitted.includes(user?.role)) {
    if (user?.role === 'freelancer') return <Navigate to="/dashboard/freelancer" replace />;
    if (user?.role === 'client') return <Navigate to="/dashboard/client" replace />;
    if (user?.role === 'admin') return <Navigate to="/dashboard/admin" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
