import { useState, useEffect } from 'react';
import { useAuth } from '../index';

const useAdminSettings = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Configuration API
  const API_BASE_URL = 'http://localhost:3000';
  
  // États pour les paramètres
  const [adminData, setAdminData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    createdAt: '',
    theme: 'system',
    language: 'fr',
    collaborators: 0
  });

  // États pour les feedbacks
  const [feedbacks, setFeedbacks] = useState([]);
  const [feedbacksLoading, setFeedbacksLoading] = useState(false);

  // Charger les données admin au montage
  useEffect(() => {
    if (user) {
      loadAdminData();
      loadAdminFeedbacks();
    }
  }, [user]);

  // Charger les données de l'admin depuis la DB
  const loadAdminData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_BASE_URL}/api/admin/profile`, {
        method: 'GET',
        credentials: 'include', // Utiliser les cookies NextAuth
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la récupération du profil admin');
      }

      const data = await response.json();
      
      if (data.success) {
        setAdminData({
          firstName: data.admin.firstName || data.admin.name?.split(' ')[0] || '',
          lastName: data.admin.lastName || data.admin.name?.split(' ')[1] || '',
          email: data.admin.email || '',
          createdAt: data.admin.createdAt || '',
          theme: data.admin.preferences?.theme || localStorage.getItem('app-theme') || 'system',
          language: data.admin.preferences?.language || localStorage.getItem('app-lang') || 'fr',
          collaborators: data.admin.stats?.collaborators || 0
        });
      }
    } catch (err) {
      console.error('Erreur loadAdminData:', err);
      setError(err.message);
      
      // Fallback avec les données du hook useAuth
      if (user) {
        setAdminData({
          firstName: user.firstName || user.name?.split(' ')[0] || '',
          lastName: user.lastName || user.name?.split(' ')[1] || '',
          email: user.email || '',
          createdAt: user.createdAt || '',
          theme: localStorage.getItem('app-theme') || 'system',
          language: localStorage.getItem('app-lang') || 'fr',
          collaborators: 0
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Charger les feedbacks de l'admin
  const loadAdminFeedbacks = async () => {
    try {
      setFeedbacksLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/admin/feedbacks/my-feedbacks`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des feedbacks');
      }

      const data = await response.json();
      
      if (data.success) {
        setFeedbacks(data.feedbacks || []);
      }
    } catch (err) {
      console.error('Erreur loadAdminFeedbacks:', err);
      // Pas d'erreur critique, on continue sans les feedbacks
      setFeedbacks([]);
    } finally {
      setFeedbacksLoading(false);
    }
  };

  // Mettre à jour le profil admin (nom, prénom)
  const updateAdminProfile = async (profileData) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_BASE_URL}/api/admin/profile`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: profileData.firstName,
          lastName: profileData.lastName,
          password: profileData.password // optionnel
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la mise à jour du profil');
      }

      const data = await response.json();
      
      if (data.success) {
        // Mettre à jour les données locales
        setAdminData(prev => ({
          ...prev,
          firstName: profileData.firstName,
          lastName: profileData.lastName
        }));

        // Mettre à jour le contexte utilisateur
        if (updateUser) {
          updateUser({
            ...user,
            firstName: profileData.firstName,
            lastName: profileData.lastName,
            name: `${profileData.firstName} ${profileData.lastName}`
          });
        }

        return { success: true, message: 'Profil mis à jour avec succès' };
      }
    } catch (err) {
      console.error('Erreur updateAdminProfile:', err);
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Mettre à jour les préférences (thème, langue)
  const updateAdminPreferences = async (preferences) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_BASE_URL}/api/admin/preferences`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferences),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la mise à jour des préférences');
      }

      const data = await response.json();
      
      if (data.success) {
        // Mettre à jour les données locales
        setAdminData(prev => ({
          ...prev,
          theme: preferences.theme || prev.theme,
          language: preferences.language || prev.language
        }));

        // Mettre à jour localStorage
        if (preferences.theme) {
          localStorage.setItem('app-theme', preferences.theme);
        }
        if (preferences.language) {
          localStorage.setItem('app-lang', preferences.language);
        }

        return { success: true, message: 'Préférences mises à jour avec succès' };
      }
    } catch (err) {
      console.error('Erreur updateAdminPreferences:', err);
      setError(err.message);
      
      // Fallback : mettre à jour seulement localStorage
      if (preferences.theme) {
        localStorage.setItem('app-theme', preferences.theme);
        setAdminData(prev => ({ ...prev, theme: preferences.theme }));
      }
      if (preferences.language) {
        localStorage.setItem('app-lang', preferences.language);
        setAdminData(prev => ({ ...prev, language: preferences.language }));
      }
      
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Envoyer un feedback
  const sendAdminFeedback = async (message) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_BASE_URL}/api/admin/feedback`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message,
          type: 'admin_feedback',
          priority: 'normal'
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'envoi du feedback');
      }

      const data = await response.json();
      
      if (data.success) {
        // Recharger les feedbacks
        await loadAdminFeedbacks();
        return { success: true, message: 'Feedback envoyé avec succès' };
      }
    } catch (err) {
      console.error('Erreur sendAdminFeedback:', err);
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Fonction utilitaire pour formater la date
  const formatCreatedAt = (dateString) => {
    if (!dateString) return '—';
    try {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return '—';
    }
  };

  // Fonction utilitaire pour les initiales
  const getInitials = () => {
    const first = adminData.firstName || '';
    const last = adminData.lastName || '';
    return ((first[0] || '') + (last[0] || '')).toUpperCase() || 
           (adminData.email[0] || '?').toUpperCase();
  };

  return {
    // Données
    adminData,
    feedbacks,
    loading,
    feedbacksLoading,
    error,
    
    // Actions
    updateAdminProfile,
    updateAdminPreferences,
    sendAdminFeedback,
    loadAdminData,
    loadAdminFeedbacks,
    
    // Utilitaires
    formatCreatedAt,
    getInitials,
    
    // Données calculées
    displayName: `${adminData.firstName} ${adminData.lastName}`.trim() || adminData.email,
    formattedCreatedAt: formatCreatedAt(adminData.createdAt)
  };
};

export default useAdminSettings;
