// hooks/admin/useAdminNotifications.js
// Hook pour gérer les notifications de la page Admin

import { useState, useEffect, useCallback } from 'react';

const API_BASE_URL = 'http://localhost:3000';
const CACHE_DURATION = 2 * 60 * 1000; // 2 minutes (notifications fraîches)

const useAdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);

  // ⚡ FONCTION: Charger depuis le cache
  const loadFromCache = useCallback(() => {
    const cacheKey = 'admin_notifications';
    const timestampKey = `${cacheKey}_timestamp`;
    
    const cached = localStorage.getItem(cacheKey);
    const timestamp = localStorage.getItem(timestampKey);
    
    if (cached && timestamp) {
      try {
        const cachedData = JSON.parse(cached);
        const cacheAge = Date.now() - parseInt(timestamp);
        
        if (cacheAge < CACHE_DURATION) {
          setNotifications(cachedData);
          setUnreadCount(cachedData.filter(n => !n.read).length);
          setLoading(false);
          console.log('⚡ Admin Notifications: Cache chargé');
          return true;
        } else {
          localStorage.removeItem(cacheKey);
          localStorage.removeItem(timestampKey);
        }
      } catch (e) {
        console.error('❌ Cache notifications invalide:', e);
        localStorage.removeItem(cacheKey);
        localStorage.removeItem(timestampKey);
      }
    }
    return false;
  }, []);

  // 🌐 FONCTION: Fetch Notifications
  const fetchNotifications = useCallback(async () => {
    try {
      setError(null);

      const response = await fetch(`${API_BASE_URL}/api/admin/notifications`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) throw new Error('Erreur notifications');

      const result = await response.json();
      const notifs = result.notifications || [];
      
      setNotifications(notifs);
      setUnreadCount(notifs.filter(n => !n.read).length);

      // 💾 Cache
      localStorage.setItem('admin_notifications', JSON.stringify(notifs));
      localStorage.setItem('admin_notifications_timestamp', Date.now().toString());
      console.log('💾 Admin Notifications: Cache mis à jour');
    } catch (err) {
      console.error('❌ Fetch notifications:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // 📨 FONCTION: Créer une notification
  const createNotification = useCallback(async (notificationData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/notifications`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notificationData)
      });

      if (!response.ok) throw new Error('Erreur création notification');

      const result = await response.json();
      
      // Invalider le cache et recharger
      localStorage.removeItem('admin_notifications');
      localStorage.removeItem('admin_notifications_timestamp');
      await fetchNotifications();
      
      return result;
    } catch (err) {
      console.error('❌ Création notification:', err);
      throw err;
    }
  }, [fetchNotifications]);

  // ✅ FONCTION: Marquer comme lu
  const markAsRead = useCallback(async (notificationId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/notifications/${notificationId}/read`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) throw new Error('Erreur marquage lu');

      // Mise à jour locale
      setNotifications(prev => prev.map(n => 
        n.id === notificationId ? { ...n, read: true } : n
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));

      // Invalider le cache
      localStorage.removeItem('admin_notifications');
      localStorage.removeItem('admin_notifications_timestamp');
    } catch (err) {
      console.error('❌ Marquage lu:', err);
    }
  }, []);

  // 🗑️ FONCTION: Supprimer une notification
  const deleteNotification = useCallback(async (notificationId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/notifications/${notificationId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) throw new Error('Erreur suppression notification');

      // Mise à jour locale
      setNotifications(prev => {
        const filtered = prev.filter(n => n.id !== notificationId);
        setUnreadCount(filtered.filter(n => !n.read).length);
        return filtered;
      });

      // Invalider le cache
      localStorage.removeItem('admin_notifications');
      localStorage.removeItem('admin_notifications_timestamp');
    } catch (err) {
      console.error('❌ Suppression notification:', err);
    }
  }, []);

  // 🔔 FONCTION: Notifications prédéfinies pour actions admin
  const notifyUserBanned = useCallback(async (userName, reason) => {
    return createNotification({
      type: 'WARNING',
      title: 'Utilisateur banni',
      message: `L'utilisateur ${userName} a été banni. Raison: ${reason}`,
      metadata: { action: 'USER_BANNED', userName, reason }
    });
  }, [createNotification]);

  const notifyComponentAdded = useCallback(async (componentName, categoryName, adminName) => {
    return createNotification({
      type: 'SUCCESS',
      title: 'Nouveau composant',
      message: `Le composant "${componentName}" a été ajouté dans la catégorie "${categoryName}" par ${adminName}`,
      metadata: { action: 'COMPONENT_ADDED', componentName, categoryName, adminName }
    });
  }, [createNotification]);

  const notifyProjectDeployed = useCallback(async (projectName, userName, deploymentUrl) => {
    return createNotification({
      type: 'INFO',
      title: 'Nouveau déploiement',
      message: `${userName} vient d'héberger le projet "${projectName}"`,
      metadata: { action: 'PROJECT_DEPLOYED', projectName, userName, deploymentUrl }
    });
  }, [createNotification]);

  const notifyDailyDeploymentStats = useCallback(async (count, date) => {
    return createNotification({
      type: 'INFO',
      title: 'Statistiques journalières',
      message: `Nombre d'hébergements aujourd'hui (${date}): ${count} projet${count > 1 ? 's' : ''}`,
      metadata: { action: 'DAILY_STATS', count, date }
    });
  }, [createNotification]);

  const notifyUserRegistered = useCallback(async (userName, userEmail) => {
    return createNotification({
      type: 'SUCCESS',
      title: 'Nouvel utilisateur',
      message: `${userName} (${userEmail}) vient de s'inscrire sur la plateforme`,
      metadata: { action: 'USER_REGISTERED', userName, userEmail }
    });
  }, [createNotification]);

  const notifyProjectCreated = useCallback(async (projectName, userName, templateType) => {
    return createNotification({
      type: 'INFO',
      title: 'Nouveau projet',
      message: `${userName} a créé le projet "${projectName}" (Template: ${templateType})`,
      metadata: { action: 'PROJECT_CREATED', projectName, userName, templateType }
    });
  }, [createNotification]);

  const notifyFeedbackReceived = useCallback(async (userName, subject, priority) => {
    return createNotification({
      type: priority === 'high' ? 'WARNING' : 'INFO',
      title: 'Nouveau feedback',
      message: `${userName} a envoyé un feedback: "${subject}"`,
      metadata: { action: 'FEEDBACK_RECEIVED', userName, subject, priority }
    });
  }, [createNotification]);

  // ⚡ EFFET: Chargement initial
  useEffect(() => {
    const hasCache = loadFromCache();
    if (!hasCache) {
      setLoading(true);
    }
    fetchNotifications();
  }, [loadFromCache, fetchNotifications]);

  // 🔄 EFFET: Polling toutes les 30 secondes
  useEffect(() => {
    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000); // 30 secondes

    return () => clearInterval(interval);
  }, [fetchNotifications]);

  return {
    notifications,
    loading,
    error,
    unreadCount,
    fetchNotifications,
    markAsRead,
    deleteNotification,
    // Fonctions de notification prédéfinies
    notifyUserBanned,
    notifyComponentAdded,
    notifyProjectDeployed,
    notifyDailyDeploymentStats,
    notifyUserRegistered,
    notifyProjectCreated,
    notifyFeedbackReceived
  };
};

export default useAdminNotifications;
