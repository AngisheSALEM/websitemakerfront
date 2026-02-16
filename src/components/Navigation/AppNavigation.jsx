// src/components/Navigation/AppNavigation.jsx
// ⚠️ FICHIER D'EXEMPLE - NON UTILISÉ DANS L'APPLICATION
// Exemple d'utilisation du système de routing dans un composant de navigation
import React from 'react';
import { Link, useActiveRoute, useRouter } from '../../lib/router';

const AppNavigation = () => {
  const router = useRouter();
  const isDashboardActive = useActiveRoute('/dashboard');
  const isCanvasActive = useActiveRoute('/canvas');
  const isHostingActive = useActiveRoute('/hosting');
  
  const handleLogout = () => {
    // Logique de déconnexion
    localStorage.removeItem('token');
    router.push('/');
  };
  
  return (
    <nav className="app-navigation">
      <div className="nav-brand">
        <Link href="/">
          <h2>WebsiteMaker</h2>
        </Link>
      </div>
      
      <div className="nav-links">
        <Link 
          href="/dashboard" 
          className={isDashboardActive ? 'nav-link active' : 'nav-link'}
        >
          Dashboard
        </Link>
        
        <Link 
          href="/dashboard/projects" 
          className="nav-link"
        >
          Projets
        </Link>
        
        {/* Exemple avec paramètres dynamiques */}
        <Link 
          href="/canvas/[projectId]" 
          params={{ projectId: 'new' }}
          className={isCanvasActive ? 'nav-link active' : 'nav-link'}
        >
          Nouveau Canvas
        </Link>
        
        <Link 
          href="/hosting" 
          className={isHostingActive ? 'nav-link active' : 'nav-link'}
        >
          Hébergement
        </Link>
        
        {/* Exemple avec query parameters */}
        <Link 
          href="/dashboard/projects" 
          searchParams={{ filter: 'recent', sort: 'date' }}
          className="nav-link"
        >
          Projets récents
        </Link>
      </div>
      
      <div className="nav-actions">
        <button onClick={handleLogout} className="logout-btn">
          Déconnexion
        </button>
      </div>
      
      <style jsx>{`
        .app-navigation {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 2rem;
          background: white;
          border-bottom: 1px solid #e5e7eb;
        }
        
        .nav-brand h2 {
          color: #3b82f6;
          margin: 0;
          font-size: 1.5rem;
          font-weight: 700;
        }
        
        .nav-links {
          display: flex;
          gap: 2rem;
        }
        
        .nav-link {
          color: #6b7280;
          text-decoration: none;
          font-weight: 500;
          padding: 0.5rem 1rem;
          border-radius: 0.375rem;
          transition: all 0.2s;
        }
        
        .nav-link:hover {
          color: #3b82f6;
          background: #f3f4f6;
        }
        
        .nav-link.active {
          color: #3b82f6;
          background: #eff6ff;
        }
        
        .logout-btn {
          background: #ef4444;
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 0.375rem;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        
        .logout-btn:hover {
          background: #dc2626;
        }
        
        @media (max-width: 768px) {
          .app-navigation {
            flex-direction: column;
            gap: 1rem;
            padding: 1rem;
          }
          
          .nav-links {
            gap: 1rem;
            flex-wrap: wrap;
            justify-content: center;
          }
        }
      `}</style>
    </nav>
  );
};

export default AppNavigation;
