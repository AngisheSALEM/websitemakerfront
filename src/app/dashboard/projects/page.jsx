// src/app/dashboard/projects/page.jsx
// Page des projets
import React from 'react';
import { useProjects } from '../../../hooks';

const ProjectsPage = () => {
  const { projects, loading, createProject } = useProjects();
  
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Chargement des projets...</p>
      </div>
    );
  }
  
  return (
    <div className="projects-page">
      <div className="page-header">
        <h1>Mes Projets</h1>
        <button 
          className="create-btn"
          onClick={() => createProject({ name: 'Nouveau Projet', description: 'Description du projet' })}
        >
          + Nouveau Projet
        </button>
      </div>
      
      <div className="projects-grid">
        {projects && projects.length > 0 ? (
          projects.map((project) => (
            <div key={project.id} className="project-card">
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <div className="project-actions">
                <a href={`/canvas/${project.id}`} className="btn-primary">
                  Éditer
                </a>
                <a href={`/hosting?project=${project.id}`} className="btn-secondary">
                  Héberger
                </a>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <h3>Aucun projet pour le moment</h3>
            <p>Créez votre premier projet pour commencer</p>
            <button 
              className="create-btn"
              onClick={() => createProject({ name: 'Mon Premier Projet', description: 'Mon premier site web' })}
            >
              Créer un projet
            </button>
          </div>
        )}
      </div>
      
      <style jsx>{`
        .projects-page {
          max-width: 1200px;
          margin: 0 auto;
        }
        
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }
        
        .page-header h1 {
          color: #1f2937;
          font-size: 2rem;
          font-weight: 700;
          margin: 0;
        }
        
        .create-btn {
          background: #3b82f6;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 0.5rem;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        
        .create-btn:hover {
          background: #2563eb;
        }
        
        .projects-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.5rem;
        }
        
        .project-card {
          background: white;
          padding: 1.5rem;
          border-radius: 0.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .project-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        
        .project-card h3 {
          color: #1f2937;
          font-size: 1.25rem;
          font-weight: 600;
          margin: 0 0 0.5rem 0;
        }
        
        .project-card p {
          color: #6b7280;
          margin: 0 0 1rem 0;
          line-height: 1.5;
        }
        
        .project-actions {
          display: flex;
          gap: 0.5rem;
        }
        
        .btn-primary, .btn-secondary {
          padding: 0.5rem 1rem;
          border-radius: 0.375rem;
          text-decoration: none;
          font-size: 0.875rem;
          font-weight: 500;
          transition: all 0.2s;
        }
        
        .btn-primary {
          background: #3b82f6;
          color: white;
        }
        
        .btn-primary:hover {
          background: #2563eb;
        }
        
        .btn-secondary {
          background: #f3f4f6;
          color: #374151;
        }
        
        .btn-secondary:hover {
          background: #e5e7eb;
        }
        
        .empty-state {
          grid-column: 1 / -1;
          text-align: center;
          padding: 3rem;
          background: white;
          border-radius: 0.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
        
        .empty-state h3 {
          color: #1f2937;
          font-size: 1.25rem;
          font-weight: 600;
          margin: 0 0 0.5rem 0;
        }
        
        .empty-state p {
          color: #6b7280;
          margin: 0 0 1.5rem 0;
        }
        
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 50vh;
        }
        
        .loader {
          width: 40px;
          height: 40px;
          border: 4px solid #e5e7eb;
          border-top: 4px solid #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default ProjectsPage;
