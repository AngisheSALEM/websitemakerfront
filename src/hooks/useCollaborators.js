// src/hooks/useCollaborators.js
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './index';

/**
 * Hook pour la gestion du carnet d'adresses de collaborateurs
 * Gère les collaborateurs GLOBAUX de l'utilisateur (pas liés à un projet)
 */
export function useCollaborators() {
  const [collaborators, setCollaborators] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user, isAuthenticated } = useAuth();

  // Configuration API
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  // Fonction utilitaire pour les appels API
  const apiCall = async (url, options = {}) => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      credentials: 'include', // Important pour les cookies de session
      headers: {
        'Content-Type': 'application/json',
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

  // Récupérer le carnet d'adresses de collaborateurs
  const fetchCollaborators = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setCollaborators([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiCall('/user/collaborators');
      
      // Les données sont déjà formatées par le backend
      setCollaborators(data.collaborators || []);
      
      // Cache local pour performance
      const cacheKey = `user_collaborators_${user.id}`;
      localStorage.setItem(cacheKey, JSON.stringify(data.collaborators));
      
    } catch (err) {
      console.error('Erreur récupération collaborateurs:', err);
      setError(err);
      
      // Fallback vers le cache en cas d'erreur
      try {
        const cacheKey = `user_collaborators_${user.id}`;
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          setCollaborators(JSON.parse(cached));
        }
      } catch (cacheError) {
        console.error('Erreur cache collaborateurs:', cacheError);
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  // Envoyer une demande de collaboration
  const sendCollaboratorRequest = useCallback(async (email, message = null) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiCall('/collaborator-requests/send', {
        method: 'POST',
        body: JSON.stringify({ email, message }),
      });

      return data.request;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  // Récupérer les demandes reçues
  const fetchReceivedRequests = useCallback(async (status = 'PENDING') => {
    if (!isAuthenticated || !user?.id) {
      return [];
    }

    try {
      const data = await apiCall(`/collaborator-requests/received?status=${status}`);
      return data.requests || [];
    } catch (err) {
      console.error('Erreur récupération demandes:', err);
      return [];
    }
  }, [isAuthenticated, user]);

  // Accepter une demande
  const acceptRequest = useCallback(async (requestId) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiCall(`/collaborator-requests/${requestId}/respond`, {
        method: 'POST',
        body: JSON.stringify({ action: 'accept' }),
      });

      // Rafraîchir la liste des collaborateurs
      await fetchCollaborators();
      
      return data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, fetchCollaborators]);

  // Refuser une demande
  const rejectRequest = useCallback(async (requestId) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiCall(`/collaborator-requests/${requestId}/respond`, {
        method: 'POST',
        body: JSON.stringify({ action: 'reject' }),
      });

      return data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  // Supprimer un collaborateur du carnet
  const removeCollaborator = useCallback(async (collaboratorId) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    setLoading(true);
    setError(null);
    try {
      await apiCall(`/user/collaborators/${collaboratorId}`, {
        method: 'DELETE',
      });

      // Supprimer de la liste locale
      setCollaborators(prev => prev.filter(c => c.id !== collaboratorId));
      
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  // Mettre à jour le nickname ou la note d'un collaborateur
  const updateCollaborator = useCallback(async (collaboratorId, { nickname, note }) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiCall(`/user/collaborators/${collaboratorId}`, {
        method: 'PATCH',
        body: JSON.stringify({ nickname, note }),
      });

      // Mettre à jour dans la liste locale
      setCollaborators(prev => 
        prev.map(collab => 
          collab.id === collaboratorId ? data.collaborator : collab
        )
      );

      return data.collaborator;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  // Rechercher des utilisateurs par email ou nom (pour ajouter au carnet)
  const searchUsers = useCallback(async (query) => {
    if (!isAuthenticated || !user?.id || !query) {
      return [];
    }

    try {
      const data = await apiCall(`/users/search?q=${encodeURIComponent(query)}`);
      return data.users || [];
    } catch (err) {
      console.error('Erreur recherche utilisateurs:', err);
      return [];
    }
  }, [isAuthenticated, user]);

  // Obtenir les statistiques des collaborateurs
  const getCollaboratorStats = useCallback(() => {
    return {
      total: collaborators.length
    };
  }, [collaborators]);

  // Vérifier si un utilisateur est collaborateur
  const isCollaborator = useCallback((userId) => {
    return collaborators.some(c => c.userId === userId);
  }, [collaborators]);

  // Chargement initial
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      fetchCollaborators();
    }
  }, [isAuthenticated, user?.id, fetchCollaborators]);

  return {
    // États
    collaborators,
    loading,
    error,

    // Actions
    fetchCollaborators,
    sendCollaboratorRequest,
    fetchReceivedRequests,
    acceptRequest,
    rejectRequest,
    removeCollaborator,
    updateCollaborator,
    searchUsers,

    // Utilitaires
    getCollaboratorStats,
    isCollaborator,
    
    // Statistiques
    stats: getCollaboratorStats(),
    
    // États dérivés
    hasCollaborators: collaborators.length > 0,
    isEmpty: collaborators.length === 0 && !loading,
    hasError: !!error,
    
    // Actions de rafraîchissement
    refresh: fetchCollaborators,
    clear: () => setCollaborators([])
  };
}
