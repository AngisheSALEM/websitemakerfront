// hooks/admin/useAdminBans.js
import { useState, useEffect } from 'react';

const useAdminBans = () => {
  const [bannedUsers, setBannedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBannedUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('http://localhost:3000/api/admin/bans', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des utilisateurs bannis');
      }

      const data = await response.json();
      
      // Formatter les données pour correspondre au format attendu
      const formattedBans = (data.bans || []).map(ban => ({
        id: ban.user.id,
        name: ban.user.name || `${ban.user.firstName || ''} ${ban.user.lastName || ''}`.trim(),
        email: ban.user.email,
        banDate: ban.createdAt ? ban.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
        bannedBy: ban.bannedBy?.name || 'Administrateur',
        reason: ban.reason || 'Non spécifiée'
      }));

      setBannedUsers(formattedBans);
    } catch (err) {
      console.error('Erreur useAdminBans:', err);
      setError(err.message);
      setBannedUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const rehabilitateUser = async (userId) => {
    try {
      const response = await fetch(`http://localhost:3000/api/admin/bans/${userId}/rehabilitate`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la réhabilitation');
      }

      // Mettre à jour localement
      setBannedUsers(prev => prev.filter(user => user.id !== userId));

      return true;
    } catch (err) {
      console.error('Erreur rehabilitate user:', err);
      setError(err.message);
      return false;
    }
  };

  const banUser = async (userId, reason = 'Violation des conditions d\'utilisation') => {
    try {
      const response = await fetch(`http://localhost:3000/api/admin/bans`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId,
          reason
        })
      });

      if (!response.ok) {
        throw new Error('Erreur lors du bannissement');
      }

      // Actualiser la liste
      await fetchBannedUsers();
      return true;
    } catch (err) {
      console.error('Erreur ban user:', err);
      setError(err.message);
      return false;
    }
  };

  const getBanDuration = (banDate) => {
    const ban = new Date(banDate);
    const now = new Date();
    const diffTime = Math.abs(now - ban);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return "Hier";
    if (diffDays < 7) return `Il y a ${diffDays} jours`;
    if (diffDays < 30) return `Il y a ${Math.floor(diffDays / 7)} semaines`;
    return `Il y a ${Math.floor(diffDays / 30)} mois`;
  };

  useEffect(() => {
    fetchBannedUsers();
  }, []);

  const refreshBannedUsers = () => {
    fetchBannedUsers();
  };

  return {
    bannedUsers,
    loading,
    error,
    refreshBannedUsers,
    rehabilitateUser,
    banUser,
    getBanDuration
  };
};

export default useAdminBans;
