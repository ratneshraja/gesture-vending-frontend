import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

// ✅ isLoading guard added — prevents AdminDashboard from mounting (and firing API calls)
// before AuthContext has finished hydrating from localStorage.
// This was the root cause of the 403 flicker: the component mounted, called fetchData(),
// but the axios Authorization header wasn't set yet.
function ProtectedRoute({ children, roles = [] }) {
  const { isAuthenticated, role, isLoading } = useAuth();

  // ✅ Wait for auth state to be ready before making any routing decisions
  if (isLoading) {
    return null; // or replace with a spinner if you prefer
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (roles.length && !roles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;