// src/app/auth/layout.jsx
// Layout pour les pages d'authentification
import React from 'react';
import { useAuth } from '../../hooks';
import { Navigate } from 'react-router-dom';

const AuthLayout = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="app-loading">
        <div className="loader"></div>
        <p>Chargement...</p>
      </div>
    );
  }
  
  // Si déjà authentifié, rediriger vers le dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return (
    <div className="auth-layout">
      {children}
    </div>
  );
};

export default AuthLayout;
