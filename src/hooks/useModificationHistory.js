// src/hooks/useModificationHistory.js
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './index';

/**
 * Hook pour la gestion de l'historique des modifications
 * Récupère les modifications/historiques depuis la base de données (table History)
 */
export function useModificationHistory() {
  const [modifications, setModifications] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user, isAuthenticated } = useAuth();

  // Configuration API
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  // Fonction utilitaire pour les appels API
  const apiCall = async (url, options = {}) => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Erreur ${response.status}: ${response.statusText}`);
    }

    return response.json();
  };

  // Récupérer les modifications pour un projet spécifique
  const fetchProjectModifications = useCallback(async (projectId) => {
    if (!isAuthenticated || !user?.id || !projectId) {
      return [];
    }

    setLoading(true);
    setError(null);
    try {
      console.log('🔄 Appel API pour projet:', projectId);
      const data = await apiCall(`/api/projects/${projectId}/modifications`);
      
      console.log('📊 Modifications reçues de l\'API:', data);
      console.log('📊 Nombre d\'entrées:', data.histories?.length || 0);
      
      // Les données sont déjà formatées par le backend, on les utilise directement
      const formattedModifications = data.histories || [];
      
      console.log('✅ Modifications formatées:', formattedModifications);

      // Organiser par projet (clé = projectId)
      setModifications(prev => ({
        ...prev,
        [projectId]: formattedModifications
      }));
      
      // Cache local
      localStorage.setItem(
        `modifications_${projectId}_${user.id}`, 
        JSON.stringify(formattedModifications)
      );
      
      return formattedModifications;
      
    } catch (err) {
      console.error('Erreur récupération modifications:', err);
      setError(err);
      
      // Fallback vers le cache
      try {
        const cached = localStorage.getItem(`modifications_${projectId}_${user.id}`);
        if (cached) {
          console.warn('⚠️ Utilisation du cache localStorage (API en erreur)');
          const cachedModifications = JSON.parse(cached);
          console.log('📦 Données du cache:', cachedModifications);
          setModifications(prev => ({
            ...prev,
            [projectId]: cachedModifications
          }));
          return cachedModifications;
        } else {
          console.warn('⚠️ Aucune donnée en cache disponible');
        }
      } catch (cacheError) {
        console.error('Erreur cache modifications:', cacheError);
      }
      
      return [];
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  // Récupérer toutes les modifications pour tous les projets
  const fetchAllModifications = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setModifications({});
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiCall('/api/modifications/all');
      
      // Organiser les modifications par projet
      const modificationsByProject = {};
      
      data.histories?.forEach(history => {
        const projectId = history.projectId;
        if (!modificationsByProject[projectId]) {
          modificationsByProject[projectId] = [];
        }
        
        modificationsByProject[projectId].push({
          id: history.id,
          type: getModificationType(history.action, history.entityType),
          description: generateDescription(history),
          author: history.user ? 
            history.user.name || `${history.user.firstName} ${history.user.lastName}`.trim() :
            'Utilisateur inconnu',
          date: history.createdAt,
          version: extractVersion(history.payload) || generateVersion(history.createdAt),
          changes: extractChanges(history),
          action: history.action,
          entityType: history.entityType,
          entityId: history.entityId,
          payload: history.payload,
          page: history.page,
          component: history.component
        });
      });

      setModifications(modificationsByProject);
      
      // Cache global
      localStorage.setItem(
        `all_modifications_${user.id}`, 
        JSON.stringify(modificationsByProject)
      );
      
    } catch (err) {
      console.error('Erreur récupération toutes modifications:', err);
      setError(err);
      
      // Fallback vers le cache
      try {
        const cached = localStorage.getItem(`all_modifications_${user.id}`);
        if (cached) {
          setModifications(JSON.parse(cached));
        }
      } catch (cacheError) {
        console.error('Erreur cache toutes modifications:', cacheError);
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  // Fonctions utilitaires pour formater les données

  // Déterminer le type de modification
  const getModificationType = (action, entityType) => {
    const typeMap = {
      'CREATE_PROJECT': 'feature',
      'UPDATE_PROJECT': 'update',
      'DELETE_PROJECT': 'delete',
      'CREATE_PAGE': 'feature',
      'UPDATE_PAGE': 'update',
      'DELETE_PAGE': 'delete',
      'CREATE_COMPONENT': 'feature',
      'UPDATE_COMPONENT': 'design',
      'DELETE_COMPONENT': 'delete',
      'DEPLOY': 'deployment',
      'PUBLISH': 'release'
    };
    
    const key = `${action}_${entityType}`;
    return typeMap[key] || typeMap[action] || 'update';
  };

  // Générer une description lisible
  const generateDescription = (history) => {
    const { action, entityType, payload } = history;
    
    const descriptions = {
      'CREATE': {
        'PROJECT': 'Création du projet',
        'PAGE': `Création de la page "${payload?.title || 'Sans titre'}"`,
        'COMPONENT': `Ajout du composant ${payload?.type || 'inconnu'}`
      },
      'UPDATE': {
        'PROJECT': 'Mise à jour du projet',
        'PAGE': `Modification de la page "${payload?.title || 'Sans titre'}"`,
        'COMPONENT': `Modification du composant ${payload?.type || 'inconnu'}`
      },
      'DELETE': {
        'PROJECT': 'Suppression du projet',
        'PAGE': `Suppression de la page "${payload?.title || 'Sans titre'}"`,
        'COMPONENT': `Suppression du composant ${payload?.type || 'inconnu'}`
      }
    };
    
    return descriptions[action]?.[entityType] || 
           `${action} ${entityType}`.toLowerCase();
  };

  // Extraire la version du payload
  const extractVersion = (payload) => {
    if (payload?.version) return payload.version;
    if (payload?.deploymentVersion) return payload.deploymentVersion;
    return null;
  };

  // Générer une version basée sur la date
  const generateVersion = (date) => {
    const d = new Date(date);
    const year = d.getFullYear().toString().slice(-2);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hour = String(d.getHours()).padStart(2, '0');
    return `${year}.${month}.${day}.${hour}`;
  };

  // Extraire les changements du payload
  const extractChanges = (history) => {
    const { payload, action, entityType } = history;
    
    if (!payload) return [`${action} ${entityType}`];
    
    const changes = [];
    
    // Changements spécifiques selon le type
    if (entityType === 'PROJECT') {
      if (payload.name) changes.push(`Nom: ${payload.name}`);
      if (payload.description) changes.push(`Description mise à jour`);
      if (payload.status) changes.push(`Statut: ${payload.status}`);
    } else if (entityType === 'PAGE') {
      if (payload.title) changes.push(`Titre: ${payload.title}`);
      if (payload.content) changes.push(`Contenu modifié`);
      if (payload.slug) changes.push(`URL: ${payload.slug}`);
    } else if (entityType === 'COMPONENT') {
      if (payload.type) changes.push(`Type: ${payload.type}`);
      if (payload.props) changes.push(`Propriétés modifiées`);
      if (payload.style) changes.push(`Style mis à jour`);
    }
    
    return changes.length > 0 ? changes : [`Modification ${entityType.toLowerCase()}`];
  };

  // Obtenir les modifications d'un projet
  const getProjectModifications = useCallback((projectId) => {
    return modifications[projectId] || [];
  }, [modifications]);

  // Filtrer les modifications par type
  const filterModificationsByType = useCallback((projectId, type) => {
    const projectMods = modifications[projectId] || [];
    return type === 'all' ? projectMods : projectMods.filter(mod => mod.type === type);
  }, [modifications]);

  // Obtenir les statistiques des modifications
  const getModificationStats = useCallback((projectId) => {
    const projectMods = modifications[projectId] || [];
    
    return {
      total: projectMods.length,
      byType: projectMods.reduce((acc, mod) => {
        acc[mod.type] = (acc[mod.type] || 0) + 1;
        return acc;
      }, {}),
      byAuthor: projectMods.reduce((acc, mod) => {
        acc[mod.author] = (acc[mod.author] || 0) + 1;
        return acc;
      }, {}),
      recent: projectMods
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5)
    };
  }, [modifications]);

  return {
    // États
    modifications,
    loading,
    error,

    // Actions
    fetchProjectModifications,
    fetchAllModifications,
    getProjectModifications,
    filterModificationsByType,

    // Utilitaires
    getModificationStats,
    
    // États dérivés
    hasModifications: Object.keys(modifications).length > 0,
    totalModifications: Object.values(modifications).flat().length,
    
    // Actions de rafraîchissement
    refresh: fetchAllModifications,
    clear: () => setModifications({})
  };
}
