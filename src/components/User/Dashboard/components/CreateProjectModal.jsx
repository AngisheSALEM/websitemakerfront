import React, { useState, useEffect } from "react";
import useTemplates from "../../../../hooks/useTemplates";
import { useCollaborators } from "../../../../hooks";

const CreateProjectModal = ({
  createModalOpen,
  setCreateModalOpen,
  createFormData,
  setCreateFormData,
  selectedCollaborators,
  setSelectedCollaborators,
  inviteCollabPropsOpen,
  setInviteCollabPropsOpen,
  projects,
  createProject,
  fetchProjects,
  generateId,
  showToast
}) => {
  // ✅ TOUS les hooks DOIVENT être appelés avant tout return conditionnel
  const { loadTemplate } = useTemplates();
  const { collaborators, loading: collaboratorsLoading } = useCollaborators();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCollaboratorIds, setSelectedCollaboratorIds] = useState([]);

  // ✅ Return conditionnel APRÈS tous les hooks
  if (!createModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Préparer les données du projet (sans collaborateurs)
      const projectData = {
        name: createFormData.name,
        description: createFormData.description,
        template: createFormData.template,
        status: "in-progress",
        type: createFormData.template.toUpperCase(),
        pages: createFormData.pages,
        sections: createFormData.sections,
        createdAt: new Date(),
        updatedAt: new Date(),
        size: Math.random() * 50 + 1
      };

      console.log('📤 Création du projet:', projectData);
      
      // ✅ Créer le projet
      const newProject = await createProject(projectData);
      
      // ✅ Inviter les collaborateurs sélectionnés
      if (selectedCollaboratorIds.length > 0) {
        console.log('📤 Invitation des collaborateurs:', selectedCollaboratorIds);
        
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
        
        for (const collaboratorId of selectedCollaboratorIds) {
          try {
            const response = await fetch(`${API_BASE_URL}/projects/${newProject.id}/invite-collaborator`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              credentials: 'include',
              body: JSON.stringify({
                collaboratorId: collaboratorId,
                role: 'MEMBER'
              })
            });
            
            if (!response.ok) {
              throw new Error(`Erreur HTTP: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('✅ Collaborateur invité:', data);
          } catch (inviteError) {
            console.error('Erreur invitation collaborateur:', inviteError);
            // Continue même si une invitation échoue
          }
        }
        
        showToast(`✅ Projet créé avec ${selectedCollaboratorIds.length} collaborateur(s) invité(s) !`, "success");
      } else {
        showToast("✅ Projet créé et sauvegardé avec succès !", "success");
      }
      
      // ✅ Rafraîchir la liste des projets depuis le serveur
      fetchProjects();

      // ✅ Nettoyage du formulaire après succès
      setCreateModalOpen(false);
      setCreateFormData({
        name: "",
        template: "blank",
        description: "",
        sections: 3,
        pages: 1,
        collaborators: "",
      });
      setSelectedCollaboratorIds([]);
      setSelectedCollaborators([]);
    } catch (error) {
      console.error('Erreur création projet:', error);
      showToast('❌ Erreur lors de la création du projet', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="backdrop  open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="createTitle"
    >
      <div className="modal">
        <header>
          <h3 id="createTitle">
            <i className="ri-file-add-line" aria-hidden="true"></i> Nouveau
            projet
          </h3>
          <button
            className="icon-btn"
            aria-label="Fermer"
            onClick={() => setCreateModalOpen(false)}
          >
            <i className="ri-close-line"></i>
          </button>
        </header>
        <form onSubmit={handleSubmit}>
          <div className="body">
            <div className="form-grid">
              <div className="field">
                <label htmlFor="projName">Nom du projet</label>
                <input
                  id="projName"
                  name="name"
                  maxLength="30"
                  required
                  placeholder="Mon super site"
                  value={createFormData.name}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      name: e.target.value,
                    })
                  }
                />
                <small>30 caractères max</small>
              </div>
              <div className="field">
                <label htmlFor="projTemplate">Template de départ</label>
                <select
                  id="projTemplate"
                  name="template"
                  value={createFormData.template}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      template: e.target.value,
                    })
                  }
                >
                  <option value="portfolio">Portfolio</option>
                  <option value="blog">Blog</option>
                  <option value="ecommerce">E‑commerce</option>
                  <option value="landing">Landing</option>
                </select>
              </div>
              <div className="field" style={{ gridColumn: "1/-1" }}>
                <label htmlFor="projDesc">Description</label>
                <textarea
                  id="projDesc"
                  name="description"
                  maxLength="200"
                  rows="3"
                  placeholder="But du projet, notes…"
                  value={createFormData.description}
                  onChange={(e) =>
                    setCreateFormData({
                      ...createFormData,
                      description: e.target.value,
                    })
                  }
                ></textarea>
                <small>200 caractères max</small>
              </div>
              <div className="field" style={{ gridColumn: "1/-1" }}>
                <details>
                  <summary>
                    <strong>Paramètres avancés</strong>
                  </summary>
                  <div className="divider"></div>
                  <div className="form-grid">
                    <div className="field" style={{ gridColumn: "1/-1" }}>
                      <label>Espace collaboratif</label>
                      <div className="inline">
                        <input
                          type="text"
                          placeholder="Cliquez sur 'Inviter' pour sélectionner des collaborateurs"
                          name="collaborators"
                          value={createFormData.collaborators}
                          readOnly
                          style={{ cursor: 'pointer' }}
                          onClick={() => setInviteCollabPropsOpen(true)}
                        />
                        <button
                          type="button"
                          className="btn-invite-collab"
                          onClick={() =>
                            setInviteCollabPropsOpen(!inviteCollabPropsOpen)
                          }
                        >
                          <i className="ri-user-add-line"></i>Inviter
                        </button>
                      </div>
                      
                      {/* Affichage des collaborateurs sélectionnés */}
                      {selectedCollaboratorIds.length > 0 && (
                        <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          {selectedCollaboratorIds.map((collabId, index) => {
                            const collab = collaborators.find(c => c.userId === collabId);
                            if (!collab) return null;
                            return (
                              <div
                                key={collabId}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  padding: '4px 8px',
                                  background: '#6366f1',
                                  color: 'white',
                                  borderRadius: '16px',
                                  fontSize: '0.85em'
                                }}
                              >
                                <span>{collab.fullName}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    // Retirer le collaborateur
                                    const newSelectedIds = selectedCollaboratorIds.filter(id => id !== collabId);
                                    setSelectedCollaboratorIds(newSelectedIds);
                                    
                                    const newSelected = selectedCollaborators.filter((_, i) => i !== index);
                                    setSelectedCollaborators(newSelected);
                                    setCreateFormData({
                                      ...createFormData,
                                      collaborators: newSelected.join(", "),
                                    });
                                  }}
                                  style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'white',
                                    cursor: 'pointer',
                                    padding: '0',
                                    display: 'flex',
                                    alignItems: 'center',
                                    fontSize: '16px'
                                  }}
                                >
                                  <i className="ri-close-line"></i>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                      <div
                        className={` invite-collab-props ${
                          inviteCollabPropsOpen ? "active" : ""
                        }`}
                      >
                        {collaboratorsLoading ? (
                          <div style={{ padding: '10px', textAlign: 'center' }}>
                            <i className="ri-loader-4-line animate-spin"></i> Chargement...
                          </div>
                        ) : collaborators.length === 0 ? (
                          <div style={{ padding: '10px', textAlign: 'center', fontSize: '0.9em', opacity: 0.7 }}>
                            Aucun collaborateur dans votre carnet.
                            <br />
                            Ajoutez-en depuis la sidebar !
                          </div>
                        ) : (
                          <ul>
                            {collaborators
                              .filter(
                                (collab) =>
                                  !selectedCollaboratorIds.includes(collab.userId)
                              )
                              .map((collab) => (
                                <li
                                  key={collab.id}
                                  onClick={() => {
                                    // Ajouter l'ID du collaborateur
                                    const newSelectedIds = [
                                      ...selectedCollaboratorIds,
                                      collab.userId,
                                    ];
                                    setSelectedCollaboratorIds(newSelectedIds);
                                    
                                    // Ajouter le nom pour l'affichage
                                    const newSelected = [
                                      ...selectedCollaborators,
                                      collab.fullName,
                                    ];
                                    setSelectedCollaborators(newSelected);
                                    setCreateFormData({
                                      ...createFormData,
                                      collaborators: newSelected.join(", "),
                                    });
                                    
                                    // Fermer la liste après sélection
                                    setInviteCollabPropsOpen(false);
                                  }}
                                  style={{ cursor: 'pointer' }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {collab.avatar ? (
                                      <img 
                                        src={collab.avatar} 
                                        alt={collab.fullName}
                                        style={{ 
                                          width: '24px', 
                                          height: '24px', 
                                          borderRadius: '50%',
                                          objectFit: 'cover'
                                        }}
                                      />
                                    ) : (
                                      <div style={{
                                        width: '24px',
                                        height: '24px',
                                        borderRadius: '50%',
                                        background: '#6366f1',
                                        color: 'white',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '12px',
                                        fontWeight: 'bold'
                                      }}>
                                        {collab.fullName.charAt(0).toUpperCase()}
                                      </div>
                                    )}
                                    <div>
                                      <div style={{ fontWeight: '500' }}>{collab.fullName}</div>
                                      <div style={{ fontSize: '0.85em', opacity: 0.7 }}>{collab.email}</div>
                                    </div>
                                  </div>
                                </li>
                              ))}
                          </ul>
                        )}
                      </div>
                      <small>
                        Ajoutez des collaborateurs maintenant ou plus tard
                        depuis la carte projet.
                      </small>
                    </div>
                  </div>
                  <div className="field">
                    <label>Sections</label>
                    <div className="inline">
                      <input
                        type="range"
                        name="sections"
                        min="1"
                        max="5"
                        value={createFormData.sections}
                        onChange={(e) =>
                          setCreateFormData({
                            ...createFormData,
                            sections: e.target.value,
                          })
                        }
                      />
                      <strong>
                        <span>{createFormData.sections}</span>
                      </strong>
                      <small>(Header, Héros, Contact…)</small>
                    </div>
                  </div>
                  <div className="field">
                    <label>Pages</label>
                    <div className="inline">
                      <input
                        type="range"
                        name="pages"
                        min="1"
                        max="5"
                        value={createFormData.pages}
                        onChange={(e) =>
                          setCreateFormData({
                            ...createFormData,
                            pages: e.target.value,
                          })
                        }
                      />
                      <strong>
                        <span>{createFormData.pages}</span>
                      </strong>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </div>
          <div className="footer">
            <button
              type="button"
              className="btn  secondary"
              onClick={() => setCreateModalOpen(false)}
            >
              Annuler
            </button>
            <button 
              className="btn" 
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? '⏳ Création en cours...' : 'Commencer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;