// src/app/history/[projectId]/page.jsx
// Page d'historique pour un projet
import React from 'react';
import { useParams } from 'react-router-dom';
import HistoryWithHooks from '../../../components/History/HistoryWithHooks';

const HistoryProjectPage = () => {
  const { projectId } = useParams();
  
  return (
    <div className="history-project-page">
      <div className="page-header">
        <a href="/dashboard" className="back-link">← Retour au Dashboard</a>
        <h1>Historique du Projet</h1>
      </div>
      
      <HistoryWithHooks projectId={projectId} />
      
      <style jsx>{`
        .history-project-page {
          min-height: 100vh;
          background: #f8fafc;
          padding: 2rem;
        }
        
        .page-header {
          max-width: 1200px;
          margin: 0 auto 2rem auto;
          display: flex;
          align-items: center;
          gap: 2rem;
        }
        
        .back-link {
          color: #6b7280;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s;
        }
        
        .back-link:hover {
          color: #3b82f6;
        }
        
        .page-header h1 {
          color: #1f2937;
          font-size: 1.875rem;
          font-weight: 700;
          margin: 0;
        }
        
        @media (max-width: 768px) {
          .history-project-page {
            padding: 1rem;
          }
          
          .page-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default HistoryProjectPage;
