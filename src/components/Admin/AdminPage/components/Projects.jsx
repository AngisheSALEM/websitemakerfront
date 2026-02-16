import React from 'react';
import { useAdminProjects } from '../../../../hooks';
import SkeletonLoader from '../../../common/SkeletonLoader';

const Projects = () => {
  const { 
    projectsData, 
    loading,
    error, 
    refreshProjects, 
    deleteProject 
  } = useAdminProjects();

  // 📁 Logs Projects
  console.log('📁 Projects: Données reçues:', { 
    projectsData: projectsData?.length, 
    loading,
    error
  });
  console.log('📁 Projects: Liste complète projets:', projectsData);

  const getStatusClass = (status) => {
    switch (status.toLowerCase()) {
      case 'draft':
        return 'status-draft';
      case 'published':
        return 'status-published';
      case 'hosted':
        return 'status-hosted';
      default:
        return '';
    }
  };

  if (loading) {
    return <SkeletonLoader type="admin" message="Chargement des projets..." fullScreen={false} />;
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <p>Erreur lors du chargement des projets: {error}</p>
        <button onClick={refreshProjects} style={{ marginTop: '10px', padding: '10px 20px' }}>
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="table-stats-wrapper project">
        <div className="hosting-project-table-header project">
          <h3>Tous les projets</h3>
        </div>
          <table>
            <thead>
              <tr>
                <th>N°</th>
                <th>Nom du projet</th>
                <th>Date de création</th>
                <th>Poids</th>
                <th>Créateur</th>
                <th>Etat</th>
              </tr>
            </thead>
            <tbody>
              {projectsData && projectsData.length > 0 ? (
                projectsData.map((project) => (
                  <tr key={project.id}>
                    <td>{project.id}</td>
                    <td>{project.name}</td>
                    <td>{project.creationDate}</td>
                    <td>{project.size}</td>
                    <td>{project.creator}</td>
                    <td>
                      <span className={`status ${getStatusClass(project.status)}`}>
                        {project.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                    Aucun projet disponible
                  </td>
                </tr>
              )}
            </tbody>
          </table>
      </div>
  );
};

export default Projects;
