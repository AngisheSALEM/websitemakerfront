// hooks/admin/useAdminUsers.js
import { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:3000';

const useAdminUsers = () => {
  const [usersData, setUsersData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUsers = async () => {
    const cacheKey = 'admin_users';
    const timestampKey = `${cacheKey}_timestamp`;
    
    // ⚡ 1. AFFICHER LE CACHE IMMÉDIATEMENT
    const cached = localStorage.getItem(cacheKey);
    const timestamp = localStorage.getItem(timestampKey);
    
    if (cached) {
      try {
        const cachedUsers = JSON.parse(cached);
        console.log('⚡ Admin Users: Affichage cache instantané:', cachedUsers.length, 'utilisateurs');
        setUsersData(cachedUsers);
        setLoading(false); // UI instantanée !
        
        // Vérifier si le cache est expiré (5 minutes)
        const cacheAge = Date.now() - parseInt(timestamp || '0');
        const isExpired = cacheAge > 5 * 60 * 1000;
        
        if (isExpired) {
          console.log('🕐 Admin Users: Cache expiré');
          localStorage.removeItem(cacheKey);
          localStorage.removeItem(timestampKey);
        }
      } catch (e) {
        console.error('❌ Admin Users: Cache invalide:', e);
        localStorage.removeItem(cacheKey);
      }
    } else {
      setLoading(true);
    }
    
    // 🌐 2. FETCH EN ARRIÈRE-PLAN
    try {
      setError(null);

      const response = await fetch(`${API_BASE_URL}/api/admin/users`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des utilisateurs');
      }

      const data = await response.json();
      
      const formattedUsers = (data.users || []).map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        registrationDate: user.registrationDate,
        projects: user.projects || 0,
        collaborators: user.collaborators || 0,
        hostedProjects: user.hostedProjects || 0,
        avatar: user.avatar || 'U',
        role: user.role || 'USER'
      }));

      setUsersData(formattedUsers);
      
      // 💾 3. SAUVEGARDER DANS LE CACHE
      localStorage.setItem(cacheKey, JSON.stringify(formattedUsers));
      localStorage.setItem(timestampKey, Date.now().toString());
      console.log('💾 Admin Users: Cache mis à jour');
      
    } catch (err) {
      console.error('❌ Admin Users: Erreur API:', err);
      setError(err.message);
      if (!cached) {
        setUsersData([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const banUser = async (userId) => {
    // ⚡ OPTIMISTIC UI : Marquer immédiatement comme banni
    const oldUsers = usersData;
    setUsersData(prev => prev.map(u => 
      u.id === userId ? { ...u, _isBanned: true, _isOptimistic: true } : u
    ));
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/users/${userId}/ban`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors du bannissement');
      }

      // 💾 Invalider le cache
      localStorage.removeItem('admin_users');
      localStorage.removeItem('admin_users_timestamp');
      
      // Actualiser la liste
      await fetchUsers();
      return true;
    } catch (err) {
      console.error('❌ Erreur ban user:', err);
      // Rollback : Restaurer l'ancien état
      setUsersData(oldUsers);
      setError(err.message);
      return false;
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const refreshUsers = () => {
    fetchUsers();
  };

  return {
    usersData,
    loading,
    error,
    refreshUsers,
    banUser
  };
};

export default useAdminUsers;
