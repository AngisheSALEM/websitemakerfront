// src/App.jsx
// Application principale avec le nouveau système de routing App Router
import React, { useEffect } from 'react';
import AppRouter from './lib/router/AppRouter';
import { autoMigrateOnAppStart } from './utils/securityMigration';

function App() {
  // Auto-migration sécurisée au démarrage
  useEffect(() => {
    autoMigrateOnAppStart();
  }, []);

  // Appliquer le thème sauvegardé au démarrage
  useEffect(() => {
    const savedTheme = localStorage.getItem('app-theme');
    
    if (savedTheme) {
      if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else if (savedTheme === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
      } else {
        // system - enlever l'attribut pour utiliser le thème système
        document.documentElement.removeAttribute('data-theme');
      }
    }
  }, []);

  return <AppRouter />;
}

export default App;