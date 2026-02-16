import React, { useState, useEffect } from "react";
import { useCollaborators } from "../../../../hooks";
import { useInvitations } from "../../../../hooks/useInvitations";

const EnhancedCollaboratorModals = ({
  settingsModalOpen,
  setSettingsModalOpen,
  linkModalOpen,
  setLinkModalOpen,
  resultModalOpen,
  setResultModalOpen,
  collabProfileModalOpen,
  setCollabProfileModalOpen,
  currentCollabName,
  inviteEmail,
  setInviteEmail,
  showToast,
  projects,
  fetchProjects,
  currentProjectId
}) => {
  // Hooks
  const { removeCollaborator, loading: collabLoading } = useCollaborators();
  const { 
    sendEmailInvitation, 
    generateInviteLink, 
    copyToClipboard,
    loading: inviteLoading,
    error: inviteError 
  } = useInvitations(currentProjectId);

  // États locaux
  const [selectedRole, setSelectedRole] = useState('member');
  const [inviteLink, setInviteLink] = useState('');
  const [linkLoading, setLinkLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);

  // 📧 Envoyer une invitation par email
  const handleSendEmailInvitation = async () => {
    if (!inviteEmail || !currentProjectId) {
      showToast('Email et projet requis', 'error');
      return;
    }

    setEmailLoading(true);
    try {
      await sendEmailInvitation(inviteEmail, selectedRole, currentProjectId);
      
      showToast('Invitation envoyée avec succès !', 'success');
      setSettingsModalOpen(false);
      setResultModalOpen(true);
      setInviteEmail('');
      
      // Rafraîchir les données
      if (fetchProjects) fetchProjects();
      
    } catch (err) {
      showToast(`Erreur: ${err.message}`, 'error');
    } finally {
      setEmailLoading(false);
    }
  };

  // 🔗 Générer un lien d'invitation
  const handleGenerateInviteLink = async () => {
    if (!currentProjectId) {
      showToast('Projet requis', 'error');
      return;
    }

    setLinkLoading(true);
    try {
      const result = await generateInviteLink(selectedRole, currentProjectId);
      setInviteLink(result.fullUrl);
      showToast('Lien généré avec succès !', 'success');
    } catch (err) {
      showToast(`Erreur: ${err.message}`, 'error');
    } finally {
      setLinkLoading(false);
    }
  };

  // 📋 Copier le lien
  const handleCopyLink = async () => {
    try {
      const success = await copyToClipboard(inviteLink);
      if (success) {
        showToast('Lien copié dans le presse-papiers !', 'success');
      }
    } catch (err) {
      showToast('Erreur lors de la copie', 'error');
    }
  };

  // 🗑️ Supprimer un collaborateur
  const handleRemoveCollaborator = async () => {
    if (!currentCollabName) return;
    
    try {
      await removeCollaborator(currentCollabName);
      showToast(`Collaborateur "${currentCollabName}" supprimé.`, 'success');
      setCollabProfileModalOpen(false);
      if (fetchProjects) fetchProjects();
    } catch (err) {
      showToast(`Erreur: ${err.message}`, 'error');
    }
  };

  // Générer le lien automatiquement quand le modal s'ouvre
  useEffect(() => {
    if (linkModalOpen && currentProjectId && !inviteLink) {
      handleGenerateInviteLink();
    }
  }, [linkModalOpen, currentProjectId]);

  // Reset du lien quand le rôle change
  useEffect(() => {
    if (linkModalOpen && inviteLink) {
      setInviteLink('');
      handleGenerateInviteLink();
    }
  }, [selectedRole]);

  return (
    <>
      {/* 📧 Modal Invitation par Email */}
      {settingsModalOpen && (
        <div className="backdrop  open" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="header">
              <h2>Inviter un collaborateur</h2>
              <button
                className="close"
                onClick={() => setSettingsModalOpen(false)}
                aria-label="Fermer"
              >
                &times;
              </button>
            </div>
            
            <div className="body">
              <form onSubmit={(e) => { e.preventDefault(); handleSendEmailInvitation(); }}>
                <div className="form-group">
                  <label htmlFor="collaboratorEmail">
                    <i className="ri-mail-line"></i>
                    Email du collaborateur
                  </label>
                  <input
                    type="email"
                    id="collaboratorEmail"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="exemple@email.com"
                    required
                    disabled={emailLoading}
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="collaboratorRole">
                    <i className="ri-user-settings-line"></i>
                    Rôle
                  </label>
                  <select
                    id="collaboratorRole"
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    disabled={emailLoading}
                  >
                    <option value="member">👤 Membre - Accès en lecture</option>
                    <option value="editor">✏️ Éditeur - Peut modifier</option>
                    <option value="admin">⚡ Admin - Contrôle total</option>
                  </select>
                </div>

                <div className="invitation-preview">
                  <h4>📧 Aperçu de l'invitation</h4>
                  <div className="preview-card">
                    <p><strong>Destinataire:</strong> {inviteEmail || 'exemple@email.com'}</p>
                    <p><strong>Rôle:</strong> {selectedRole}</p>
                    <p><strong>Projet:</strong> {projects?.find(p => p.id === currentProjectId)?.name || 'Projet actuel'}</p>
                  </div>
                </div>
              </form>
            </div>
            
            <div className="footer">
              <button
                type="button"
                className="btn  secondary"
                onClick={() => setSettingsModalOpen(false)}
                disabled={emailLoading}
              >
                Annuler
              </button>
              <button
                type="button"
                className="btn  primary"
                onClick={handleSendEmailInvitation}
                disabled={emailLoading || !inviteEmail}
              >
                {emailLoading ? (
                  <>
                    <i className="ri-loader-4-line  animate-spin"></i>
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    <i className="ri-send-plane-line"></i>
                    Envoyer l'invitation
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🔗 Modal Lien d'Invitation */}
      {linkModalOpen && (
        <div className="backdrop  open" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="header">
              <h2>
                <i className="ri-link"></i>
                Lien d'invitation
              </h2>
              <button
                className="close"
                onClick={() => setLinkModalOpen(false)}
                aria-label="Fermer"
              >
                &times;
              </button>
            </div>
            
            <div className="body">
              <div className="form-group">
                <label htmlFor="linkRole">
                  <i className="ri-user-settings-line"></i>
                  Rôle pour ce lien
                </label>
                <select
                  id="linkRole"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  disabled={linkLoading}
                >
                  <option value="member">👤 Membre</option>
                  <option value="editor">✏️ Éditeur</option>
                  <option value="admin">⚡ Admin</option>
                </select>
              </div>

              <div className="link-section">
                <p>
                  <i className="ri-share-line"></i>
                  Partagez ce lien pour inviter des collaborateurs :
                </p>
                
                {linkLoading ? (
                  <div className="loading-container">
                    <i className="ri-loader-4-line  animate-spin"></i>
                    <span>Génération du lien...</span>
                  </div>
                ) : inviteLink ? (
                  <div className="link-container">
                    <div className="link-input-group">
                      <input
                        type="text"
                        readOnly
                        value={inviteLink}
                        className="link-input"
                      />
                      <button 
                        className="btn  copy-btn"
                        onClick={handleCopyLink}
                        title="Copier le lien"
                      >
                        <i className="ri-file-copy-line"></i>
                        Copier
                      </button>
                    </div>
                    
                    <div className="link-actions">
                      <button 
                        className="btn  secondary  small"
                        onClick={handleGenerateInviteLink}
                        disabled={linkLoading}
                      >
                        <i className="ri-refresh-line"></i>
                        Nouveau lien
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="error-container">
                    <p>❌ Erreur lors de la génération du lien</p>
                    <button 
                      className="btn  secondary"
                      onClick={handleGenerateInviteLink}
                    >
                      <i className="ri-refresh-line"></i>
                      Réessayer
                    </button>
                  </div>
                )}
              </div>

              <div className="link-info">
                <div className="info-item">
                  <i className="ri-time-line"></i>
                  <span>Ce lien expire dans 7 jours</span>
                </div>
                <div className="info-item">
                  <i className="ri-shield-check-line"></i>
                  <span>Rôle attribué: <strong>{selectedRole}</strong></span>
                </div>
                <div className="info-item">
                  <i className="ri-global-line"></i>
                  <span>Accessible à toute personne avec le lien</span>
                </div>
              </div>
            </div>
            
            <div className="footer">
              <button
                type="button"
                className="btn  primary"
                onClick={() => setLinkModalOpen(false)}
              >
                <i className="ri-check-line"></i>
                Terminé
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Modal Résultat */}
      {resultModalOpen && (
        <div className="backdrop  open" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="header">
              <h2>
                <i className="ri-check-circle-line  text-success"></i>
                Invitation envoyée
              </h2>
              <button
                className="close"
                onClick={() => setResultModalOpen(false)}
                aria-label="Fermer"
              >
                &times;
              </button>
            </div>
            
            <div className="body">
              <div className="success-message">
                <div className="success-icon">
                  <i className="ri-mail-check-line"></i>
                </div>
                <h3>Email d'invitation envoyé !</h3>
                <p>Le collaborateur recevra un email avec un lien pour rejoindre le projet.</p>
                
                <div className="next-steps">
                  <h4>Prochaines étapes :</h4>
                  <ul>
                    <li>✉️ L'invitation a été envoyée à <strong>{inviteEmail}</strong></li>
                    <li>🔗 Le destinataire cliquera sur le lien dans l'email</li>
                    <li>👤 Il rejoindra automatiquement en tant que <strong>{selectedRole}</strong></li>
                    <li>🔔 Vous recevrez une notification quand il acceptera</li>
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="footer">
              <button
                type="button"
                className="btn  primary"
                onClick={() => setResultModalOpen(false)}
              >
                <i className="ri-check-line"></i>
                Parfait !
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 👤 Modal Profil Collaborateur */}
      {collabProfileModalOpen && (
        <div className="backdrop  open" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="header">
              <h2>
                <i className="ri-user-line"></i>
                Profil de {currentCollabName}
              </h2>
              <button
                className="close"
                onClick={() => setCollabProfileModalOpen(false)}
                aria-label="Fermer"
              >
                &times;
              </button>
            </div>
            
            <div className="body">
              <div className="collaborator-profile">
                <div className="profile-avatar">
                  <div className="avatar-placeholder">
                    {currentCollabName?.charAt(0) || "?"}
                  </div>
                </div>
                <div className="profile-info">
                  <h3>{currentCollabName}</h3>
                  <p>
                    <i className="ri-checkbox-circle-line  text-success"></i>
                    Collaborateur actif
                  </p>
                </div>
              </div>
              
              <div className="collaborator-projects">
                <h4>
                  <i className="ri-folder-line"></i>
                  Projets en collaboration
                </h4>
                <div className="projects-list">
                  {projects
                    ?.filter((p) => p.collaborators?.includes(currentCollabName))
                    ?.map((project) => (
                      <div key={project.id} className="project-item">
                        <div className="project-info">
                          <i className="ri-file-line"></i>
                          <span>{project.name}</span>
                        </div>
                        <span className={` project-status  status-${ project. status}`}>
                          {project.status}
                        </span>
                      </div>
                    )) || (
                    <div className="empty-state">
                      <i className="ri-folder-open-line"></i>
                      <p>Aucun projet en collaboration</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="footer">
              <button
                type="button"
                className="btn  secondary"
                onClick={() => setCollabProfileModalOpen(false)}
              >
                <i className="ri-close-line"></i>
                Fermer
              </button>
              <button
                type="button"
                className="btn  delete"
                disabled={collabLoading}
                onClick={handleRemoveCollaborator}
              >
                {collabLoading ? (
                  <>
                    <i className="ri-loader-4-line  animate-spin"></i>
                    Suppression...
                  </>
                ) : (
                  <>
                    <i className="ri-delete-bin-line"></i>
                    Supprimer
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default EnhancedCollaboratorModals;
