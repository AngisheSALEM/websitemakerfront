// src/components/User/Canevas/components/CollaboratorPanel.jsx
import React, { useState } from 'react';
import { useProjectInfo } from '../../../../hooks';
import { useParams } from 'react-router-dom';
import SkeletonLoader from '../../../common/SkeletonLoader';

const CollaboratorPanel = ({ show, onClose }) => {
  const { projectId } = useParams();
  const {
    projectInfo,
    loading,
    error,
    isOwner,
    canInvite,
    totalCollaborators,
    inviteCollaborator,
    removeCollaborator,
    updateCollaboratorPermissions
  } = useProjectInfo(projectId);

  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('VIEWER');
  const [invitePermissions, setInvitePermissions] = useState({
    canEdit: false,
    canDelete: false,
    canInvite: false,
    canPublish: false,
    canManageSettings: false,
    canViewAnalytics: false
  });
  const [isInviting, setIsInviting] = useState(false);

  if (!show) return null;

  // Gestion de l'invitation
  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    setIsInviting(true);
    try {
      await inviteCollaborator(inviteEmail, inviteRole, invitePermissions);
      setInviteEmail('');
      setShowInviteForm(false);
      setInvitePermissions({
        canEdit: false,
        canDelete: false,
        canInvite: false,
        canPublish: false,
        canManageSettings: false,
        canViewAnalytics: false
      });
    } catch (error) {
      console.error('Erreur lors de l\'invitation:', error);
    } finally {
      setIsInviting(false);
    }
  };

  // Gestion de la suppression d'un collaborateur
  const handleRemoveCollaborator = async (collaboratorId, collaboratorName) => {
    if (confirm(`Êtes-vous sûr de vouloir supprimer ${collaboratorName} du projet ?`)) {
      try {
        await removeCollaborator(collaboratorId);
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
      }
    }
  };

  // Gestion du changement de rôle
  const handleRoleChange = async (collaboratorId, newRole) => {
    try {
      const collaborator = projectInfo.collaborators.find(c => c.id === collaboratorId);
      await updateCollaboratorPermissions(collaboratorId, newRole, collaborator.permissions);
    } catch (error) {
      console.error('Erreur lors du changement de rôle:', error);
    }
  };

  // Définition des rôles et leurs permissions par défaut
  const rolePermissions = {
    VIEWER: {
      canEdit: false,
      canDelete: false,
      canInvite: false,
      canPublish: false,
      canManageSettings: false,
      canViewAnalytics: false
    },
    EDITOR: {
      canEdit: true,
      canDelete: false,
      canInvite: false,
      canPublish: false,
      canManageSettings: false,
      canViewAnalytics: true
    },
    ADMIN: {
      canEdit: true,
      canDelete: true,
      canInvite: true,
      canPublish: true,
      canManageSettings: true,
      canViewAnalytics: true
    }
  };

  // Mettre à jour les permissions quand le rôle change
  const handleRoleChangeInForm = (newRole) => {
    setInviteRole(newRole);
    setInvitePermissions(rolePermissions[newRole]);
  };

  if (loading) {
    return (
      <div className="dialog open">
        <div className="box">
          <SkeletonLoader type="simple" message="Chargement des collaborateurs..." fullScreen={false} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dialog open">
        <div className="box">
          <div className="error-message">
            <h3>Erreur</h3>
            <p>{error.message}</p>
            <button onClick={onClose}>Fermer</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dialog open">
      <div className="box collaborator-panel">
        <header className="compact" style={{ justifyContent: "space-between" }}>
          <strong>Collaborateurs ({totalCollaborators})</strong>
          <button className="icon-btn" onClick={onClose} title="Fermer">
            <i className="ri-close-line"></i>
          </button>
        </header>

        <div className="body compact">
          {/* Propriétaire du projet */}
          <div className="collaborator-item owner">
            <div className="collaborator-info">
              <div className="avatar">
                {projectInfo?.owner.avatar ? (
                  <img src={projectInfo.owner.avatar} alt={projectInfo.owner.fullName} />
                ) : (
                  <div className="avatar-placeholder">
                    {projectInfo?.owner.firstName?.[0]}{projectInfo?.owner.lastName?.[0]}
                  </div>
                )}
              </div>
              <div className="details">
                <div className="name">{projectInfo?.owner.fullName}</div>
                <div className="email">{projectInfo?.owner.email}</div>
              </div>
            </div>
            <div className="role-badge owner">
              <i className="ri-crown-line"></i>
              Propriétaire
            </div>
          </div>

          {/* Collaborateurs */}
          {projectInfo?.collaborators.map(collaborator => (
            <div key={collaborator.id} className="collaborator-item">
              <div className="collaborator-info">
                <div className="avatar">
                  {collaborator.avatar ? (
                    <img src={collaborator.avatar} alt={collaborator.fullName} />
                  ) : (
                    <div className="avatar-placeholder">
                      {collaborator.firstName?.[0]}{collaborator.lastName?.[0]}
                    </div>
                  )}
                </div>
                <div className="details">
                  <div className="name">{collaborator.fullName}</div>
                  <div className="email">{collaborator.email}</div>
                  <div className="meta">
                    <span className={`status ${collaborator.status.toLowerCase()}`}>
                      {collaborator.status === 'PENDING' ? 'En attente' : 
                       collaborator.status === 'ACTIVE' ? 'Actif' : 'Inactif'}
                    </span>
                    {collaborator.lastActiveAt && (
                      <span className="last-active">
                        Dernière activité: {new Date(collaborator.lastActiveAt).toLocaleDateString('fr-FR')}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="collaborator-actions">
                {/* Sélecteur de rôle */}
                {(isOwner || canInvite) && (
                  <select 
                    value={collaborator.role}
                    onChange={(e) => handleRoleChange(collaborator.id, e.target.value)}
                    className="role-selector"
                  >
                    <option value="VIEWER">Lecteur</option>
                    <option value="EDITOR">Éditeur</option>
                    {isOwner && <option value="ADMIN">Admin</option>}
                  </select>
                )}

                {/* Permissions détaillées */}
                <div className="permissions">
                  {collaborator.permissions.canEdit && <span className="perm">✏️ Édition</span>}
                  {collaborator.permissions.canPublish && <span className="perm">🚀 Publication</span>}
                  {collaborator.permissions.canInvite && <span className="perm">👥 Invitation</span>}
                  {collaborator.permissions.canManageSettings && <span className="perm">⚙️ Paramètres</span>}
                </div>

                {/* Bouton de suppression */}
                {(isOwner || canInvite) && (
                  <button
                    className="icon-btn danger"
                    onClick={() => handleRemoveCollaborator(collaborator.id, collaborator.fullName)}
                    title="Supprimer le collaborateur"
                  >
                    <i className="ri-user-unfollow-line"></i>
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Message si aucun collaborateur */}
          {projectInfo?.collaborators.length === 0 && (
            <div className="empty-state">
              <i className="ri-team-line"></i>
              <p>Aucun collaborateur pour le moment</p>
              <p className="hint">Invitez des personnes à collaborer sur ce projet</p>
            </div>
          )}
        </div>

        {/* Formulaire d'invitation */}
        {showInviteForm && canInvite && (
          <div className="invite-form">
            <h4>Inviter un collaborateur</h4>
            <form onSubmit={handleInvite}>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="email@exemple.com"
                  required
                />
              </div>

              <div className="form-group">
                <label>Rôle</label>
                <select 
                  value={inviteRole}
                  onChange={(e) => handleRoleChangeInForm(e.target.value)}
                >
                  <option value="VIEWER">Lecteur - Peut seulement voir</option>
                  <option value="EDITOR">Éditeur - Peut modifier</option>
                  {isOwner && <option value="ADMIN">Admin - Tous les droits</option>}
                </select>
              </div>

              <div className="form-group">
                <label>Permissions détaillées</label>
                <div className="permissions-grid">
                  <label className="permission-item">
                    <input
                      type="checkbox"
                      checked={invitePermissions.canEdit}
                      onChange={(e) => setInvitePermissions(prev => ({
                        ...prev, canEdit: e.target.checked
                      }))}
                    />
                    <span>Peut modifier le contenu</span>
                  </label>
                  <label className="permission-item">
                    <input
                      type="checkbox"
                      checked={invitePermissions.canPublish}
                      onChange={(e) => setInvitePermissions(prev => ({
                        ...prev, canPublish: e.target.checked
                      }))}
                    />
                    <span>Peut publier le projet</span>
                  </label>
                  <label className="permission-item">
                    <input
                      type="checkbox"
                      checked={invitePermissions.canInvite}
                      onChange={(e) => setInvitePermissions(prev => ({
                        ...prev, canInvite: e.target.checked
                      }))}
                    />
                    <span>Peut inviter d'autres personnes</span>
                  </label>
                  <label className="permission-item">
                    <input
                      type="checkbox"
                      checked={invitePermissions.canViewAnalytics}
                      onChange={(e) => setInvitePermissions(prev => ({
                        ...prev, canViewAnalytics: e.target.checked
                      }))}
                    />
                    <span>Peut voir les statistiques</span>
                  </label>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" onClick={() => setShowInviteForm(false)}>
                  Annuler
                </button>
                <button type="submit" disabled={isInviting}>
                  {isInviting ? 'Invitation...' : 'Inviter'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Footer avec actions */}
        <div className="footer compact">
          {canInvite && !showInviteForm && (
            <button 
              className="btn primary"
              onClick={() => setShowInviteForm(true)}
            >
              <i className="ri-user-add-line"></i>
              Inviter un collaborateur
            </button>
          )}
          <button className="btn secondary" onClick={onClose}>
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

export default CollaboratorPanel;
