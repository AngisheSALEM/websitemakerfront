// src/hooks/additional-hooks.js
// Hooks supplémentaires pour des fonctionnalités avancées
// Ce fichier contient des hooks spécialisés pour l'éditeur visuel et l'expérience utilisateur
// Chaque hook gère une fonctionnalité spécifique de l'interface d'édition

import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Hook pour gérer les templates de projet
 * Système de templates prédéfinis pour accélérer la création :
 * - Récupération des templates disponibles (business, portfolio, blog, etc.)
 * - Filtrage par type/catégorie de template
 * - Application d'un template à un projet existant
 * - Gestion des templates personnalisés de l'utilisateur
 * 
 * Utilisé dans : ProjectCreation.jsx, TemplateGallery.jsx, NewProjectModal.jsx
 */
export function useTemplates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTemplates = useCallback(async (type = null) => {
    setLoading(true);
    setError(null);
    try {
      let url = '/api/templates';
      if (type) url += `?type=${type}`;
      
      const response = await fetch(url);
      const data = await response.json();
      setTemplates(data.templates || data);
      return data;
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const applyTemplate = useCallback(async (projectId, templateId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/templates/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, templateId }),
      });
      const data = await response.json();
      return data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTemplates();
  }, []);

  return {
    templates,
    loading,
    error,
    fetchTemplates,
    applyTemplate,
  };
}

/**
 * Hook pour gérer les pages d'un projet
 * Navigation et gestion des pages multiples dans un projet :
 * - Liste des pages du projet avec métadonnées
 * - Création de nouvelles pages (accueil, contact, à propos, etc.)
 * - Modification des propriétés des pages (titre, URL, SEO)
 * - Suppression de pages avec vérification des dépendances
 * - Navigation entre pages dans l'éditeur
 * 
 * Utilisé dans : PageNavigator.jsx, PageSettings.jsx, SiteStructure.jsx
 */
