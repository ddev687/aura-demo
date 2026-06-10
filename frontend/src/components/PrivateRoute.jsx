import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  console.log('🔒 PrivateRoute: Checking access - loading:', loading, 'user:', !!user);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    console.log('🚪 PrivateRoute: No user, redirecting to /auth');
    return <Navigate to="/auth" replace />;
  }

  console.log('✅ PrivateRoute: User authenticated, allowing access');
  return children;
};
