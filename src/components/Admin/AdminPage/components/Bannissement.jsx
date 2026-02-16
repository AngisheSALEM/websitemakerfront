import React, { useState } from 'react';
import { useAdminBans } from '../../../../hooks';
import SkeletonLoader from '../../../common/SkeletonLoader';

const Bannissement = () => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [userToRehabilitate, setUserToRehabilitate] = useState(null);

  const { 
    bannedUsers, 
    loading, 
    error,
    refreshBannedUsers, 
    rehabilitateUser, 
    getBanDuration 
  } = useAdminBans();

  // 🚫 Logs Bannissement
  console.log('🚫 Bannissement: Données reçues:', { 
    bannedUsers: bannedUsers?.length, 
    loading,
    error
  });
  console.log('🚫 Bannissement: Utilisateurs bannis complets:', bannedUsers);

  const handleRehabilitate = (user) => {
    setUserToRehabilitate(user);
    setShowConfirmModal(true);
  };

  const confirmRehabilitation = async () => {
    if (userToRehabilitate) {
      const success = await rehabilitateUser(userToRehabilitate.id);
      if (success) {
        setShowConfirmModal(false);
        setUserToRehabilitate(null);
        alert(`${userToRehabilitate.name} a été réhabilité avec succès.`);
      } else {
        alert('Erreur lors de la réhabilitation');
      }
    }
  };

  const cancelRehabilitation = () => {
    setShowConfirmModal(false);
    setUserToRehabilitate(null);
  };

  if (loading) {
    return <SkeletonLoader type="admin" message="Chargement des utilisateurs bannis..." fullScreen={false} />;
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <p>Erreur lors du chargement des utilisateurs bannis: {error}</p>
        <button onClick={refreshBannedUsers} style={{ marginTop: '10px', padding: '10px 20px' }}>
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <section className="ban-section">
      <div className="ban-header">
        <h2>Utilisateurs bannis</h2>
        <div className="ban-stats">
          <span className="ban-count">
            {bannedUsers.length} utilisateur(s) banni(s)
          </span>
        </div>
      </div>

      <div className="ban-list">
        {bannedUsers.length === 0 ? (
          <div className="no-banned-users">
            <i className="ri-user-forbid-line"></i>
            <h3>Aucun utilisateur banni</h3>
          </div>
        ) : (
          bannedUsers.map((user) => (
            <div key={user.id} className="ban-item">
              <div className="ban-user-info">
                <div className="ban-user-avatar">
                  {user.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div className="ban-details">
                  <div className="ban-user-main">
                    <span className="ban-name">{user.name}</span>
                    <span className="ban-email">{user.email}</span>
                  </div>
                </div>
              </div>
              <div className="ban-meta">
                <div className="ban-info-row">
                  <span className="ban-date">
                    <i className="ri-calendar-line"></i>
                    Banni {getBanDuration(user.banDate)}
                  </span>
                  <span className="ban-by">
                    <i className="ri-user-line"></i>
                    Par {user.bannedBy}
                  </span>
                </div>
              </div>
              <div className="ban-actions">
                <button
                  className="btn btn-rehabilitate"
                  onClick={() => handleRehabilitate(user)}
                >
                  <i className="ri-user-add-line"></i>
                  Réhabiliter
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal de confirmation */}
      {showConfirmModal && userToRehabilitate && (
        <div className="modal-overlay" onClick={cancelRehabilitation}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <i className="ri-user-add-line"></i> Confirmer la réhabilitation
              </h3>
              <button className="close-modal" onClick={cancelRehabilitation}>
                <i className="ri-close-line"></i>
              </button>
            </div>
            <div className="modal-body">
              <div className="confirmation-content">
                <div className="user-to-rehabilitate">
                  <div className="user-avatar-large">
                    {userToRehabilitate.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div className="user-details">
                    <h4>{userToRehabilitate.name}</h4>
                    <p>{userToRehabilitate.email}</p>
                    <small>Banni pour: {userToRehabilitate.reason}</small>
                  </div>
                </div>
                <p className="confirmation-text">
                  Êtes-vous sûr de vouloir réhabiliter cet utilisateur ? Il
                  pourra à nouveau accéder à la plateforme et utiliser tous les
                  services.
                </p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={cancelRehabilitation}>
                Annuler
              </button>
              <button className="btn-save" onClick={confirmRehabilitation}>
                <i className="ri-user-add-line"></i>
                Réhabiliter
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Bannissement;
