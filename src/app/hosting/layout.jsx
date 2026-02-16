// src/app/hosting/layout.jsx
// Layout pour les pages d'hébergement
import React from 'react';

const HostingLayout = ({ children }) => {
  return (
    <div className="hosting-layout">
      <nav className="hosting-nav">
        <div className="nav-brand">
          <a href="/dashboard">← WebsiteMaker</a>
        </div>
        <div className="nav-title">
          <h1>Hébergement</h1>
        </div>
      </nav>
      
      <main className="hosting-main">
        {children}
      </main>
      
      <style jsx>{`
        .hosting-layout {
          min-height: 100vh;
          background: #f8fafc;
        }
        
        .hosting-nav {
          background: white;
          border-bottom: 1px solid #e5e7eb;
          padding: 1rem 2rem;
          display: flex;
          align-items: center;
          gap: 2rem;
        }
        
        .nav-brand a {
          color: #6b7280;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
        }
        
        .nav-brand a:hover {
          color: #3b82f6;
        }
        
        .nav-title h1 {
          color: #1f2937;
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0;
        }
        
        .hosting-main {
          padding: 2rem;
        }
        
        @media (max-width: 768px) {
          .hosting-nav {
            padding: 1rem;
          }
          
          .hosting-main {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default HostingLayout;