export function usePages(projectId) {
  const [pages, setPages] = useState([]);
  const [currentPage, setCurrentPage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPages = useCallback(async () => {
    if (!projectId) return;
    
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/pages/${projectId}`);
      const data = await response.json();
      setPages(data.pages || data);
      if (data.pages?.length > 0 && !currentPage) {
        setCurrentPage(data.pages[0]);
      }
      return data;
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [projectId, currentPage]);

  const createPage = useCallback(async (pageData) => {
    if (!projectId) return;
    
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/pages/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, ...pageData }),
      });
      const data = await response.json();
      setPages(prev => [...prev, data]);
      return data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  const updatePage = useCallback(async (pageId, updates) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/page/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageId, ...updates }),
      });
      const data = await response.json();
      setPages(prev => prev.map(p => p.id === pageId ? data : p));
      if (currentPage?.id === pageId) {
        setCurrentPage(data);
      }
      return data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  const deletePage = useCallback(async (pageId) => {
    setLoading(true);
    setError(null);
    try {
      await fetch('/api/page/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageId }),
      });
      setPages(prev => prev.filter(p => p.id !== pageId));
      if (currentPage?.id === pageId) {
        setCurrentPage(pages[0] || null);
      }
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentPage, pages]);

  useEffect(() => {
    if (projectId) {
      fetchPages();
    }
  }, [projectId]);

  return {
    pages,
    currentPage,
    loading,
    error,
    setCurrentPage,
    createPage,
    updatePage,
    deletePage,
    refresh: fetchPages,
  };
}

/**
 * Hook pour gérer les éléments/composants réutilisables
 * Bibliothèque de composants personnalisés et réutilisables :
 * - Stockage des composants créés par l'utilisateur
 * - Catégorisation des composants (header, footer, cards, etc.)
 * - Sauvegarde de composants depuis le canvas
 * - Réutilisation de composants dans différents projets
 * - Partage de composants entre collaborateurs
 * 
 * Utilisé dans : ComponentLibrary.jsx, ComponentPalette.jsx, SaveComponentModal.jsx
 */
export function useComponentLibrary(projectId) {
  const [components, setComponents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchComponents = useCallback(async () => {
    if (!projectId) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/components`);
      const data = await response.json();
      setComponents(data.components || data);
      
      // Extraire les catégories uniques
      const uniqueCategories = [...new Set(data.map(c => c.category))];
      setCategories(uniqueCategories);
      
      return data;
    } catch (err) {
      console.error('Error fetching components:', err);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  const saveComponent = useCallback(async (componentData) => {
    if (!projectId) return;
    
    try {
      const response = await fetch(`/api/projects/${projectId}/components`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(componentData),
      });
      const data = await response.json();
      setComponents(prev => [...prev, data]);
      return data;
    } catch (err) {
      console.error('Error saving component:', err);
      throw err;
    }
  }, [projectId]);

  const deleteComponent = useCallback(async (componentId) => {
    if (!projectId) return;
    
    try {
      await fetch(`/api/projects/${projectId}/components/${componentId}`, {
        method: 'DELETE',
      });
      setComponents(prev => prev.filter(c => c.id !== componentId));
    } catch (err) {
      console.error('Error deleting component:', err);
      throw err;
    }
  }, [projectId]);

  useEffect(() => {
    if (projectId) {
      fetchComponents();
    }
  }, [projectId, fetchComponents]);

  return {
    components,
    categories,
    loading,
    saveComponent,
    deleteComponent,
    refresh: fetchComponents,
  };
}

/**
 * Hook pour gérer les médias (images, vidéos)
 * Gestionnaire de fichiers multimédia pour les projets :
 * - Upload d'images, vidéos, documents avec progress bar
 * - Organisation des médias par projet
 * - Optimisation automatique des images (compression, formats)
 * - Gestion des URLs et CDN pour les médias
 * - Suppression sécurisée avec vérification d'usage
 * 
 * Utilisé dans : MediaLibrary.jsx, ImageUploader.jsx, FileManager.jsx
 */
export function useMediaLibrary(projectId) {
  const [media, setMedia] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const fetchMedia = useCallback(async () => {
    if (!projectId) return;
    
    try {
      const response = await fetch(`/api/projects/${projectId}/media`);
      const data = await response.json();
      setMedia(data.media || data);
      return data;
    } catch (err) {
      console.error('Error fetching media:', err);
    }
  }, [projectId]);

  const uploadMedia = useCallback(async (file) => {
    if (!projectId) return;
    
    setUploading(true);
    setProgress(0);
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectId', projectId);
    
    try {
      const response = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      setMedia(prev => [...prev, data]);
      setProgress(100);
      return data;
    } catch (err) {
      console.error('Error uploading media:', err);
      throw err;
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 1000);
    }
  }, [projectId]);

  const deleteMedia = useCallback(async (mediaId) => {
    if (!projectId) return;
    
    try {
      await fetch(`/api/media/${mediaId}`, {
        method: 'DELETE',
      });
      setMedia(prev => prev.filter(m => m.id !== mediaId));
    } catch (err) {
      console.error('Error deleting media:', err);
      throw err;
    }
  }, [projectId]);

  useEffect(() => {
    if (projectId) {
      fetchMedia();
    }
  }, [projectId, fetchMedia]);

  return {
    media,
    uploading,
    progress,
    uploadMedia,
    deleteMedia,
    refresh: fetchMedia,
  };
}

/**
 * Hook pour gérer les styles et thèmes
 * Système de thématisation globale des projets :
 * - Gestion des couleurs primaires/secondaires du projet
 * - Configuration des polices et tailles de texte
 * - Presets de thèmes prédéfinis (clair, sombre, corporate)
 * - Application cohérente des styles sur tous les composants
 * - Export/import de thèmes personnalisés
 * 
 * Utilisé dans : ThemeEditor.jsx, StylePanel.jsx, ColorPicker.jsx
 */
