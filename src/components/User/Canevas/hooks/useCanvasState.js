import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../../../hooks';
import { uid, defaultStyles } from '../elementUtils';

/**
 * Hook personnalisé pour gérer l'état global du canvas
 * Gère l'état du canevas, les pages, les éléments et la sauvegarde
 */
export const useCanvasState = () => {
  const { projectId } = useParams(); // Récupérer l'ID du projet depuis l'URL
  const { user: authUser } = useAuth(); // ✅ Récupérer l'utilisateur authentifié
  
  // ✅ Nom d'utilisateur depuis la session (avec fallback)
  const userName = authUser?.name || authUser?.email?.split('@')[0] || "Utilisateur";
  
  // État principal de l'application
  const [state, setState] = useState({
    user: userName, // ✅ Utilise le nom de l'utilisateur connecté
    projectName: "Projet sans titre",
    status: "draft", // DRAFT, COMPLETED, PUBLISHED
    collaborators: ["Vous"],
    friends: [],
    currentPage: 0,
    pages: Array.from({ length: 5 }, (_, i) => ({ 
      sections: 1, 
      elements: [],
      name: `Page ${i + 1}`,
      title: `Page ${i + 1}`,
      description: '',
      keywords: ''
    })),
    lockAspect: false,
    snap: true,
    showGrid: true,
    isChatbotOpen: false,
  });

  // États UI secondaires
  const [selected, setSelected] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [showLoader, setShowLoader] = useState(true);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [exportCode, setExportCode] = useState("");
  const [specialComponentsOpen, setSpecialComponentsOpen] = useState(false);
  const [categoryStates, setCategoryStates] = useState({});
  const [formInputs, setFormInputs] = useState(2);
  const [propertyFields, setPropertyFields] = useState([]);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  
  // Historique pour Ctrl+Z (max 50 états)
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [activePanel, setActivePanel] = useState("components");
  const [canvasHeightMultiplier, setCanvasHeightMultiplier] = useState(1);

  // Fonction pour afficher les toasts
  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Supprimer automatiquement après 3 secondes
    setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id));
    }, 3000);
  }, []);

  // Effet pour masquer le loader au chargement
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLoader(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  // ✅ Mettre à jour le nom d'utilisateur quand authUser change
  useEffect(() => {
    if (authUser) {
      const newUserName = authUser.name || authUser.email?.split('@')[0] || "Utilisateur";
      setState((prev) => ({ ...prev, user: newUserName }));
      console.log(`👤 Utilisateur mis à jour: ${newUserName}`);
    }
  }, [authUser]);

  // ✅ Synchroniser canvasHeightMultiplier avec les sections de la page courante
  useEffect(() => {
    if (state.pages && state.pages[state.currentPage]) {
      const currentPageSections = state.pages[state.currentPage].sections || 1;
      if (currentPageSections !== canvasHeightMultiplier) {
        setCanvasHeightMultiplier(currentPageSections);
        console.log(`📏 Hauteur canvas synchronisée: ${currentPageSections} section(s)`);
      }
    }
  }, [state.pages, state.currentPage, canvasHeightMultiplier]);

  // Chargement de l'état depuis la DB puis localStorage (spécifique au projet)
  useEffect(() => {
    if (!projectId) return; // Attendre que projectId soit disponible
    
    const loadProjectData = async () => {
      try {
        // ✅ 1. Charger depuis la base de données
        const response = await fetch(
          `${process.env.REACT_APP_API_URL || 'http://localhost:3000'}/api/projects/${projectId}/canvas`,
          {
            method: 'GET',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' }
          }
        );

        if (response.ok) {
          const result = await response.json();
          
          if (result.canvasData) {
            console.log('✅ Données chargées depuis la DB:', result.canvasData);
            
            // Valider et réparer les données de la DB
            const dbData = result.canvasData;
            
            if (!dbData.pages || !Array.isArray(dbData.pages) || dbData.pages.length === 0) {
              dbData.pages = Array.from({ length: 5 }, (_, i) => ({ 
                sections: 1, 
                elements: [],
                name: `Page ${i + 1}`,
                title: `Page ${i + 1}`,
                description: '',
                keywords: ''
              }));
            }
            
            dbData.pages = dbData.pages.map((page, index) => {
              if (!page || typeof page !== 'object') {
                return { 
                  sections: 1, 
                  elements: [],
                  name: `Page ${index + 1}`,
                  title: `Page ${index + 1}`,
                  description: '',
                  keywords: ''
                };
              }
              if (!Array.isArray(page.elements)) {
                page.elements = [];
              }
              // Ajouter les métadonnées de page si elles n'existent pas
              return {
                sections: page.sections || 1,
                elements: page.elements,
                name: page.name || `Page ${index + 1}`,
                title: page.title || page.name || `Page ${index + 1}`,
                description: page.description || '',
                keywords: page.keywords || ''
              };
            });
            
            const currentUserName = authUser?.name || authUser?.email?.split('@')[0] || "Utilisateur";
            
            // ✅ Récupérer le statut du projet depuis la BD
            const projectStatus = result.project?.status?.toLowerCase() || 'draft';
            
            setState((prev) => ({
              ...prev,
              ...dbData,
              user: currentUserName,
              status: projectStatus, // ✅ Statut depuis la BD
              currentPage: Math.min(dbData.currentPage || 0, dbData.pages.length - 1)
            }));
            
            // Sauvegarder dans localStorage pour accès rapide
            const storageKey = `wm_editor_state_${projectId}`;
            localStorage.setItem(storageKey, JSON.stringify(dbData));
            
            console.log(`✅ Projet chargé depuis DB: ${projectId}`, {
              pages: dbData.pages.length,
              elements: dbData.pages.reduce((sum, p) => sum + (p.elements?.length || 0), 0)
            });
            return;
          }
        }
      } catch (error) {
        console.warn('⚠️ Erreur chargement DB, fallback localStorage:', error);
      }
      
      // ✅ 2. Fallback: Charger depuis localStorage
      const storageKey = `wm_editor_state_${projectId}`;
      const savedState = localStorage.getItem(storageKey);
      
      if (savedState) {
        try {
          const parsed = JSON.parse(savedState);
          
          // Validation et réparation
          if (!parsed.pages || !Array.isArray(parsed.pages) || parsed.pages.length === 0) {
            parsed.pages = Array.from({ length: 5 }, (_, i) => ({ 
              sections: 1, 
              elements: [],
              name: `Page ${i + 1}`,
              title: `Page ${i + 1}`,
              description: '',
              keywords: ''
            }));
          }
          
          parsed.pages = parsed.pages.map((page, index) => {
            if (!page || typeof page !== 'object') {
              return { 
                sections: 1, 
                elements: [],
                name: `Page ${index + 1}`,
                title: `Page ${index + 1}`,
                description: '',
                keywords: ''
              };
            }
            if (!Array.isArray(page.elements)) {
              page.elements = [];
            }
            // Ajouter les métadonnées de page si elles n'existent pas
            return {
              sections: page.sections || 1,
              elements: page.elements,
              name: page.name || `Page ${index + 1}`,
              title: page.title || page.name || `Page ${index + 1}`,
              description: page.description || '',
              keywords: page.keywords || ''
            };
          });
          
          const currentUserName = authUser?.name || authUser?.email?.split('@')[0] || "Utilisateur";
          
          setState((prev) => ({ 
            ...prev, 
            ...parsed, 
            user: currentUserName,
            currentPage: Math.min(parsed.currentPage || 0, parsed.pages.length - 1)
          }));
          
          console.log(`✅ État chargé depuis localStorage: ${projectId}`);
        } catch (error) {
          console.error("❌ Erreur localStorage:", error);
          // Réinitialiser avec état valide
          setState((prev) => ({
            ...prev,
            pages: Array.from({ length: 5 }, () => ({ sections: 1, elements: [] })),
            currentPage: 0
          }));
        }
      } else {
        console.log(`📝 Nouveau projet: ${projectId}`);
        // Initialiser avec état par défaut
        setState((prev) => ({
          ...prev,
          pages: Array.from({ length: 5 }, () => ({ sections: 1, elements: [] })),
          currentPage: 0
        }));
      }
    };
    
    loadProjectData();
  }, [projectId, authUser]);

  // Initialiser l'historique avec l'état initial
  useEffect(() => {
    if (history.length === 0 && state.pages.length > 0) {
      console.log('🎬 Initialisation de l\'historique avec l\'état de départ');
      setHistory([JSON.parse(JSON.stringify(state))]);
      setHistoryIndex(0);
    }
  }, [state, history.length]);

  // Sauvegarde automatique dans localStorage (spécifique au projet)
  const saveToLocalStorage = useCallback((newState) => {
    if (!projectId) {
      console.warn('⚠️ Impossible de sauvegarder: projectId manquant');
      return;
    }
    
    const storageKey = `wm_editor_state_${projectId}`;
    localStorage.setItem(storageKey, JSON.stringify(newState));
    console.log(`💾 État sauvegardé pour le projet: ${projectId}`);
  }, [projectId]);

  // Gestion dynamique de la hauteur du canevas
  const increaseCanvasHeight = useCallback(() => {
    const newMultiplier = Math.min(7, canvasHeightMultiplier + 1);
    setCanvasHeightMultiplier(newMultiplier);
    
    // ✅ Mettre à jour aussi state.pages[currentPage].sections
    setState((prev) => {
      const newState = { ...prev };
      if (newState.pages && newState.pages[prev.currentPage]) {
        newState.pages[prev.currentPage] = {
          ...newState.pages[prev.currentPage],
          sections: newMultiplier
        };
      }
      return newState;
    });
    
    showToast(`Section ajoutée (${newMultiplier} sections)`, 'success');
  }, [canvasHeightMultiplier, showToast]);

  const decreaseCanvasHeight = useCallback(() => {
    const newMultiplier = Math.max(1, canvasHeightMultiplier - 1);
    setCanvasHeightMultiplier(newMultiplier);
    
    // ✅ Mettre à jour aussi state.pages[currentPage].sections
    setState((prev) => {
      const newState = { ...prev };
      if (newState.pages && newState.pages[prev.currentPage]) {
        newState.pages[prev.currentPage] = {
          ...newState.pages[prev.currentPage],
          sections: newMultiplier
        };
      }
      return newState;
    });
    
    showToast(`Section retirée (${newMultiplier} section${newMultiplier > 1 ? 's' : ''})`, 'info');
  }, [canvasHeightMultiplier, showToast]);

  // Changement de page
  const switchPage = useCallback((pageIndex) => {
    setState((prev) => ({ ...prev, currentPage: pageIndex }));
    setSelected(null);
    showToast(`Page ${pageIndex + 1}`);
  }, [showToast]);

  // Basculement de la grille
  const toggleGrid = useCallback(() => {
    setState((prev) => ({ ...prev, showGrid: !prev.showGrid }));
  }, []);

  // Basculement du chatbot
  const toggleChatbot = useCallback(() => {
    setState((prev) => ({ ...prev, isChatbotOpen: !prev.isChatbotOpen }));
    showToast(
      state.isChatbotOpen ? "Panneau propriétés activé" : "Assistant IA activé"
    );
  }, [state.isChatbotOpen, showToast]);

  // Sauvegarder l'état actuel dans l'historique
  const saveToHistory = useCallback((currentState) => {
    // Supprimer les états après l'index actuel (si on a fait des undo)
    const newHistory = history.slice(0, historyIndex + 1);
    // Ajouter le nouvel état
    newHistory.push(JSON.parse(JSON.stringify(currentState)));
    
    console.log('💾 SaveToHistory - Index avant:', historyIndex, 'Historique avant:', history.length, 'Historique après:', newHistory.length);
    
    // Limiter à 50 états
    if (newHistory.length > 50) {
      newHistory.shift();
      setHistory(newHistory);
      console.log('⚠️ Limite atteinte - Index reste:', historyIndex);
      // L'index reste le même car on a supprimé le premier
    } else {
      setHistory(newHistory);
      const newIndex = newHistory.length - 1;
      setHistoryIndex(newIndex);
      console.log('✅ Historique mis à jour - Nouvel index:', newIndex);
    }
  }, [historyIndex, history]);

  // Création d'un nouvel élément
  const addElement = useCallback(
    (type, extra = {}) => {
      // ✅ Vérification de sécurité
      if (!state?.pages || !Array.isArray(state.pages)) {
        console.error('⚠️ addElement: State.pages invalide', state);
        showToast('Erreur: État du canvas invalide', 'error');
        return;
      }

      const currentPage = state.pages[state.currentPage];
      
      if (!currentPage) {
        console.error(`⚠️ addElement: Page ${state.currentPage} introuvable`);
        showToast('Erreur: Page introuvable', 'error');
        return;
      }

      // Initialiser elements si undefined
      if (!currentPage.elements) {
        currentPage.elements = [];
      }

      // Sauvegarder l'état actuel avant modification
      saveToHistory(state);

      const id = "el_" + uid();
      
      // ✅ Calculer la position Y en fonction de la section active
      const totalSections = currentPage.sections || 1;
      let yPosition = defaultStyles[type]?.y || 50;
      let targetSection = 0;
      
      console.log(`🔍 addElement DEBUG | totalSections: ${totalSections} | window.__ACTIVE_SECTION__: ${window.__ACTIVE_SECTION__}`);
      
      // Si plusieurs sections, ajuster la position Y selon la section active
      if (totalSections > 1) {
        // Récupérer la section active depuis le state global (détectée automatiquement)
        const activeSectionFromState = window.__ACTIVE_SECTION__;
        
        // Si pas de section active définie, utiliser la section 0
        if (activeSectionFromState === undefined || activeSectionFromState === null) {
          console.warn('⚠️ Aucune section active détectée, utilisation de la section 1');
          targetSection = 0;
        } else {
          targetSection = Math.max(0, Math.min(activeSectionFromState, totalSections - 1));
        }
        
        // ✅ Calculer la hauteur d'une section en pixels
        // Chaque section = 100vh, et le canvas a une hauteur de (70vw / 1.78) par section
        // On utilise window.innerHeight comme approximation de 100vh
        const sectionHeightPx = window.innerHeight;
        const totalCanvasHeightPx = sectionHeightPx * totalSections;
        
        // Position au début de la section cible (en pixels)
        const sectionStartPx = targetSection * sectionHeightPx;
        
        // Ajouter un offset aléatoire au début de la section (5% à 15% de la hauteur de la section)
        const offsetPx = sectionHeightPx * (0.05 + Math.random() * 0.10);
        
        // Position finale en pixels
        yPosition = sectionStartPx + offsetPx;
        
        console.log(`📍 Élément "${type}" ajouté | Section: ${targetSection + 1}/${totalSections} | Y: ${Math.round(yPosition)}px | SectionStart: ${sectionStartPx}px | Offset: ${Math.round(offsetPx)}px`);
      } else {
        console.log(`📍 Élément "${type}" ajouté | 1 seule section | Y: ${Math.round(yPosition)}px`);
      }
      
      const opts = { 
        ...defaultStyles[type], 
        ...extra,
        y: yPosition // ✅ Position Y ajustée selon la section
      };

      const newElement = {
        id,
        type,
        opts,
        locked: [
          "nav",
          "fancybtn",
          "footer",
          "contact",
          "icons",
          "card",
          "form",
        ].includes(type),
      };

      const newState = { ...state };
      newState.pages[state.currentPage].elements.push(newElement);
      setState(newState);
      saveToLocalStorage(newState);
      showToast(`${type} ajouté à la section ${totalSections > 1 ? targetSection + 1 : 1}`);
    },
    [state, showToast, saveToLocalStorage, saveToHistory]
  );

  // Suppression d'un élément
  const deleteElement = useCallback(() => {
    if (!selected) return;

    // ✅ Vérification de sécurité
    if (!state?.pages || !Array.isArray(state.pages)) {
      console.error('⚠️ deleteElement: State.pages invalide');
      showToast('Erreur: État du canvas invalide', 'error');
      return;
    }

    // Sauvegarder l'état actuel avant modification
    saveToHistory(state);

    const newState = { ...state };
    newState.pages[state.currentPage].elements = state.pages[
      state.currentPage
    ].elements.filter((el) => el.id !== selected);
    setState(newState);
    setSelected(null);
    setPropertyFields([]);
    saveToLocalStorage(newState);
    showToast("Élément supprimé");
  }, [selected, state, showToast, saveToLocalStorage, setPropertyFields, saveToHistory]);

  // Dupliquer l'élément sélectionné
  const duplicateSelectedElement = useCallback(() => {
    if (!selected) return;
    
    // ✅ Vérification de sécurité
    if (!state?.pages || !Array.isArray(state.pages)) {
      console.warn('⚠️ State invalide pour duplication');
      return;
    }

    const currentPage = state.pages[state.currentPage];
    
    if (!currentPage || !currentPage.elements) {
      console.warn('⚠️ Page invalide pour duplication');
      return;
    }

    const original = currentPage.elements.find((el) => el.id === selected);
    if (!original) return;

    // Sauvegarder l'état actuel avant modification
    saveToHistory(state);

    const cloned = JSON.parse(JSON.stringify(original));
    cloned.id = "el_" + uid();
    // Décalage visuel
    cloned.opts.x = (cloned.opts.x || 0) + 20;
    cloned.opts.y = (cloned.opts.y || 0) + 20;

    const newState = { ...state };
    newState.pages[state.currentPage].elements = [
      ...currentPage.elements,
      cloned,
    ];
    setState(newState);
    setSelected(cloned.id);
    saveToLocalStorage(newState);
    showToast("Élément copié");
  }, [selected, state, showToast, saveToLocalStorage, saveToHistory]);

  // Mise à jour du nom du projet
  const updateProjectName = useCallback((newName) => {
    setState((prev) => {
      const newState = { ...prev, projectName: newName };
      saveToLocalStorage(newState);
      return newState;
    });
    showToast("Nom projet modifié");
  }, [saveToLocalStorage, showToast]);

  // Fonction Undo (Ctrl+Z)
  const undo = useCallback(() => {
    console.log('🔙 Undo - Index actuel:', historyIndex, 'Historique length:', history.length);
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const previousState = JSON.parse(JSON.stringify(history[newIndex]));
      setState(previousState);
      saveToLocalStorage(previousState);
      showToast("Annulation effectuée");
      console.log('✅ Undo - Nouvel index:', newIndex);
    } else {
      showToast("Aucune action à annuler", "warning");
    }
  }, [historyIndex, history, saveToLocalStorage, showToast]);

  // Fonction Redo (Ctrl+Y)
  const redo = useCallback(() => {
    console.log('🔜 Redo - Index actuel:', historyIndex, 'Historique length:', history.length);
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      console.log('✅ Redo possible - Nouvel index:', newIndex);
      console.log('📦 État à restaurer:', history[newIndex]);
      setHistoryIndex(newIndex);
      const nextState = JSON.parse(JSON.stringify(history[newIndex]));
      console.log('🔄 Appel setState avec:', nextState);
      setState(nextState);
      saveToLocalStorage(nextState);
      showToast("Rétablissement effectué");
    } else {
      console.log('❌ Redo impossible - Index:', historyIndex, 'Max:', history.length - 1);
      showToast("Aucune action à rétablir", "warning");
    }
  }, [historyIndex, history, saveToLocalStorage, showToast]);

  // Event listener pour Ctrl+Z et Ctrl+Y
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignorer si on est dans un input/textarea
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  // Mise à jour du nombre de pages (max 20)
  const updatePageCount = useCallback((newCount) => {
    const count = Math.max(1, Math.min(20, parseInt(newCount) || 5));
    
    setState((prev) => {
      // Sauvegarder l'état actuel avant modification
      saveToHistory(prev);
      
      const currentLength = prev.pages.length;
      let newPages = [...prev.pages];
      
      if (count > currentLength) {
        // Ajouter des pages
        for (let i = currentLength; i < count; i++) {
          newPages.push({
            sections: 1,
            elements: [],
            name: `Page ${i + 1}`,
            title: `Page ${i + 1}`,
            description: '',
            keywords: ''
          });
        }
        showToast(`${count - currentLength} page(s) ajoutée(s)`);
      } else if (count < currentLength) {
        // Supprimer des pages (garder les premières)
        newPages = newPages.slice(0, count);
        showToast(`${currentLength - count} page(s) supprimée(s)`);
      }
      
      const newState = {
        ...prev,
        pages: newPages,
        currentPage: Math.min(prev.currentPage, count - 1)
      };
      
      saveToLocalStorage(newState);
      return newState;
    });
  }, [saveToLocalStorage, showToast, saveToHistory]);

  return {
    // État principal
    state,
    setState,
    
    // États UI
    selected,
    setSelected,
    toasts,
    showToast,
    showLoader,
    setToasts,
    setShowLoader,
    showExportDialog,
    setShowExportDialog,
    setExportCode,
    specialComponentsOpen,
    setSpecialComponentsOpen,
    categoryStates,
    setCategoryStates,
    formInputs,
    setFormInputs,
    propertyFields,
    setPropertyFields,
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
    setCanvasHeightMultiplier,

    // Actions
    increaseCanvasHeight,
    decreaseCanvasHeight,
    switchPage,
    toggleGrid,
    toggleChatbot,
    addElement,
    deleteElement,
    duplicateSelectedElement,
    updateProjectName,
    updatePageCount,
    saveToLocalStorage,
    
    // Historique (Undo/Redo)
    undo,
    redo,
    history,
    historyIndex,
  };
};
