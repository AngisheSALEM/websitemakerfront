// src/app/canvas/layout.jsx
// Layout pour l'éditeur canvas
import React from 'react';

const CanvasLayout = ({ children }) => {
  return (
    <div className="canvas-layout">
      <header className="canvas-header">
        <div className="header-left">
          <a href="/dashboard" className="back-btn">
            ← Retour au Dashboard
          </a>
          <h1>Éditeur Canvas</h1>
        </div>
        <div className="header-right">
          <button className="save-btn">Sauvegarder</button>
          <button className="preview-btn">Aperçu</button>
        </div>
      </header>
      
      <main className="canvas-main">
        {children}
      </main>
      
      <style jsx>{`
        .canvas-layout {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: #f8fafc;
        }
        
        .canvas-header {
          background: white;
          border-bottom: 1px solid #e5e7eb;
          padding: 1rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: sticky;
          top: 0;
          z-index: 100;
        }
        
        .header-left {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        
        .back-btn {
          color: #6b7280;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
        }
        
        .back-btn:hover {
          color: #3b82f6;
        }
        
        .canvas-header h1 {
          color: #1f2937;
          font-size: 1.25rem;
          font-weight: 600;
          margin: 0;
        }
        
        .header-right {
          display: flex;
          gap: 0.5rem;
        }
        
        .save-btn, .preview-btn {
          padding: 0.5rem 1rem;
          border: none;
          border-radius: 0.375rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .save-btn {
          background: #10b981;
          color: white;
        }
        
        .save-btn:hover {
          background: #059669;
        }
        
        .preview-btn {
          background: #f3f4f6;
          color: #374151;
        }
        
        .preview-btn:hover {
          background: #e5e7eb;
        }
        
        .canvas-main {
          flex: 1;
          overflow: hidden;
        }
        
        @media (max-width: 768px) {
          .canvas-header {
            flex-direction: column;
            gap: 1rem;
            padding: 1rem;
          }
          
          .header-left, .header-right {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

export default CanvasLayout;
