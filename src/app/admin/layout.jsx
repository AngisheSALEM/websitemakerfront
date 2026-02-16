// src/app/admin/layout.jsx
// Layout pour les pages d'administration
import React from 'react';

const AdminLayout = ({ children }) => {
  return (
    <div className=" layout">
      <nav className=" nav">
        <div className="nav-brand">
          <h2>WebsiteMaker Admin</h2>
        </div>
        <div className="nav-links">
          <a href="/admin">Dashboard</a>
          <a href="/admin/users">Utilisateurs</a>
          <a href="/admin/projects">Projets</a>
          <a href="/admin/settings">Paramètres</a>
          <a href="/dashboard" className="exit-admin">← Sortir Admin</a>
        </div>
      </nav>
      
      <main className=" main">
        {children}
      </main>
      
      <style jsx>{`
        . layout {
          min-height: 100vh;
          background: #f1f5f9;
        }
        
        . nav {
          background: #1e293b;
          color: white;
          padding: 1rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        
        .nav-brand h2 {
          color: #f59e0b;
          margin: 0;
          font-size: 1.5rem;
          font-weight: 700;
        }
        
        .nav-links {
          display: flex;
          gap: 2rem;
          align-items: center;
        }
        
        .nav-links a {
          color: #cbd5e1;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
          padding: 0.5rem 1rem;
          border-radius: 0.375rem;
        }
        
        .nav-links a:hover {
          color: white;
          background: rgba(255, 255, 255, 0.1);
        }
        
        .exit-admin {
          background: #dc2626  ;
          color: white  ;
        }
        
        .exit-admin:hover {
          background: #b91c1c  ;
        }
        
        . main {
          padding: 2rem;
        }
        
        @media (max-width: 768px) {
          . nav {
            flex-direction: column;
            gap: 1rem;
            padding: 1rem;
          }
          
          .nav-links {
            flex-wrap: wrap;
            justify-content: center;
            gap: 1rem;
          }
          
          . main {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;
