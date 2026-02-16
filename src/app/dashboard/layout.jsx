// src/app/dashboard/layout.jsx
// Layout pour le dashboard
import React from 'react';

const DashboardLayout = ({ children }) => {
  return (
    <div className="dashboard-layout">
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <h2>WebsiteMaker</h2>
        </div>
        <div className="nav-links">
          <a href="/dashboard">Dashboard</a>
          <a href="/dashboard/projects">Projets</a>
          <a href="/canvas">Canvas</a>
          <a href="/hosting">Hébergement</a>
          <a href="/dashboard/settings">Paramètres</a>
        </div>
      </nav>
      
      <main className="dashboard-main">
        {children}
      </main>
      
      <style jsx>{`
        .dashboard-layout {
          min-height: 100vh;
          background: #f8fafc;
        }
        
        .dashboard-nav {
          background: white;
          border-bottom: 1px solid #e5e7eb;
          padding: 1rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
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
        
        .nav-links a {
          color: #6b7280;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
        }
        
        .nav-links a:hover {
          color: #3b82f6;
        }
        
        .dashboard-main {
          padding: 2rem;
        }
        
        @media (max-width: 768px) {
          .dashboard-nav {
            flex-direction: column;
            gap: 1rem;
            padding: 1rem;
          }
          
          .nav-links {
            gap: 1rem;
          }
          
          .dashboard-main {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default DashboardLayout;
