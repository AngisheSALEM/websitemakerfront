import React from "react";
import { useCollaborators } from "../../../../hooks";

const CollaboratorModals = ({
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
  fetchProjects
}) => {
  // ✅ Utiliser le hook useCollaborators
  const { sendCollaboratorRequest, removeCollaborator, loading, error } = useCollaborators();
  const [inviteMessage, setInviteMessage] = React.useState('');
  
  // Fonction pour envoyer une demande de collaboration
  const handleSendRequest = async () => {
    if (!inviteEmail || !inviteEmail.trim()) {
      showToast('Veuillez entrer une adresse email', 'error');
      return;
    }

    // Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inviteEmail)) {
      showToast('Adresse email invalide', 'error');
      return;
    }

    try {
      await sendCollaboratorRequest(inviteEmail, inviteMessage);
      showToast(`Demande envoyée à ${inviteEmail}`, 'success');
      setInviteEmail('');
      setInviteMessage('');
      setSettingsModalOpen(false);
      setResultModalOpen(true);
      
      // Rafraîchir les projets si nécessaire
      if (fetchProjects) {
        fetchProjects();
      }
    } catch (err) {
      console.error('Erreur envoi demande:', err);
      showToast(err.message || 'Erreur lors de l\'envoi de la demande', 'error');
    }
  };

  return (
    <>
      {/* Modal Ajout collaborateur */}
      {settingsModalOpen && (
        <div
          className="backdrop  open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settingsTitle"
        >
          <div className="modal">
             <header>
              <h3 id="settingsTitle">
                <i className="ri-user-add-line"></i> Ajouter un collaborateur
              </h3>
              <button
                className="icon-btn"
                aria-label="Fermer"
                onClick={() => setSettingsModalOpen(false)}
              >
                <i className="ri-close-line"></i>
              </button>
            </header>
            <div className="body">
              <form>
               <div className="add-collab-description">
                  <p>
                    Envoyez une demande de collaboration. L'utilisateur recevra une notification
                    et pourra accepter ou refuser votre demande.
                  </p>
               <div className="form-grid">
                  <div className="field">
                    <label htmlFor="email">
                      Email du collaborateur
                    </label>
                    <input
                      id="email"
                      type="email"
                      placeholder="exemple@email.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="message">
                      Message (optionnel)
                    </label>
                    <textarea
                      id="message"
                      placeholder="Bonjour, j'aimerais collaborer avec vous..."
                      value={inviteMessage}
                      onChange={(e) => setInviteMessage(e.target.value)}
                      rows="3"
                    />
                  </div>
                </div> 
                </div>
              </form>
            </div>
            <div className="footer">
              <button
                type="button"
                className="btn  secondary"
                onClick={() => setSettingsModalOpen(false)}
              >
                Annuler
              </button>
              <button 
                type="button" 
                className="btn  primary"
                onClick={handleSendRequest}
                disabled={loading || !inviteEmail.trim()}
              >
                {loading ? (
                  <>
                    <i className="ri-loader-4-line  animate-spin"></i>
                    Envoi...
                  </>
                ) : (
                  'Envoyer la demande'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Lien d'invitation */}
      {linkModalOpen && (
        <div
          className="backdrop  open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="linkTitle"
        >
          <div className="modal">
            <div className="header">
              <h2 id="linkTitle">Lien d'invitation</h2>
              <button
                className="close"
                onClick={() => setLinkModalOpen(false)}
                aria-label="Fermer"
              >
                &times;
              </button>
            </div>
            <div className="body">
              <p>Partagez ce lien pour inviter des collaborateurs :</p>
              <div className="link-container">
                <input
                  type="text"
                  readOnly
                  value="https://websitemaker.com/invite/abc123"
                  className="link-input"
                />
                <button className="btn  copy-btn">Copier</button>
              </div>
            </div>
            <div className="footer">
              <button
                type="button"
                className="btn  primary"
                onClick={() => setLinkModalOpen(false)}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Résultat */}
      {resultModalOpen && (
        <div
          className="backdrop  open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resultTitle"
        >
          <div className="modal">
            <div className="header">
              <h2 id="resultTitle">Invitation envoyée</h2>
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
                <i className="ri-check-circle-line"></i>
                <p>Demande de collaboration envoyée !</p>
                <p style={{ fontSize: '0.9rem', marginTop: '8px', opacity: 0.8 }}>
                  L'utilisateur recevra une notification et pourra accepter ou refuser votre demande.
                </p>
              </div>
            </div>
            <div className="footer">
              <button
                type="button"
                className="btn  primary"
                onClick={() => setResultModalOpen(false)}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Profil collaborateur */}
      {collabProfileModalOpen && (
        <div
          className="backdrop  open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profileTitle"
        >
          <div className="modal">
            <div className="header">
              <h2 id="profileTitle">Profil de {currentCollabName}</h2>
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
                  <p>Collaborateur actif</p>
                </div>
              </div>
              <div className="collaborator-projects">
                <h4>Projets en collaboration</h4>
                <div className="projects-list">
                  {projects
                    ?.filter((p) => p.collaborators?.includes(currentCollabName))
                    ?.map((project) => (
                      <div key={project.id} className="project-item">
                        <span>{project.name}</span>
                        <span className="project-status">{project.status}</span>
                      </div>
                    )) || (
                    <p>Aucun projet en collaboration</p>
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
                Fermer
              </button>
              <button
                type="button"
                className="btn  delete"
                disabled={loading}
                onClick={async () => {
                  if (!currentCollabName) return;
                  
                  try {
                    // ✅ Utiliser le hook au lieu de la logique locale
                    await removeCollaborator(currentCollabName);
                    
                    showToast(
                      `Collaborateur "${currentCollabName}" supprimé de tous les projets.`,
                      "success"
                    );
                    setCollabProfileModalOpen(false);
                  } catch (err) {
                    console.error('Erreur suppression collaborateur:', err);
                    showToast(
                      `Erreur lors de la suppression: ${err.message}`,
                      "error"
                    );
                  }
                }}
              >
                {loading ? (
                  <>
                    <i className="ri-loader-4-line  animate-spin"></i>
                    Suppression...
                  </>
                ) : (
                  "Supprimer"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CollaboratorModals;