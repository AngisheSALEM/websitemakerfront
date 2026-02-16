// src/app/page.jsx
// Page d'accueil (route racine)
import React from 'react';
import { useAuth } from '../hooks';
import { Navigate } from 'react-router-dom';
import Landing from '../components/Landing/Landing';

const HomePage = () => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="app-loading">
        <div className="loader"></div>
        <p>Chargement...</p>
      </div>
    );
  }
  
  // Si l'utilisateur est authentifié, rediriger vers le dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  
  // Sinon, afficher la landing page
  return <Landing />;
};

export default HomePage;
