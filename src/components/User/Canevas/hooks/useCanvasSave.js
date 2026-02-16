import { useCallback, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { calculateSectionIndex } from '../sectionUtils';

/**
 * Hook personnalisé pour la sauvegarde du canevas
 * Gère l'extraction et l'envoi des données vers la base de données
 */
export const useCanvasSave = (state, showToast, setState) => {
  const { projectId } = useParams(); // Récupère l'ID du projet depuis l'URL
  
  /**
   * Extrait l'objet JSON complet du canevas pour la sauvegarde
   * @returns {Object} Structure complète du canevas
   */
  const extractCanvasData = useCallback(() => {
    return {
      // Métadonnées du projet
      projectName: state.projectName,
      status: state.status,
      collaborators: state.collaborators,
      friends: state.friends,
      
      // Configuration du canevas
      currentPage: state.currentPage,
      lockAspect: state.lockAspect,
      snap: state.snap,
      showGrid: state.showGrid,
      isChatbotOpen: state.isChatbotOpen,
      
      // Structure des pages avec éléments
      pages: state.pages,
      
      // Métadonnées de sauvegarde
      lastSaved: new Date().toISOString(),
      version: "1.0"
    };
  }, [state]);

  /**
   * Formate les données pour l'API backend
   * @param {string} projectId - ID du projet
   * @returns {Object} Données formatées pour l'API
   */
  const formatForAPI = useCallback((projectId) => {
    const canvasData = extractCanvasData();
    
    return {
      // Données principales du projet
      projectData: {
        id: projectId,
        name: canvasData.projectName,
        status: canvasData.status.toUpperCase(), // DRAFT, PUBLISHED, ARCHIVED
        canvasData: canvasData // Structure complète en JSON
      },
      
      // Pages du canevas
      pages: canvasData.pages.map((page, index) => ({
        pageIndex: index,
        sections: page.sections,
        elements: page.elements || []
      })),
      
      // Éléments du canevas (aplatis pour la base de données)
      elements: canvasData.pages.flatMap((page, pageIndex) => 
        (page.elements || []).map(element => {
          // Calculer la section à laquelle appartient l'élément
          const yPosition = element.opts?.y || 0;
          const totalSections = page.sections || 1;
          const sectionIndex = calculateSectionIndex(yPosition, totalSections);
          
          return {
            elementId: element.id,
            type: element.type.toUpperCase(),
            locked: element.locked || false,
            pageIndex: pageIndex,
            sectionIndex: sectionIndex, // ✅ Index de la section (0-based)
            x: element.opts?.x || 0,
            y: element.opts?.y || 0,
            width: element.opts?.width || null,
            height: element.opts?.height || null,
            opacity: element.opts?.opacity || 1,
            options: element.opts // Toutes les propriétés en JSON
          };
        })
      )
    };
  }, [extractCanvasData]);

  /**
   * Sauvegarde le projet dans la base de données avec message de commit
   * @param {string} projectId - ID du projet
   * @param {string} commitMessage - Message de commit (optionnel)
   * @returns {Promise<boolean>} Succès de la sauvegarde
   */
  const saveToDatabase = useCallback(async (projectId, commitMessage = '') => {
    try {
      const apiData = formatForAPI(projectId);
      
      console.log('📤 Données à envoyer:', {
        projectId,
        commitMessage,
        pagesCount: apiData.pages?.length,
        elementsCount: apiData.elements?.length,
        projectData: {
          name: apiData.projectData?.name,
          status: apiData.projectData?.status,
          hasCanvasData: !!apiData.projectData?.canvasData
        }
      });
      
      // ✅ Ajouter le message de commit aux données
      const dataWithCommit = {
        ...apiData,
        commitMessage: commitMessage || `Sauvegarde du ${new Date().toLocaleString('fr-FR')}`
      };
      
      console.log('📦 Payload complet:', JSON.stringify(dataWithCommit, null, 2));
      
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3000'}/api/projects/${projectId}/canvas`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(dataWithCommit)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Erreur serveur:', errorData);
        throw new Error(`Erreur HTTP: ${response.status} - ${errorData.details || errorData.error || 'Erreur inconnue'}`);
      }

      const result = await response.json();
      showToast(`✅ Projet sauvegardé: "${commitMessage}"`, 'success');
      console.log('📦 Commit sauvegardé:', commitMessage);
      return true;
      
    } catch (error) {
      console.error('❌ Erreur lors de la sauvegarde:', error);
      showToast('❌ Erreur lors de la sauvegarde: ' + error.message, 'error');
      return false;
    }
  }, [formatForAPI, showToast]);

  /**
   * Sauvegarde automatique (localStorage UNIQUEMENT - pas de DB)
   * La sauvegarde en DB se fait uniquement via le bouton avec commit message
   * @param {string} customProjectId - ID du projet (optionnel, utilise l'URL par défaut)
   */
  const autoSave = useCallback((customProjectId = null) => {
    const targetProjectId = customProjectId || projectId;
    
    if (!targetProjectId) {
      console.warn('⚠️ Impossible de sauvegarder: projectId manquant');
      return;
    }
    
    // ✅ Sauvegarde locale UNIQUEMENT (rapide, automatique)
    const canvasData = extractCanvasData();
    const storageKey = `wm_editor_state_${targetProjectId}`;
    localStorage.setItem(storageKey, JSON.stringify(canvasData));
    console.log(`💾 Auto-save localStorage: ${targetProjectId}`);
  }, [extractCanvasData, projectId]);

  /**
   * Charge les données depuis la base de données avec CACHE-FIRST
   * @param {string} projectId - ID du projet
   * @returns {Promise<Object|null>} Données du projet ou null
   */
  const loadFromDatabase = useCallback(async (projectId) => {
    const cacheKey = `canvas_${projectId}`;
    const timestampKey = `${cacheKey}_timestamp`;
    
    // ⚡ 1. AFFICHER LE CACHE IMMÉDIATEMENT
    const cached = localStorage.getItem(cacheKey);
    const timestamp = localStorage.getItem(timestampKey);
    
    let cachedData = null;
    if (cached) {
      try {
        cachedData = JSON.parse(cached);
        console.log('⚡ Canvas: Affichage cache instantané');
        
        // Vérifier si le cache est expiré (10 minutes pour le canvas)
        const cacheAge = Date.now() - parseInt(timestamp || '0');
        const isExpired = cacheAge > 10 * 60 * 1000;
        
        if (isExpired) {
          console.log('🕐 Canvas: Cache expiré');
          localStorage.removeItem(cacheKey);
          localStorage.removeItem(timestampKey);
        } else {
          // Retourner le cache immédiatement pour affichage rapide
          setState(prev => ({
            ...prev,
            ...cachedData,
            _fromCache: true
          }));
        }
      } catch (e) {
        console.error('❌ Canvas: Cache invalide:', e);
        localStorage.removeItem(cacheKey);
      }
    }
    
    // 🌐 2. FETCH EN ARRIÈRE-PLAN
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3000'}/api/projects/${projectId}/canvas`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const result = await response.json();
      const canvasData = result.canvasData || null;
      
      if (canvasData) {
        // 💾 3. SAUVEGARDER DANS LE CACHE
        localStorage.setItem(cacheKey, JSON.stringify(canvasData));
        localStorage.setItem(timestampKey, Date.now().toString());
        console.log('💾 Canvas: Cache mis à jour');
      }
      
      return canvasData;
      
    } catch (error) {
      console.error('❌ Canvas: Erreur lors du chargement:', error);
      
      // Si erreur et on a un cache, le retourner
      if (cachedData) {
        console.log('💾 Canvas: Utilisation du cache (mode offline)');
        showToast('⚠️ Mode offline: Données du cache', 'warning');
        return cachedData;
      }
      
      showToast('❌ Erreur lors du chargement: ' + error.message, 'error');
      return null;
    }
  }, [showToast, setState]);

  /**
   * Exporte les données du canevas pour téléchargement
   * @param {string} filename - Nom du fichier
   */
  const exportCanvasData = useCallback((filename = 'canvas-export.json') => {
    const canvasData = extractCanvasData();
    const dataStr = JSON.stringify(canvasData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('Données exportées avec succès', 'success');
  }, [extractCanvasData, showToast]);

  /**
   * Importe des données dans le canevas
   * @param {File} file - Fichier JSON à importer
   * @param {Function} setState - Fonction pour mettre à jour l'état
   */
  const importCanvasData = useCallback((file, setState) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        
        // Validation basique
        if (!importedData.pages || !Array.isArray(importedData.pages)) {
          throw new Error('Format de fichier invalide');
        }
        
        setState(prevState => ({
          ...prevState,
          ...importedData
        }));
        
        showToast('Données importées avec succès', 'success');
        
      } catch (error) {
        console.error('Erreur lors de l\'importation:', error);
        showToast('Erreur lors de l\'importation: ' + error.message, 'error');
      }
    };
    
    reader.readAsText(file);
  }, [showToast]);

  // Effet pour charger automatiquement les données du projet
  useEffect(() => {
    if (projectId && setState) {
      loadFromDatabase(projectId).then(canvasData => {
        if (canvasData) {
          setState(prevState => ({
            ...prevState,
            ...canvasData
          }));
        }
      });
    }
  }, [projectId, setState, loadFromDatabase]);

  /**
   * Sauvegarde le canvas avec HTML et JSX générés
   * @param {number} pageIndex - Index de la page
   * @param {Array} elements - Tableau des éléments
   * @param {string} generatedHTML - HTML généré
   * @param {string} generatedJSX - JSX généré
   * @returns {Promise<boolean>} Succès de la sauvegarde
   */
  const saveCanvasExport = useCallback(async (pageIndex, elements, generatedHTML, generatedJSX) => {
    try {
      if (!projectId) {
        showToast('ID du projet manquant', 'error');
        return false;
      }

      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3000'}/api/canvas/export`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          projectId,
          pageIndex,
          elements,
          generatedHTML,
          generatedJSX
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Erreur HTTP: ${response.status}`);
      }

      const result = await response.json();
      console.log('✅ Canvas exporté et sauvegardé:', result);
      showToast('Canvas sauvegardé avec succès', 'success');
      return true;
      
    } catch (error) {
      console.error('❌ Erreur lors de la sauvegarde du canvas:', error);
      showToast('Erreur lors de la sauvegarde: ' + error.message, 'error');
      return false;
    }
  }, [projectId, showToast]);

  /**
   * Récupère les données exportées d'une page
   * @param {number} pageIndex - Index de la page
   * @returns {Promise<Object|null>} Données de la page ou null
   */
  const loadCanvasExport = useCallback(async (pageIndex) => {
    try {
      if (!projectId) {
        showToast('ID du projet manquant', 'error');
        return null;
      }

      const response = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:3000'}/api/canvas/export?projectId=${projectId}&pageIndex=${pageIndex}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include'
        }
      );

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const result = await response.json();
      return result.data || null;
      
    } catch (error) {
      console.error('❌ Erreur lors du chargement du canvas:', error);
      showToast('Erreur lors du chargement: ' + error.message, 'error');
      return null;
    }
  }, [projectId, showToast]);

  /**
   * Nettoie l'ancien état localStorage (migration)
   * Supprime la clé globale "wm_editor_state" si elle existe
   */
  const cleanupOldStorage = useCallback(() => {
    const oldKey = "wm_editor_state";
    if (localStorage.getItem(oldKey)) {
      localStorage.removeItem(oldKey);
      console.log('🧹 Ancien état localStorage nettoyé');
    }
  }, []);

  /**
   * Liste tous les projets sauvegardés dans localStorage
   * @returns {Array<string>} Liste des IDs de projets
   */
  const listSavedProjects = useCallback(() => {
    const projects = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('wm_editor_state_')) {
        const projectId = key.replace('wm_editor_state_', '');
        projects.push(projectId);
      }
    }
    return projects;
  }, []);

  return {
    // ID du projet depuis l'URL
    projectId,
    
    // Extraction et formatage
    extractCanvasData,
    formatForAPI,
    
    // Sauvegarde et chargement
    saveToDatabase,
    loadFromDatabase,
    autoSave,
    
    // Sauvegarde avec export HTML/JSX
    saveCanvasExport,
    loadCanvasExport,
    
    // Import/Export
    exportCanvasData,
    importCanvasData,
    
    // Utilitaires
    cleanupOldStorage,
    listSavedProjects
  };
};
