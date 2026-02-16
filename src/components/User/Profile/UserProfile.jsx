// src/components/User/Profile/UserProfile.jsx
// Exemple d'utilisation du hook useUserInfo
import React, { useState } from 'react';
import { useUserInfo } from '../../../hooks';
import SkeletonLoader from '../../common/SkeletonLoader';

const UserProfile = () => {
  const {
    userInfo,
    loading,
    error,
    displayName,
    initials,
    isPro,
    canCreateProjects,
    storagePercentage,
    updateProfile,
    updatePreferences,
    updateAvatar,
    refresh
  } = useUserInfo();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});

  // Gestion du chargement
  if (loading) {
    return <SkeletonLoader type="simple" message="Chargement du profil..." fullScreen={false} />;
  }

  // Gestion des erreurs
  if (error) {
    return (
      <div className="profile-error">
        <h3>Erreur de chargement</h3>
        <p>{error.message}</p>
        <button onClick={refresh}>Réessayer</button>
      </div>
    );
  }

  // Si pas d'informations utilisateur
  if (!userInfo) {
    return (
      <div className="profile-empty">
        <p>Aucune information utilisateur disponible</p>
      </div>
    );
  }

  // Gestion de la mise à jour du profil
  const handleSaveProfile = async () => {
    try {
      await updateProfile(formData);
      setIsEditing(false);
      setFormData({});
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  // Gestion du changement d'avatar
  const handleAvatarChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      try {
        await updateAvatar(file);
      } catch (error) {
        console.error('Erreur lors du changement d\'avatar:', error);
      }
    }
  };

  return (
    <div className="user-profile">
      {/* En-tête du profil */}
      <div className="profile-header">
        <div className="avatar-section">
          <div className="avatar-container">
            {userInfo.avatar ? (
              <img src={userInfo.avatar} alt={displayName} className="avatar" />
            ) : (
              <div className="avatar-placeholder">
                {initials}
              </div>
            )}
            <label className="avatar-upload">
              <input type="file" accept="image/*" onChange={handleAvatarChange} />
              <i className="ri-camera-line"></i>
            </label>
          </div>
        </div>
        
        <div className="profile-info">
          <h1>{displayName}</h1>
          <p className="email">{userInfo.email}</p>
          <div className="profile-badges">
            {isPro && <span className="badge pro">PRO</span>}
            <span className="badge role">{userInfo.role}</span>
            {userInfo.emailVerified && <span className="badge verified">✓ Vérifié</span>}
          </div>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="profile-stats">
        <div className="stat-card">
          <h3>{userInfo.stats.totalProjects}</h3>
          <p>Projets créés</p>
        </div>
        <div className="stat-card">
          <h3>{userInfo.stats.publishedProjects}</h3>
          <p>Projets publiés</p>
        </div>
        <div className="stat-card">
          <h3>{userInfo.stats.collaborativeProjects}</h3>
          <p>Collaborations</p>
        </div>
        <div className="stat-card">
          <h3>{storagePercentage}%</h3>
          <p>Stockage utilisé</p>
        </div>
      </div>

      {/* Informations détaillées */}
      <div className="profile-details">
        <div className="section">
          <div className="section-header">
            <h2>Informations personnelles</h2>
            <button 
              className="edit-btn"
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? 'Annuler' : 'Modifier'}
            </button>
          </div>
          
          {isEditing ? (
            <div className="edit-form">
              <div className="form-group">
                <label>Prénom</label>
                <input 
                  type="text" 
                  value={formData.firstName || userInfo.firstName || ''}
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Nom</label>
                <input 
                  type="text" 
                  value={formData.lastName || userInfo.lastName || ''}
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Bio</label>
                <textarea 
                  value={formData.bio || userInfo.bio || ''}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                />
              </div>
              <div className="form-actions">
                <button onClick={handleSaveProfile} className="save-btn">
                  Sauvegarder
                </button>
              </div>
            </div>
          ) : (
            <div className="info-display">
              <div className="info-item">
                <label>Nom complet</label>
                <span>{userInfo.fullName || 'Non renseigné'}</span>
              </div>
              <div className="info-item">
                <label>Bio</label>
                <span>{userInfo.bio || 'Aucune bio'}</span>
              </div>
              <div className="info-item">
                <label>Membre depuis</label>
                <span>{new Date(userInfo.createdAt).toLocaleDateString('fr-FR')}</span>
              </div>
              <div className="info-item">
                <label>Dernière connexion</label>
                <span>
                  {userInfo.lastLoginAt ? 
                    new Date(userInfo.lastLoginAt).toLocaleDateString('fr-FR') : 
                    'Jamais'
                  }
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Abonnement */}
        <div className="section">
          <h2>Abonnement</h2>
          <div className="subscription-info">
            <div className="plan-info">
              <h3>Plan {userInfo.subscription.plan}</h3>
              <p>Status: {userInfo.subscription.status}</p>
            </div>
            <div className="limits-info">
              <h4>Limites</h4>
              <ul>
                <li>Projets: {userInfo.stats.totalProjects}/{userInfo.subscription.limits.projects}</li>
                <li>Stockage: {userInfo.stats.storageUsed}MB/{userInfo.subscription.limits.storage}MB</li>
                <li>Collaborateurs: {userInfo.subscription.limits.collaborators}</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Préférences */}
        <div className="section">
          <h2>Préférences</h2>
          <div className="preferences-grid">
            <div className="pref-item">
              <label>Thème</label>
              <select 
                value={userInfo.preferences.theme}
                onChange={(e) => updatePreferences({...userInfo.preferences, theme: e.target.value})}
              >
                <option value="light">Clair</option>
                <option value="dark">Sombre</option>
                <option value="auto">Automatique</option>
              </select>
            </div>
            <div className="pref-item">
              <label>Langue</label>
              <select 
                value={userInfo.preferences.language}
                onChange={(e) => updatePreferences({...userInfo.preferences, language: e.target.value})}
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </div>
            <div className="pref-item">
              <label>Notifications email</label>
              <input 
                type="checkbox" 
                checked={userInfo.preferences.emailNotifications}
                onChange={(e) => updatePreferences({...userInfo.preferences, emailNotifications: e.target.checked})}
              />
            </div>
          </div>
        </div>

        {/* Projets récents */}
        {userInfo.recentProjects.length > 0 && (
          <div className="section">
            <h2>Projets récents</h2>
            <div className="recent-projects">
              {userInfo.recentProjects.map(project => (
                <div key={project.id} className="project-card">
                  <h4>{project.name}</h4>
                  <p>{project.description}</p>
                  <span className="project-date">
                    {new Date(project.updatedAt).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Badges et réalisations */}
        {userInfo.badges.length > 0 && (
          <div className="section">
            <h2>Badges</h2>
            <div className="badges-grid">
              {userInfo.badges.map(badge => (
                <div key={badge.id} className="badge-item">
                  <div className="badge-icon">{badge.icon}</div>
                  <div className="badge-info">
                    <h4>{badge.name}</h4>
                    <p>{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
