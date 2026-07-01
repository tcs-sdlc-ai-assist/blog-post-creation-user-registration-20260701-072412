import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

/**
 * RouteGuard
 * Protects child routes/components from unauthenticated access.
 * If user is not authenticated, redirects to home page with an unauthorized message.
 *
 * Usage:
 * <RouteGuard>
 *   <ProtectedComponent />
 * </RouteGuard>
 */
function RouteGuard({ children }) {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  if (!user) {
    // Optionally, pass state for unauthorized message
    return (
      <Navigate
        to="/"
        replace
        state={{
          from: location,
          unauthorized: true,
        }}
      />
    );
  }

  return children;
}

export default RouteGuard;