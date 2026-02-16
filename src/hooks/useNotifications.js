// src/hooks/useNotifications.js
import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './index';

/**
 * Hook pour la gestion des notifications
 * Récupère et gère les notifications depuis la base de données
 */
export function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user, isAuthenticated } = useAuth();

  // Configuration API
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  // Fonction utilitaire pour les appels API
  const apiCall = async (url, options = {}) => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      headers: {
        ...options.headers,
      },
      credentials: 'include', // ✅ Utiliser les cookies HttpOnly
      mode: 'cors',
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Erreur ${response.status}: ${response.statusText}`);
    }

    return response.json();
  };

  // Récupérer toutes les notifications avec CACHE-FIRST
  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    const cacheKey = `notifications_${user.id}`;
    const timestampKey = `${cacheKey}_timestamp`;
    
    // ⚡ 1. AFFICHER LE CACHE IMMÉDIATEMENT
    const cached = localStorage.getItem(cacheKey);
    const timestamp = localStorage.getItem(timestampKey);
    
    if (cached) {
      try {
        const cachedNotifications = JSON.parse(cached);
        console.log('⚡ useNotifications: Affichage cache instantané:', cachedNotifications.length, 'notifications');
        setNotifications(cachedNotifications);
        setLoading(false); // UI instantanée !
        
        // Vérifier si le cache est expiré (2 minutes pour les notifications)
        const cacheAge = Date.now() - parseInt(timestamp || '0');
        const isExpired = cacheAge > 2 * 60 * 1000;
        
        if (isExpired) {
          console.log('🕐 useNotifications: Cache expiré');
          localStorage.removeItem(cacheKey);
          localStorage.removeItem(timestampKey);
        }
      } catch (e) {
        console.error('❌ useNotifications: Cache invalide:', e);
        localStorage.removeItem(cacheKey);
      }
    } else {
      setLoading(true);
    }

    // 🌐 2. FETCH EN ARRIÈRE-PLAN
    setError(null);
    try {
      const data = await apiCall('/notifications');
      
      // Formater les notifications
      const formattedNotifications = data.notifications?.map(notif => ({
        id: notif.id,
        title: notif.title,
        message: notif.message,
        type: notif.type,
        read: notif.read,
        createdAt: notif.createdAt,
        data: notif.data || {},
        fromUser: notif.fromUser,
        project: notif.project,
        invitation: notif.invitation
      })) || [];

      setNotifications(formattedNotifications);
      
      // 💾 3. SAUVEGARDER DANS LE CACHE
      localStorage.setItem(cacheKey, JSON.stringify(formattedNotifications));
      localStorage.setItem(timestampKey, Date.now().toString());
      console.log('💾 useNotifications: Cache mis à jour');
      
    } catch (err) {
      console.error('❌ useNotifications: Erreur API:', err);
      setError(err);
      
      // Si erreur et pas de cache, afficher vide
      if (!cached) {
        setNotifications([]);
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user?.id, apiCall]);

  // Formater le temps relatif
  const getRelativeTime = useCallback((date) => {
    const now = new Date();
    const notifDate = new Date(date);
    const diffInSeconds = Math.floor((now - notifDate) / 1000);

    if (diffInSeconds < 60) return 'À l\'instant';
    if (diffInSeconds < 3600) return `Il y a ${Math.floor(diffInSeconds / 60)}min`;
    if (diffInSeconds < 86400) return `Il y a ${Math.floor(diffInSeconds / 3600)}h`;
    if (diffInSeconds < 2592000) return `Il y a ${Math.floor(diffInSeconds / 86400)}j`;
    return notifDate.toLocaleDateString('fr-FR');
  }, []);

  // Marquer une notification comme lue
  const markNotificationAsRead = useCallback(async (notificationId) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    try {
      await apiCall(`/notifications/${notificationId}/read`, {
        method: 'PUT',
      });

      // Mettre à jour localement
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId 
            ? { ...notif, unread: false, _original: { ...notif._original, read: true } }
            : notif
        )
      );
      
    } catch (err) {
      console.error('Erreur marquage notification:', err);
      throw err;
    }
  }, [isAuthenticated, user]);

  // Alias pour compatibilité avec NotificationsPanel
  const markAsRead = useCallback(async (notificationId) => {
    return markNotificationAsRead(notificationId);
  }, [markNotificationAsRead]);

  // Marquer toutes les notifications comme lues
  const markAllNotificationsAsRead = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    try {
      await apiCall('/notifications/mark-all-read', {
        method: 'PUT',
      });

      // Mettre à jour localement
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, unread: false, _original: { ...notif._original, read: true } }))
      );
      
    } catch (err) {
      console.error('Erreur marquage global notifications:', err);
      throw err;
    }
  }, [isAuthenticated, user]);

  // Supprimer une notification
  const deleteNotification = useCallback(async (notificationId) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    try {
      await apiCall(`/notifications/${notificationId}`, {
        method: 'DELETE',
      });

      // Supprimer localement
      setNotifications(prev => 
        prev.filter(notif => notif.id !== notificationId)
      );
      
    } catch (err) {
      console.error('Erreur suppression notification:', err);
      throw err;
    }
  }, [isAuthenticated, user]);

  // Accepter une invitation
  const acceptInvitation = useCallback(async (invitationId) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    try {
      const data = await apiCall(`/invitations/${invitationId}/accept`, {
        method: 'POST',
      });

      // Rafraîchir les notifications après acceptation
      await fetchNotifications();
      
      return data;
    } catch (err) {
      console.error('Erreur acceptation invitation:', err);
      throw err;
    }
  }, [isAuthenticated, user, fetchNotifications]);

  // Refuser une invitation ET supprimer la notification
  const rejectInvitation = useCallback(async (invitationId, notificationId) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    try {
      // 1. Refuser l'invitation
      await apiCall(`/invitations/${invitationId}/reject`, {
        method: 'POST',
      });

      // 2. Supprimer la notification associée
      if (notificationId) {
        await deleteNotification(notificationId);
      }

      // 3. Rafraîchir les notifications
      await fetchNotifications();
      
    } catch (err) {
      console.error('Erreur refus invitation:', err);
      throw err;
    }
  }, [isAuthenticated, user, deleteNotification, fetchNotifications]);

  // Fonctions pour compatibilité avec NotificationsPanel
  const handleDismiss = useCallback(async (notificationId) => {
    return deleteNotification(notificationId);
  }, [deleteNotification]);
  
  const handleAccept = useCallback(async (notificationId) => {
    const notification = notifications.find(n => n.id === notificationId);
    if (notification?.invitation?.id) {
      return acceptInvitation(notification.invitation.id);
    }
    throw new Error('Invitation non trouvée');
  }, [notifications, acceptInvitation]);

  // Notifications non lues
  const unreadNotifications = notifications.filter(notif => !notif.read);

  // Référence stable pour éviter les boucles infinies
  const fetchNotificationsRef = useRef(fetchNotifications);
  useEffect(() => {
    fetchNotificationsRef.current = fetchNotifications;
  }, [fetchNotifications]);

  // Charger les notifications au montage du composant (UNE SEULE FOIS)
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      fetchNotificationsRef.current();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?.id]);

  // Connexion WebSocket pour temps réel (optionnel)
  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;

    // Simuler connexion WebSocket
    setIsConnected(true);
    
    // Polling toutes les 30 secondes
    const interval = setInterval(() => {
      fetchNotificationsRef.current();
    }, 30000);
    
    return () => {
      clearInterval(interval);
      setIsConnected(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?.id]);

  return {
    // États
    notifications,
    unreadNotifications,
    loading,
    error,
    isConnected,

    // Actions
    fetchNotifications,
    markNotificationAsRead,
    markAsRead, // Alias pour compatibilité
    markAllNotificationsAsRead,
    deleteNotification,
    acceptInvitation,
    rejectInvitation,
    
    // Actions pour NotificationsPanel
    handleDismiss,
    handleAccept,

    // Utilitaires
    getRelativeTime,
    
    // États dérivés
    hasNotifications: notifications.length > 0,
    hasUnread: unreadNotifications.length > 0,
    unreadCount: unreadNotifications.length,
    
    // Actions de rafraîchissement
    refresh: fetchNotifications,
    clear: () => setNotifications([])
  };
}
