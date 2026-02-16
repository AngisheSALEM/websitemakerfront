import React, { useState } from 'react';
import { useAdminUsers } from '../../../../hooks';
import SkeletonLoader from '../../../common/SkeletonLoader';

const Users = () => {
  const [sortBy, setSortBy] = useState('date-desc');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const { 
    usersData, 
    loading, 
    error, 
    refreshUsers, 
    banUser 
  } = useAdminUsers();

  // 👥 Logs Users
  console.log('👥 Users: Données reçues:', { 
    usersData: usersData?.length, 
    loading,
    error
  });
  console.log('👥 Users: Liste complète utilisateurs:', usersData);

  const [searchTerm, setSearchTerm] = useState('');

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  const handleUserClick = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedUser(null);
  };

  const handleBanUser = async (userId) => {
    if (window.confirm('Êtes-vous sûr de vouloir bannir cet utilisateur ?')) {
      const success = await banUser(userId);
      if (success) {
        closeModal();
        alert('Utilisateur banni avec succès');
      } else {
        alert('Erreur lors du bannissement');
      }
    }
  };

  const sortedUsers = (usersData || []).slice().sort((a, b) => {
    switch (sortBy) {
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      case 'date-asc':
        return new Date(a.registrationDate) - new Date(b.registrationDate);
      case 'date-desc':
        return new Date(b.registrationDate) - new Date(a.registrationDate);
      case 'projects-asc':
        return a.projects - b.projects;
      case 'projects-desc':
        return b.projects - a.projects;
      case 'collabs-asc':
        return a.collaborators - b.collaborators;
      case 'collabs-desc':
        return b.collaborators - a.collaborators;
      case 'hosted-asc':
        return a.hostedProjects - b.hostedProjects;
      case 'hosted-desc':
        return b.hostedProjects - a.hostedProjects;
      default:
        return 0;
    }
  });

  if (loading) {
    return <SkeletonLoader type="admin" message="Chargement des utilisateurs..." fullScreen={false} />;
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <p>Erreur lors du chargement des utilisateurs: {error}</p>
        <button onClick={refreshUsers} style={{ marginTop: '10px', padding: '10px 20px' }}>
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div>
      <section className=" users-section">
        <div className=" users-header">
          <h2>Gestion des utilisateurs</h2>
          <div className=" users-controls">
          <div className=" sort-control">
            <label htmlFor="users-sort">Trier par :</label>
            <select 
              id="users-sort" 
              className=" sort-select"
              value={sortBy}
              onChange={handleSortChange}
            >
              <option value="name-asc">Nom (A-Z)</option>
              <option value="name-desc">Nom (Z-A)</option>
              <option value="date-asc">Date d'inscription (ancien → récent)</option>
              <option value="date-desc">Date d'inscription (récent → ancien)</option>
              <option value="projects-asc">Projets (croissant)</option>
              <option value="projects-desc">Projets (décroissant)</option>
              <option value="collabs-asc">Collaborateurs (croissant)</option>
              <option value="collabs-desc">Collaborateurs (décroissant)</option>
              <option value="hosted-asc">Projets hébergés (croissant)</option>
              <option value="hosted-desc">Projets hébergés (décroissant)</option>
            </select>
          </div>
          </div>
        </div>

      <div className=" users-grid" id="users-grid">
        {sortedUsers.length > 0 ? sortedUsers.map((user) => (
          <div 
            key={user.id} 
            className=" user-card"
            onClick={() => handleUserClick(user)}
          >
            <div className=" user-name-details">
              <div className=" user-avatar">{user.avatar}</div>
              <div className=" user-name-group">
                <h3>{user.name}</h3>
                <p>{user.email}</p>
              </div>
            </div>
            <div className=" user-info">
              <div className=" user-stats">
                <span>{user.projects} projets</span>
                <span>{user.collaborators} collaborateurs</span>
                <span>{user.hostedProjects} hébergés</span>
              </div>
              <small>Inscrit le {new Date(user.registrationDate).toLocaleDateString('fr-FR')}</small>
            </div>
          </div>
        )) : (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            <p>Aucun utilisateur trouvé</p>
          </div>
        )}
      </div>

      {/* Modal des détails utilisateur */}
      {showModal && selectedUser && (
        <div className=" user-modal-overlay" onClick={closeModal}>
          <div className=" user-modal" onClick={(e) => e.stopPropagation()}>
          <button className=" close-modal" onClick={closeModal}>&times;</button>
            <div className=" modal-content">
              <div className=" user-details">
                <div className=" user-avatar-large">{selectedUser.avatar}</div>
                <h2>{selectedUser.name}</h2>
                <p>{selectedUser.email}</p>
                <div className=" user-detailed-stats">
                  <div className=" stat-item">
                    <span className=" stat-number">{selectedUser.projects}</span>
                    <span className=" stat-label">Projets créés</span>
                  </div>
                  <div className=" stat-item">
                    <span className=" stat-number">{selectedUser.collaborators}</span>
                    <span className=" stat-label">Collaborateurs</span>
                  </div>
                  <div className=" stat-item">
                    <span className=" stat-number">{selectedUser.hostedProjects}</span>
                    <span className=" stat-label">Projets hébergés</span>
                  </div>
                </div>
                <p className=" user-signup-date"><strong>Date d'inscription:</strong> {new Date(selectedUser.registrationDate).toLocaleDateString('fr-FR')}</p>
                <div className=" user-actions">
                  <button 
                    className=" btn  btn-danger"
                    onClick={() => handleBanUser(selectedUser.id)}
                  >
                    Bannir
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
    </div>
  );
};

export default Users;
