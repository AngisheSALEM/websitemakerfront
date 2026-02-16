// src/components/User/Canevas/components/ProjectInfoBar.jsx
import React, { useState } from 'react';
import { useProjectInfo } from '../../../../hooks';
import { useParams } from 'react-router-dom';

const ProjectInfoBar = ({ 
  onRename, 
  onShowCollaborators, 
  onShowSettings,
  onPublish,
  onSave 
}) => {
  const { projectId } = useParams();
  const {
    projectInfo,
    loading,
    isOwner,
    canEdit,
    canPublish,
    canInvite,
    totalCollaborators,
    isPublished,
    isDraft,
    deploymentUrl,
    updateProjectInfo
  } = useProjectInfo(projectId);

  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState('');

  // Démarrer l'édition du nom
  const startEditing = () => {
    if (!canEdit) return;
    setTempName(projectInfo?.name || '');
    setIsEditing(true);
  };

  // Sauvegarder le nouveau nom
  const saveName = async () => {
    if (!tempName.trim() || tempName === projectInfo?.name) {
      setIsEditing(false);
      return;
    }

    try {
      await updateProjectInfo({ name: tempName.trim() });
      setIsEditing(false);
      if (onRename) onRename(tempName.trim());
    } catch (error) {
      console.error('Erreur lors du renommage:', error);
    }
  };

  // Annuler l'édition
  const cancelEditing = () => {
    setIsEditing(false);
    setTempName('');
  };

  // Gestion des touches clavier
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      saveName();
    } else if (e.key === 'Escape') {
      cancelEditing();
    }
  };

  if (loading) {
    return (
      <div className="project-info-bar loading">
        <div className="skeleton-text"></div>
        <div className="skeleton-badges"></div>
      </div>
    );
  }

  if (!projectInfo) {
    return (
      <div className="project-info-bar error">
        <span className="error-text">Projet non trouvé</span>
      </div>
    );
  }

  return (
    <div className="project-info-bar">
      {/* Nom du projet */}
      <div className="project-name-section">
        {isEditing ? (
          <div className="name-editor">
            <input
              type="text"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onBlur={saveName}
              onKeyDown={handleKeyPress}
              className="name-input"
              autoFocus
              maxLength={100}
            />
            <div className="edit-actions">
              <button 
                className="icon-btn success" 
                onClick={saveName}
                title="Sauvegarder"
              >
                <i className="ri-check-line"></i>
              </button>
              <button 
                className="icon-btn" 
                onClick={cancelEditing}
                title="Annuler"
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
          </div>
        ) : (
          <div className="project-name" onClick={startEditing}>
            <h1 className={canEdit ? 'editable' : ''}>{projectInfo.name}</h1>
            {canEdit && (
              <i className="ri-edit-2-line edit-icon" title="Cliquer pour modifier"></i>
            )}
          </div>
        )}
      </div>

      {/* Informations et badges */}
      <div className="project-meta">
        {/* Statut du projet */}
        <div className={`status-badge ${projectInfo.status.toLowerCase()}`}>
          <i className={
            isPublished ? 'ri-global-line' : 
            isDraft ? 'ri-draft-line' : 
            'ri-archive-line'
          }></i>
          <span>
            {isPublished ? 'Publié' : 
             isDraft ? 'Brouillon' : 
             'Archivé'}
          </span>
        </div>

        {/* Visibilité */}
        <div className={`visibility-badge ${projectInfo.visibility.toLowerCase()}`}>
          <i className={
            projectInfo.visibility === 'PUBLIC' ? 'ri-eye-line' :
            projectInfo.visibility === 'UNLISTED' ? 'ri-eye-off-line' :
            'ri-lock-line'
          }></i>
          <span>
            {projectInfo.visibility === 'PUBLIC' ? 'Public' :
             projectInfo.visibility === 'UNLISTED' ? 'Non listé' :
             'Privé'}
          </span>
        </div>

        {/* Collaborateurs */}
        <button 
          className="collaborators-badge"
          onClick={onShowCollaborators}
          title="Voir les collaborateurs"
        >
          <div className="avatars-stack">
            {/* Avatar du propriétaire */}
            <div className="avatar mini">
              {projectInfo.owner.avatar ? (
                <img src={projectInfo.owner.avatar} alt={projectInfo.owner.fullName} />
              ) : (
                <span>{projectInfo.owner.firstName?.[0]}{projectInfo.owner.lastName?.[0]}</span>
              )}
            </div>
            
            {/* Avatars des collaborateurs (max 3) */}
            {projectInfo.collaborators.slice(0, 3).map(collab => (
              <div key={collab.id} className="avatar mini">
                {collab.avatar ? (
                  <img src={collab.avatar} alt={collab.fullName} />
                ) : (
                  <span>{collab.firstName?.[0]}{collab.lastName?.[0]}</span>
                )}
              </div>
            ))}
            
            {/* Indicateur s'il y a plus de collaborateurs */}
            {totalCollaborators > 4 && (
              <div className="avatar mini more">
                <span>+{totalCollaborators - 4}</span>
              </div>
            )}
          </div>
          <span className="count">{totalCollaborators}</span>
        </button>

        {/* Version */}
        {projectInfo.version && (
          <div className="version-badge">
            <i className="ri-git-branch-line"></i>
            <span>v{projectInfo.version}</span>
          </div>
        )}

        {/* Dernière modification */}
        <div className="last-updated" title={`Mis à jour le ${new Date(projectInfo.updatedAt).toLocaleString('fr-FR')}`}>
          <i className="ri-time-line"></i>
          <span>{getRelativeTime(projectInfo.updatedAt)}</span>
        </div>
      </div>

      {/* Actions rapides */}
      <div className="quick-actions">
        {/* Lien vers le site déployé */}
        {deploymentUrl && (
          <a 
            href={deploymentUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="icon-btn"
            title="Voir le site"
          >
            <i className="ri-external-link-line"></i>
          </a>
        )}

        {/* Bouton de publication */}
        {canPublish && (
          <button 
            className={`icon-btn ${isPublished ? 'success' : 'primary'}`}
            onClick={onPublish}
            title={isPublished ? 'Republier' : 'Publier'}
          >
            <i className={isPublished ? 'ri-refresh-line' : 'ri-rocket-line'}></i>
          </button>
        )}

        {/* Bouton d'invitation */}
        {canInvite && (
          <button 
            className="icon-btn"
            onClick={onShowCollaborators}
            title="Inviter des collaborateurs"
          >
            <i className="ri-user-add-line"></i>
          </button>
        )}

        {/* Sauvegarde */}
        {canEdit && (
          <button 
            className="icon-btn"
            onClick={onSave}
            title="Sauvegarder"
          >
            <i className="ri-save-line"></i>
          </button>
        )}

        {/* Paramètres du projet */}
        {(isOwner || canEdit) && (
          <button 
            className="icon-btn"
            onClick={onShowSettings}
            title="Paramètres du projet"
          >
            <i className="ri-settings-3-line"></i>
          </button>
        )}
      </div>
    </div>
  );
};

// Fonction utilitaire pour afficher le temps relatif
function getRelativeTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) {
    return 'À l\'instant';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `Il y a ${minutes} min`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `Il y a ${hours}h`;
  } else if (diffInSeconds < 2592000) {
    const days = Math.floor(diffInSeconds / 86400);
    return `Il y a ${days}j`;
  } else {
    return date.toLocaleDateString('fr-FR');
  }
}

export default ProjectInfoBar;
