import React from "react";
import "./Canevas.css";

// Import des hooks personnalisés
import {
  useCanvasState,
  useCanvasEvents,
  useCanvasStyles,
  useCanvasExport,
  useCanvasSave,
  useCanvasToJSX,
} from "./hooks";
import { useElementResize } from "./hooks/useElementResize";

// Import des sous-composants
import {
  TopBar,
  ToolsPanel,
  Canvas,
  PropertiesPanel,
  ChatbotPanel,
  ExportDialog,
  ToastSystem,
  Prev,
  SaveDialog,
  InviteDialog,
  ElementsPanel,
  RenameProjectDialog,
} from "./components";
import DatabaseSchemaEditor from "./components/DatabaseSchemaEditor/DatabaseSchemaEditor";
import SkeletonLoader from "../../../components/common/SkeletonLoader";
import TemplateImporter from "./components/TemplateImporter/TemplateImporter";

const Canevas = () => {
  // État pour l'éditeur de base de données
  const [isDatabaseEditorOpen, setIsDatabaseEditorOpen] = React.useState(false);
  const [databaseSchema, setDatabaseSchema] = React.useState(null);
  
  // État pour l'importateur de templates
  const [isTemplateImporterOpen, setIsTemplateImporterOpen] = React.useState(false);
  
  // ✅ État partagé pour la section active (détectée automatiquement)
  const [activeSection, setActiveSection] = React.useState(0);
  
  // ✅ Synchroniser activeSection avec window.__ACTIVE_SECTION__ pour addElement
  React.useEffect(() => {
    window.__ACTIVE_SECTION__ = activeSection;
    console.log(`🔄 Synchronisation: window.__ACTIVE_SECTION__ = ${activeSection}`);
  }, [activeSection]);

  // Utilisation des hooks personnalisés pour la logique métier
  const canvasState = useCanvasState();
  const canvasEvents = useCanvasEvents(canvasState);
  const canvasStyles = useCanvasStyles(canvasState);
  const canvasExport = useCanvasExport({
    state: canvasState.state,
    getElementInlineStyles: canvasStyles.getElementInlineStyles,
    showToast: (message) => canvasState.showToast(message, "info"),
  });
  const canvasToJSX = useCanvasToJSX({
    state: canvasState.state,
    getElementInlineStyles: canvasStyles.getElementInlineStyles,
    showToast: canvasState.showToast,
  });
  const canvasSave = useCanvasSave(canvasState.state, canvasState.showToast, canvasState.setState);

  // Charger le schéma de base de données ET les données Canvas du projet
  React.useEffect(() => {
    const loadProjectData = async () => {
      if (canvasSave.projectId) {
        try {
          console.log('🔍 Chargement des données pour le projet:', canvasSave.projectId);
          
          const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3000'}/api/projects/${canvasSave.projectId}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include' // ✅ Inclure les cookies pour l'authentification
          });
          
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          
          const data = await response.json();
          console.log('📦 Données du projet reçues:', data);
          
          // ✅ Charger le schéma de base de données
          if (data.databaseSchema) {
            console.log('✅ Schéma de base de données trouvé:', data.databaseSchema);
            setDatabaseSchema(data.databaseSchema);
          } else {
            console.log('⚠️ Aucun schéma de base de données trouvé pour ce projet');
            setDatabaseSchema(null);
          }

          // ✅ Charger les données Canvas du template
          if (data.canvasData) {
            console.log('🎨 Canvas Data trouvé:', data.canvasData);
            console.log('📄 Pages:', data.canvasData.pages?.length || 0);
            console.log('🧩 Composants:', data.canvasData.components?.length || 0);
            
            // ✅ Charger les pages du template dans le Canvas
            if (data.canvasData.pages && data.canvasData.pages.length > 0) {
              console.log('📥 Chargement des pages du template dans le Canvas...');
              
              // Importer les pages dans l'état du Canvas
              canvasState.setState(prevState => ({
                ...prevState,
                pages: data.canvasData.pages.map(page => ({
                  id: page.id,
                  name: page.name,
                  slug: page.slug,
                  order: page.order || 1,
                  sections: page.sections || []
                })),
                // Charger aussi les composants réutilisables
                components: data.canvasData.components || [],
                // Appliquer le thème
                theme: data.canvasData.theme || prevState.theme
              }));
              
              console.log('✅ Template chargé dans le Canvas !');
              canvasState.showToast('✅ Template chargé avec succès !', 'success');
            }
          } else {
            console.log('⚠️ Aucune donnée Canvas trouvée pour ce projet');
          }
        } catch (error) {
          console.error('❌ Erreur chargement données projet:', error);
          setDatabaseSchema(null);
        }
      }
    };
    loadProjectData();
  }, [canvasSave.projectId]);

  // Sauvegarder le schéma de base de données
  const handleSaveSchema = async (newSchema) => {
    try {
      console.log('💾 Sauvegarde du schéma:', newSchema);
      
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3000'}/api/projects/${canvasSave.projectId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // ✅ Inclure les cookies pour l'authentification
        body: JSON.stringify({ databaseSchema: newSchema })
      });
      
      if (response.ok) {
        const updatedProject = await response.json();
        setDatabaseSchema(newSchema);
        console.log('✅ Schéma sauvegardé:', updatedProject);
        canvasState.showToast('✅ Schéma de base de données sauvegardé', 'success');
      } else {
        const errorData = await response.json().catch(() => ({}));
        
        // ✅ Afficher les erreurs de validation si présentes
        if (errorData.validation && errorData.validation.errors) {
          const errorMessages = errorData.validation.errors.map(err => 
            `${err.model ? `[${err.model}${err.field ? `.${err.field}` : ''}] ` : ''}${err.message}`
          ).join('\n');
          throw new Error(`Validation échouée:\n${errorMessages}`);
        }
        
        throw new Error(errorData.error || 'Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('❌ Erreur sauvegarde schéma:', error);
      canvasState.showToast(`❌ ${error.message}`, 'error');
      throw error; // Propager l'erreur pour que DatabaseSchemaEditor ne se ferme pas
    }
  };

  // Extraction des propriétés des hooks pour simplifier l'utilisation
  const {
    // État principal
    state,
    setState,

    // États UI
    selected,
    toasts,
    showLoader,
    showExportDialog,
    setShowExportDialog,
    /* exportCode, */
    setExportCode,
    specialComponentsOpen,
    setSpecialComponentsOpen,
    categoryStates,
    setCategoryStates,
    formInputs,
    setFormInputs,
    propertyFields,
    isPreviewOpen,
    setIsPreviewOpen,
    showSaveDialog,
    setShowSaveDialog,
    showInviteDialog,
    setShowInviteDialog,
    showRenameDialog,
    setShowRenameDialog,
    activePanel,
    setActivePanel,
    canvasHeightMultiplier,

    // Actions
    showToast,
    increaseCanvasHeight,
    decreaseCanvasHeight,
    switchPage,
    toggleGrid,
    toggleChatbot,
    addElement,
    deleteElement,
    /* duplicateSelectedElement, */
    updateProjectName,
    updatePageCount,
    undo,
    redo,
    historyIndex,
    history,
  } = canvasState;

  const {
    // Références et événements
    canvasRef,
    selectElement,
    handleMouseDown,
    updateElementPosition,
    getCanvasBounds,
    getElementBoundsPx,
  } = canvasEvents;

  const {
    // Styles
    getElementInlineStyles,
    handlePropertyChange,
  } = canvasStyles;

  // ✅ Hook de redimensionnement
  const {
    handleResizeStart,
  } = useElementResize({
    state,
    setState,
    selected,
    saveToLocalStorage: canvasState.saveToLocalStorage,
  });

  const {
    // Export
    generateExportHTML,
    /* copyExportCode, */
    /* downloadExportCode, */
  } = canvasExport;
  const {
    // JSX Export
    generateJSXCode,
    generateStyledComponentsCode,
    copyJSXCode,
    downloadJSXCode,
    downloadStyledComponentsCode,
  } = canvasToJSX;
  const {
    // ID du projet depuis l'URL
    projectId,
    // Sauvegarde
    saveToDatabase,
    loadFromDatabase,
    autoSave,
    exportCanvasData,
    importCanvasData,
  } = canvasSave;

  return (
    <div className="canevas-container" data-theme="dark">
      {/* Loader */}
      {showLoader && (
        <SkeletonLoader type="canvas" message="Chargement du canvas..." fullScreen={true} />
      )}
      {/* Message anti-responsive */}
      <div className="anti-responsive">
        <h3>
          Website<b>Maker</b>
        </h3>
        <p>
          Vous ne pouvez pas accéder à cette page sur mobile ou sur tablette,
          veuillez ouvrir cette page sur un écran d'au moins 1100px de large
        </p>
        <button className="btn">
          <a href="../Dashboard/index.html">Retour au dashboard</a>
        </button>
      </div>
      <div className="app">
        {/* Barre supérieure */}
        <TopBar
          state={state}
          switchPage={switchPage}
          toggleGrid={toggleGrid}
          toggleChatbot={toggleChatbot}
          generateExportHTML={generateExportHTML}
          setExportCode={setExportCode}
          setShowExportDialog={setShowExportDialog}
          setIsPreviewOpen={setIsPreviewOpen}
          setShowSaveDialog={setShowSaveDialog}
          setShowInviteDialog={setShowInviteDialog}
          setShowRenameDialog={setShowRenameDialog}
          updatePageCount={updatePageCount}
          undo={undo}
          redo={redo}
          historyIndex={historyIndex}
          history={history}
          // ✅ Fonctions JSX Export
          generateJSXCode={generateJSXCode}
          generateStyledComponentsCode={generateStyledComponentsCode}
          copyJSXCode={copyJSXCode}
          downloadJSXCode={downloadJSXCode}
          downloadStyledComponentsCode={downloadStyledComponentsCode}
          setIsDatabaseEditorOpen={setIsDatabaseEditorOpen}
          setIsTemplateImporterOpen={setIsTemplateImporterOpen}
        />

        <div className="body">
          {/* Panneau des outils (gauche) */}
          {activePanel === "components" ? (
            <ToolsPanel
              state={state}
              canvasHeightMultiplier={canvasHeightMultiplier}
              onIncreaseCanvasHeight={increaseCanvasHeight}
              onDecreaseCanvasHeight={decreaseCanvasHeight}
              addElement={addElement}
              formInputs={formInputs}
              setFormInputs={setFormInputs}
              specialComponentsOpen={specialComponentsOpen}
              setSpecialComponentsOpen={setSpecialComponentsOpen}
              categoryStates={categoryStates}
              setCategoryStates={setCategoryStates}
              activePanel={activePanel}
              onToggle={setActivePanel}
            />
          ) : (
            <ElementsPanel
              state={state}
              activePanel={activePanel}
              onToggle={setActivePanel}
              selectElement={selectElement}
              switchPage={switchPage}
            />
          )}

          {/* Zone de création (centre) */}
          <Canvas
            state={state}
            canvasRef={canvasRef}
            selected={selected}
            selectElement={selectElement}
            handleMouseDown={handleMouseDown}
            getElementInlineStyles={getElementInlineStyles}
            canvasHeightMultiplier={canvasHeightMultiplier}
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            onResizeStart={handleResizeStart}
          />

          {/* Panneau des propriétés ou chatbot (droite) */}
          {!state.isChatbotOpen ? (
            <PropertiesPanel
              state={state}
              setState={setState}
              propertyFields={propertyFields}
              handlePropertyChange={handlePropertyChange}
              deleteElement={deleteElement}
              selected={selected}
              updateElementPosition={updateElementPosition}
              getCanvasBounds={getCanvasBounds}
              getElementBoundsPx={getElementBoundsPx}
            />
          ) : (
            <ChatbotPanel 
              toggleChatbot={toggleChatbot}
              state={state}
              setState={setState}
              addElement={addElement}
              updateElement={(elementId, opts) => {
                setState(prev => {
                  const newState = { ...prev };
                  const currentPage = newState.pages[prev.currentPage];
                  if (currentPage && currentPage.elements) {
                    const elementIndex = currentPage.elements.findIndex(el => el.id === elementId);
                    if (elementIndex !== -1) {
                      currentPage.elements[elementIndex] = {
                        ...currentPage.elements[elementIndex],
                        opts: {
                          ...currentPage.elements[elementIndex].opts,
                          ...opts
                        }
                      };
                    }
                  }
                  return newState;
                });
              }}
              deleteElement={deleteElement}
              showToast={showToast}
            />
          )}
        </div>
      </div>
      {/* Système de toasts */}
      <ToastSystem toasts={toasts} />
      {/* Dialog d'export */}
      {/* Dialog d'export avec onglets HTML/JSX/CSS */}
      <ExportDialog
        showExportDialog={showExportDialog}
        setShowExportDialog={setShowExportDialog}
        exportCode={showExportDialog ? canvasExport.generateExportHTML() : ""}
        copyExportCode={canvasExport.copyExportCode}
        downloadExportCode={canvasExport.downloadExportCode}
        generateJSXCode={canvasExport.generateJSXCode}
        generateStyledComponentsCode={canvasExport.generateStyledComponentsCode}
        downloadJSXCode={canvasExport.downloadJSXCode}
        downloadStyledComponentsCode={canvasExport.downloadStyledComponentsCode}
      />
      {/* Modal de sauvegarde */}
      <SaveDialog
        show={showSaveDialog}
        onClose={() => setShowSaveDialog(false)}
        onSave={async (commitMessage) => {
          // ✅ Sauvegarder en DB avec le message de commit
          const success = await saveToDatabase(projectId, commitMessage);
          if (success) {
            setShowSaveDialog(false);
          }
        }}
      />
      {/* Modal d'invitation */}
      <InviteDialog
        show={showInviteDialog}
        onClose={() => setShowInviteDialog(false)}
        collaborators={state.friends || []}
        onInvite={() => {
          showToast("invitation envoyée");
        }}
      />
      {/* Modal de renommage de projet */}
      <RenameProjectDialog
        show={showRenameDialog}
        onClose={() => setShowRenameDialog(false)}
        currentName={state.projectName}
        onSave={(newName) => {
          updateProjectName(newName);
        }}
      />
      {/* Composant de prévisualisation */}
      <Prev
        isPreviewOpen={isPreviewOpen}
        setIsPreviewOpen={setIsPreviewOpen}
        state={state}
        getElementInlineStyles={getElementInlineStyles}
      />
      {/* Éditeur de schéma de base de données */}
      <DatabaseSchemaEditor
        isOpen={isDatabaseEditorOpen}
        onClose={() => setIsDatabaseEditorOpen(false)}
        projectSchema={databaseSchema}
        onSave={handleSaveSchema}
        projectId={canvasSave.projectId}
      />
      {/* Importateur de templates */}
      <TemplateImporter
        projectId={projectId}
        isOpen={isTemplateImporterOpen}
        onClose={() => setIsTemplateImporterOpen(false)}
        onImportSuccess={(canvasData) => {
          console.log('✅ Template importé:', canvasData);
          // Recharger les données du canvas
          if (canvasData && canvasData.pages) {
            setState(prevState => ({
              ...prevState,
              pages: canvasData.pages
            }));
            showToast('✅ Template importé avec succès !', 'success');
          }
        }}
      />
    </div>
  );
};

export default Canevas;
