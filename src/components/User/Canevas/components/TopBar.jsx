import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const TopBar = ({ 
  state, 
  switchPage, 
  toggleGrid, 
  toggleChatbot, 
  generateExportHTML, 
  setExportCode, 
  setShowExportDialog,
  setIsPreviewOpen,
  setShowSaveDialog,
  setShowInviteDialog,
  setShowRenameDialog,
  updatePageCount,
  undo,
  redo,
  historyIndex,
  history,
  // ✅ Fonctions JSX Export
  generateJSXCode,
  generateStyledComponentsCode,
  copyJSXCode,
  downloadJSXCode,
  downloadStyledComponentsCode,
  // ✅ Database Schema Editor
  setIsDatabaseEditorOpen,
  // ✅ Template Importer
  setIsTemplateImporterOpen,
}) => {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [showPageCountInput, setShowPageCountInput] = React.useState(false);
  const [pageCountValue, setPageCountValue] = React.useState(state.pages.length);

  const handleGoToHosting = () => {
    if (projectId) {
      navigate(`/hosting/${projectId}`);
    } else {
      console.error('❌ Project ID manquant');
    }
  };

  const handleStatusToggle = async () => {
    if (!projectId) {
      console.error('❌ Project ID manquant');
      return;
    }

    // Si déjà publié, ne rien faire
    if (state.status === 'published') {
      return;
    }

    try {
      const newStatus = state.status === 'draft' ? 'COMPLETED' : 'DRAFT';
      
      const response = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:3000'}/api/projects/${projectId}/status`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ status: newStatus })
        }
      );

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Statut mis à jour:', result.status);
        
        // Mettre à jour l'état local (convertir en minuscules pour l'affichage)
        const displayStatus = result.status.toLowerCase();
        // Note: Vous devrez ajouter une fonction pour mettre à jour le state.status
        // ou recharger les données du projet
        window.location.reload(); // Solution temporaire
      } else {
        console.error('❌ Erreur lors de la mise à jour du statut');
      }
    } catch (error) {
      console.error('❌ Erreur:', error);
    }
  };

  const handlePageCountChange = (e) => {
    const value = parseInt(e.target.value) || 1;
    setPageCountValue(Math.max(1, Math.min(20, value)));
  };

  const handlePageCountSubmit = () => {
    if (updatePageCount) {
      updatePageCount(pageCountValue);
      setShowPageCountInput(false);
    }
  };

  // Mettre à jour pageCountValue quand state.pages change
  React.useEffect(() => {
    setPageCountValue(state.pages.length);
  }, [state.pages.length]);

  return (
    <header className="topbar">
      <div className="tb-left">
        <div className="brand" title="WebsiteMaker">
          <a href="../Dashboard/index.html">
            <i className="ri-code-s-slash-line" aria-hidden="true"></i>
            <strong>WebsiteMaker</strong>
          </a>
        </div>
        <div className="pill" title="Utilisateur connecté">
          <i className="ri-user-3-line"></i>
          <span>{state.user}</span>
        </div>
        <div className="name-edit" onClick={() => setShowRenameDialog && setShowRenameDialog(true)} title="Renommer le projet">
          <span aria-label="Nom du projet">{state.projectName}</span>
          <i className="ri-pencil-line" aria-hidden="true"></i>
        </div>
        <button 
          className={`status-btn ${state.status === 'completed' || state.status === 'published' ? 'completed' : 'draft'}`}
          onClick={() => handleStatusToggle()}
          title={state.status === 'draft' ? 'Marquer comme terminé' : 'Projet terminé'}
          disabled={state.status === 'published'}
        >
          <i className={`ri-${state.status === 'draft' ? 'checkbox-blank-circle' : 'checkbox-circle'}-line`}></i>
          <span>
            {state.status === 'draft' && 'En cours'}
            {state.status === 'completed' && 'Terminé'}
            {state.status === 'published' && 'Hébergé'}
          </span>
        </button>
        <div className="collab">
          <div className="pill">
            <i className="ri-team-line"></i>
            <span>{state.collaborators.length}</span>
          </div>
          <div className="tooltip">{state.collaborators.join(", ")}</div>
          <button className="tbtn" title="Inviter un collaborateur" onClick={() => setShowInviteDialog(true)}>
            <i className="ri-user-add-line"></i>
            Inviter
          </button>
        </div>
      </div>

      <div className="tb-center">
        <div className="tabs" role="tablist" aria-label="Pages">
          {state.pages.map((_, pageIndex) => (
            <button 
              key={pageIndex}
              className={`tab ${state.currentPage === pageIndex ? 'active' : ''}`}
              onClick={() => switchPage(pageIndex)}
              role="tab" 
              aria-selected={state.currentPage === pageIndex}
            >
              {pageIndex + 1}
            </button>
          ))}
          
          {/* Bouton pour gérer le nombre de pages */}
          {!showPageCountInput ? (
            <button 
              className="tab" 
              onClick={() => setShowPageCountInput(true)}
              title="Gérer le nombre de pages (max 20)"
              style={{ 
                background: 'transparent',
                border: '1px dashed rgba(255,255,255,0.3)',
                color: 'rgba(255,255,255,0.6)'
              }}
            >
              <i className="ri-add-line"></i>
            </button>
          ) : (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '5px',
              padding: '0 10px'
            }}>
              <input
                type="number"
                min="1"
                max="20"
                value={pageCountValue}
                onChange={handlePageCountChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handlePageCountSubmit();
                  if (e.key === 'Escape') setShowPageCountInput(false);
                }}
                autoFocus
                style={{
                  width: '50px',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  border: '1px solid rgba(255,255,255,0.3)',
                  background: 'rgba(0,0,0,0.3)',
                  color: 'white',
                  fontSize: '12px'
                }}
              />
              <button
                onClick={handlePageCountSubmit}
                title="Valider"
                style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  border: 'none',
                  background: '#4CAF50',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                <i className="ri-check-line"></i>
              </button>
              <button
                onClick={() => setShowPageCountInput(false)}
                title="Annuler"
                style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  border: 'none',
                  background: '#f44336',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="tb-right">
        {/* Boutons Undo/Redo */}
        <button 
          className="icon-btn" 
          onClick={undo} 
          disabled={historyIndex <= 0}
          title="Annuler (Ctrl+Z)"
          style={{ opacity: historyIndex <= 0 ? 0.5 : 1 }}
        >
          <i className="ri-arrow-go-back-line"></i>
        </button>
        <button 
          className="icon-btn" 
          onClick={redo} 
          disabled={historyIndex >= history.length - 1}
          title="Rétablir (Ctrl+Y)"
          style={{ opacity: historyIndex >= history.length - 1 ? 0.5 : 1 }}
        >
          <i className="ri-arrow-go-forward-line"></i>
        </button>
        
        <button className="icon-btn" onClick={toggleGrid} title="Grille">
          <i className="ri-grid-line"></i>
        </button>
        <button className="icon-btn" onClick={toggleChatbot} title="Dialogue avec l'IA">
          <i className="ri-brain-line"></i>
        </button>
        <button className="icon-btn" onClick={() => setIsPreviewOpen(true)} title="Aperçu">
          <i className="ri-eye-line"></i>
        </button>
        <button className="icon-btn" onClick={() => setIsDatabaseEditorOpen(true)} title="Éditeur de base de données">
          <i className="ri-database-2-line"></i>
        </button>
        <button className="btn secondary" title="Sauvegarder le projet" onClick={() => setShowSaveDialog(true)}>
          <i className="ri-save-3-line"></i>
        </button>
        <button className="btn" title="Marquer le projet comme terminé">
          <i className="ri-flag-2-line"></i> Terminer
        </button>
        <button className="btn" onClick={() => {
          const code = generateExportHTML();
          setExportCode(code);
          setShowExportDialog(true);
        }} title="Exporter le code (HTML, JSX, CSS)">
          <i className="ri-code-s-slash-line"></i>
          Export
        </button>
        
        <button className="btn" onClick={handleGoToHosting} title="Héberger sur Vercel">
          <i className="ri-earth-line"></i>
          Héberger
        </button>
      </div>
    </header>
  );
};

export default TopBar;
