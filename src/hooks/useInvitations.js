// Hook pour la gestion des invitations de collaborateurs
import { useState, useCallback } from 'react';
import { useAuth } from './index';
import invitationService from '../services/invitationService';

export function useInvitations(projectId = null) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const { user, isAuthenticated } = useAuth();

  // 📧 Envoyer une invitation par email
  const sendEmailInvitation = useCallback(async (email, role = 'member', targetProjectId = null) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await invitationService.sendEmailInvitation({
        email,
        role,
        projectId: targetProjectId || projectId,
        invitedBy: user.id
      });

      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, projectId]);

  // 🔗 Générer un lien d'invitation
  const generateInviteLink = useCallback(async (role = 'member', targetProjectId = null) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await invitationService.generateInviteLink(
        targetProjectId || projectId, 
        role
      );

      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, projectId]);

  // ✅ Accepter une invitation
  const acceptInvitation = useCallback(async (token) => {
    setLoading(true);
    setError(null);
    try {
      const result = await invitationService.acceptInvitation(token);
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // 📋 Récupérer les invitations en attente
  const fetchPendingInvitations = useCallback(async (targetProjectId = null) => {
    if (!isAuthenticated || !user?.id) {
      setPendingInvitations([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await invitationService.getPendingInvitations(
        targetProjectId || projectId
      );
      
      setPendingInvitations(result.invitations || []);
      return result;
    } catch (err) {
      setError(err);
      setPendingInvitations([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, projectId]);

  // 🗑️ Révoquer une invitation
  const revokeInvitation = useCallback(async (invitationId) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    setLoading(true);
    setError(null);
    try {
      await invitationService.revokeInvitation(invitationId);
      
      // Mettre à jour la liste locale
      setPendingInvitations(prev => 
        prev.filter(inv => inv.id !== invitationId)
      );
      
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  // 🔄 Renvoyer une invitation
  const resendInvitation = useCallback(async (invitationId) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    setLoading(true);
    setError(null);
    try {
      const result = await invitationService.resendInvitation(invitationId);
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  // 📊 Obtenir les statistiques
  const getInvitationStats = useCallback(async (targetProjectId = null) => {
    try {
      return await invitationService.getInvitationStats(
        targetProjectId || projectId
      );
    } catch (err) {
      console.error('Erreur statistiques invitations:', err);
      return {
        total: 0,
        pending: 0,
        accepted: 0,
        expired: 0
      };
    }
  }, [projectId]);

  // 🔧 Utilitaires
  const copyToClipboard = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // Fallback pour les navigateurs plus anciens
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    }
  }, []);

  return {
    // États
    loading,
    error,
    pendingInvitations,

    // Actions principales
    sendEmailInvitation,
    generateInviteLink,
    acceptInvitation,
    
    // Gestion des invitations
    fetchPendingInvitations,
    revokeInvitation,
    resendInvitation,
    
    // Utilitaires
    getInvitationStats,
    copyToClipboard,
    
    // États dérivés
    hasPendingInvitations: pendingInvitations.length > 0,
    hasError: !!error,
    
    // Actions de rafraîchissement
    refresh: fetchPendingInvitations,
    clear: () => setPendingInvitations([])
  };
}
