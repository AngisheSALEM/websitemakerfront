import React from 'react';
import { useAdminHosting } from '../../../../hooks';
import SkeletonLoader from '../../../common/SkeletonLoader';

const Hosting = () => {
  const {
    hostedProjects, 
    loading, 
    error, 
    refreshHostedProjects, 
    copyLink, 
    removeHosting 
  } = useAdminHosting();

  // 🌐 Logs Hosting
  console.log('🌐 Hosting: Données reçues:', { 
    hostedProjects: hostedProjects?.length, 
    loading,
    error
  });
  console.log('🌐 Hosting: Projets hébergés complets:', hostedProjects);

  if (loading) {
    return <SkeletonLoader type="admin" message="Chargement des projets hébergés..." fullScreen={false} />;
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <p>Erreur lors du chargement des projets hébergés: {error}</p>
        <button onClick={refreshHostedProjects} style={{ marginTop: '10px', padding: '10px 20px' }}>
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="table-stats-wrapper">
        <div className="hosting-project-table-header">
          <h3>Tous les projets hébergés</h3>
        </div>
          <table>
            <thead>
              <tr>
                <th>N°</th>
                <th>Nom du projet</th>
                <th>Date de création</th>
                <th>Poids</th>
                <th>Nom du créateur</th>
                <th>Copier le lien</th>
              </tr>
            </thead>
            <tbody>
              {hostedProjects && hostedProjects.length > 0 ? (
                hostedProjects.map((project) => (
                  <tr key={project.id}>
                    <td>{project.id}</td>
                    <td>{project.name}</td>
                    <td>{project.creationDate}</td>
                    <td>{project.size}</td>
                    <td>{project.creator}</td>
                    <td>
                      <button 
                        className="copy-link-btn"
                        onClick={() => copyLink(project.link)}
                      >
                        Copier
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                    Aucun projet hébergé
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
  );
};

export default Hosting;
