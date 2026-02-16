import React from 'react';
import { useAdminStats } from '../../../../hooks';
import SkeletonLoader from '../../../common/SkeletonLoader';

const Dashboard = ({ onCardClick }) => {
  const { 
    statsCards, 
    recentProjects, 
    recentUsers,
    loading, 
    error, 
    refreshStats 
  } = useAdminStats();

  // Debug simple
  console.log('📊 Dashboard Admin - Loading:', loading, 'Error:', error, 'Stats:', statsCards?.length);

  const handleCardClick = (menuIndex) => {
    console.log('🔄 Dashboard: handleCardClick appelé avec menuIndex:', menuIndex);
    if (onCardClick) {
      console.log('✅ Dashboard: Appel de onCardClick avec:', menuIndex);
      onCardClick(menuIndex);
    } else {
      console.error('❌ Dashboard: onCardClick n\'est pas défini !');
    }
  };

  if (loading) {
    return <SkeletonLoader type="admin" message="Chargement des statistiques..." fullScreen={false} />;
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <p>Erreur lors du chargement des données: {error}</p>
        <button onClick={refreshStats} style={{ marginTop: '10px', padding: '10px 20px' }}>
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2>Dashboard Admin</h2>
      <div className=" cards">
        {statsCards && statsCards.length > 0 ? statsCards.map((card) => (
          <div 
            key={card.id}
            className=" card-single" 
            id={card.id}
            onClick={() => handleCardClick(card.menuIndex)}
            style={{ cursor: 'pointer' }}
          >
            <div>
              <h1>{card.count}</h1>
              <span>{card.label}</span>
            </div>
            <div>
              <i className={card.icon}></i>
            </div>
          </div>
        )) : <div>Aucune statistique disponible</div>}
      </div>

      <div className=" recent-grid">
        <div className=" projects">
          <div className=" card">
            <div className=" card-header">
              <h3>Projets récents</h3>
              <button 
                id="voirProjet"
                onClick={() => handleCardClick(2)}
              >
                Voir tout <i className="ri-arrow-right-line"></i>
              </button>
            </div>
            <div className=" card-body">
              <div className=" table-responsive">
                <table>
                  <thead>
                    <tr>
                      <td>Nom du projet</td>
                      <td>Créateur</td>
                      <td>Etat</td>
                    </tr>
                  </thead>
                  <tbody>
                    {(recentProjects || []).map((project, index) => (
                      <tr key={index}>
                        <td>{project.name}</td>
                        <td>{project.creator}</td>
                        <td>
                          <span className=" status">
                            {project.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className=" customers">
          <div className=" card">
            <div className=" card-header">
              <h3>Utilisateurs</h3>
              <button 
                id="voirUsers"
                onClick={() => handleCardClick(1)}
              >
                Voir tout <i className="ri-arrow-right-line"></i>
              </button>
            </div>
            <div className=" card-body">
              {(recentUsers || []).map((user, index) => (
                <div key={index} className=" customer">
                  <div className=" info">
                    <div>
                      <h4>{user.name}</h4>
                      <small>{user.date}</small>
                    </div>
                  </div>
                  <div className=" contact">
                    <i className="ri-arrow-right-s-line"></i>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