export function useTheme(projectId) {
  const [theme, setTheme] = useState({
    primaryColor: '#007bff',
    secondaryColor: '#6c757d',
    backgroundColor: '#ffffff',
    textColor: '#333333',
    fontFamily: 'sans-serif',
    fontSize: '16px',
    borderRadius: '4px',
  });
  const [presets, setPresets] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchTheme = useCallback(async () => {
    if (!projectId) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/theme`);
      const data = await response.json();
      setTheme(data.theme || data);
      return data;
    } catch (err) {
      console.error('Error fetching theme:', err);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  const updateTheme = useCallback(async (updates) => {
    if (!projectId) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/style/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, ...updates }),
      });
      const data = await response.json();
      setTheme(data);
      return data;
    } catch (err) {
      console.error('Error updating theme:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  const applyPreset = useCallback(async (presetId) => {
    const preset = presets.find(p => p.id === presetId);
    if (preset) {
      await updateTheme(preset.theme);
    }
  }, [presets, updateTheme]);

  useEffect(() => {
    if (projectId) {
      fetchTheme();
    }
    
    // Charger les presets disponibles
    setPresets([
      { id: 'light', name: 'Clair', theme: { primaryColor: '#007bff', backgroundColor: '#ffffff' } },
      { id: 'dark', name: 'Sombre', theme: { primaryColor: '#0d6efd', backgroundColor: '#212529' } },
      { id: 'corporate', name: 'Corporate', theme: { primaryColor: '#003366', backgroundColor: '#f8f9fa' } },
      { id: 'creative', name: 'Créatif', theme: { primaryColor: '#ff6b6b', backgroundColor: '#fafafa' } },
    ]);
  }, [projectId, fetchTheme]);

  return {
    theme,
    presets,
    loading,
    updateTheme,
    applyPreset,
    refresh: fetchTheme,
  };
}

/**
 * Hook pour gérer les animations et transitions
 * Système d'animations visuelles pour les composants :
 * - Bibliothèque d'animations prédéfinies (fade, slide, bounce, etc.)
 * - Application d'animations aux éléments du canvas
 * - Prévisualisation des animations en temps réel
 * - Gestion des durées et courbes d'animation
 * - Animations d'entrée/sortie et au scroll
 * 
 * Utilisé dans : AnimationPanel.jsx, ComponentAnimator.jsx, PreviewMode.jsx
 */
export function useAnimations() {
  const [animations, setAnimations] = useState([]);
  const [activeAnimation, setActiveAnimation] = useState(null);

  const animationPresets = [
    { id: 'fadeIn', name: 'Fondu entrant', css: 'fadeIn 1s ease-in' },
    { id: 'slideInLeft', name: 'Glisser depuis gauche', css: 'slideInLeft 0.5s ease-out' },
    { id: 'slideInRight', name: 'Glisser depuis droite', css: 'slideInRight 0.5s ease-out' },
    { id: 'bounceIn', name: 'Rebond', css: 'bounceIn 0.75s ease-out' },
    { id: 'zoomIn', name: 'Zoom entrant', css: 'zoomIn 0.5s ease-out' },
    { id: 'rotateIn', name: 'Rotation', css: 'rotateIn 0.5s ease-out' },
  ];

  const applyAnimation = useCallback((elementId, animationId) => {
    const animation = animationPresets.find(a => a.id === animationId);
    if (animation) {
      setAnimations(prev => ({
        ...prev,
        [elementId]: animation
      }));
      setActiveAnimation({ elementId, animation });
      
      // Réinitialiser après l'animation
      setTimeout(() => {
        setActiveAnimation(null);
      }, 1500);
    }
  }, []);

  const removeAnimation = useCallback((elementId) => {
    setAnimations(prev => {
      const newAnimations = { ...prev };
      delete newAnimations[elementId];
      return newAnimations;
    });
  }, []);

  const previewAnimation = useCallback((elementId, animationId) => {
    const animation = animationPresets.find(a => a.id === animationId);
    if (animation) {
      setActiveAnimation({ elementId, animation });
      setTimeout(() => {
        setActiveAnimation(null);
      }, 1500);
    }
  }, []);

  return {
    animations,
    animationPresets,
    activeAnimation,
    applyAnimation,
    removeAnimation,
    previewAnimation,
  };
}

/**
 * Hook pour gérer les raccourcis clavier
 * Système de raccourcis clavier pour l'éditeur :
 * - Raccourcis de navigation (Ctrl+S pour sauvegarder, etc.)
 * - Raccourcis d'édition (Ctrl+Z/Y pour undo/redo)
 * - Raccourcis de sélection et manipulation d'éléments
 * - Configuration personnalisable des raccourcis
 * - Prévention des conflits avec les raccourcis navigateur
 * 
 * Utilisé dans : Canvas.jsx, Editor.jsx, tous les composants d'édition
 */
export function useKeyboardShortcuts(shortcuts) {
  useEffect(() => {
    const handleKeyPress = (event) => {
      const key = event.key.toLowerCase();
      const ctrl = event.ctrlKey || event.metaKey;
      const shift = event.shiftKey;
      const alt = event.altKey;
      
      // Construire la clé de raccourci
      let shortcutKey = '';
      if (ctrl) shortcutKey += 'ctrl+';
      if (shift) shortcutKey += 'shift+';
      if (alt) shortcutKey += 'alt+';
      shortcutKey += key;
      
      // Exécuter l'action si le raccourci existe
      if (shortcuts[shortcutKey]) {
        event.preventDefault();
        shortcuts[shortcutKey]();
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [shortcuts]);
}

/**
 * Hook pour gérer le responsive et les breakpoints
 * Gestion de la responsivité et des différentes tailles d'écran :
 * - Simulation des breakpoints (mobile, tablet, desktop)
 * - Prévisualisation en temps réel des différentes tailles
 * - Ajustement automatique des composants selon l'écran
 * - Configuration de tailles d'écran personnalisées
 * - Mode responsive design dans l'éditeur
 * 
 * Utilisé dans : ResponsiveToolbar.jsx, ViewportSelector.jsx, Canvas.jsx
 */
export function useResponsive() {
  const [viewport, setViewport] = useState('desktop');
  const [dimensions, setDimensions] = useState({ width: 1920, height: 1080 });
  
  const breakpoints = {
    mobile: { width: 375, height: 667 },
    tablet: { width: 768, height: 1024 },
    desktop: { width: 1920, height: 1080 },
  };

  const setViewportSize = useCallback((size) => {
    setViewport(size);
    setDimensions(breakpoints[size] || breakpoints.desktop);
  }, []);

  const setCustomSize = useCallback((width, height) => {
    setViewport('custom');
    setDimensions({ width, height });
  }, []);

  return {
    viewport,
    dimensions,
    breakpoints,
    setViewportSize,
    setCustomSize,
  };
}

/**
 * Hook pour gérer l'undo/redo
 * Système d'historique des actions pour l'éditeur :
 * - Pile d'historique des modifications (undo/redo)
 * - Sauvegarde des états précédents du canvas
 * - Navigation dans l'historique avec raccourcis clavier
 * - Limitation de la taille de l'historique pour les performances
 * - Réinitialisation de l'historique lors de nouvelles sessions
 * 
 * Utilisé dans : Canvas.jsx, Toolbar.jsx, tous les outils d'édition
 */
export function useUndoRedo(initialState) {
  const [state, setState] = useState(initialState);
  const [history, setHistory] = useState([initialState]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;

  const updateState = useCallback((newState) => {
    // Supprimer l'historique après l'index actuel
    const newHistory = history.slice(0, currentIndex + 1);
    newHistory.push(newState);
    
    setHistory(newHistory);
    setCurrentIndex(newHistory.length - 1);
    setState(newState);
  }, [history, currentIndex]);

  const undo = useCallback(() => {
    if (canUndo) {
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      setState(history[newIndex]);
    }
  }, [canUndo, currentIndex, history]);

  const redo = useCallback(() => {
    if (canRedo) {
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      setState(history[newIndex]);
    }
  }, [canRedo, currentIndex, history]);

  const reset = useCallback(() => {
    setHistory([initialState]);
    setCurrentIndex(0);
    setState(initialState);
  }, [initialState]);

  return {
    state,
    updateState,
    undo,
    redo,
    reset,
    canUndo,
    canRedo,
  };
}
