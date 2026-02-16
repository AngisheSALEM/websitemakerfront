// hooks/admin/useAdminStats.js
import { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:3000';

const useAdminStats = () => {
  const [statsCards, setStatsCards] = useState([]);
  const [recentProjects, setRecentProjects] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAdminStats = async () => {
    const cacheKey = 'admin_stats';
    const timestampKey = `${cacheKey}_timestamp`;
    
    // ⚡ 1. AFFICHER LE CACHE IMMÉDIATEMENT
    const cached = localStorage.getItem(cacheKey);
    const timestamp = localStorage.getItem(timestampKey);
    
    if (cached) {
      try {
        const cachedData = JSON.parse(cached);
        console.log('⚡ Admin Stats: Affichage cache instantané');
        setStatsCards(cachedData.statsCards || []);
        setRecentProjects(cachedData.recentProjects || []);
        setRecentUsers(cachedData.recentUsers || []);
        setLoading(false); // UI instantanée !
        
        // Vérifier si le cache est expiré (3 minutes)
        const cacheAge = Date.now() - parseInt(timestamp || '0');
        const isExpired = cacheAge > 3 * 60 * 1000;
        
        if (isExpired) {
          console.log('🕐 Admin Stats: Cache expiré');
          localStorage.removeItem(cacheKey);
          localStorage.removeItem(timestampKey);
        }
      } catch (e) {
        console.error('❌ Admin Stats: Cache invalide:', e);
        localStorage.removeItem(cacheKey);
      }
    } else {
      setLoading(true);
    }
    
    // 🌐 2. FETCH EN ARRIÈRE-PLAN
    try {
      setError(null);

      const statsResponse = await fetch(`${API_BASE_URL}/api/admin/stats`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!statsResponse.ok) {
        throw new Error('Erreur lors de la récupération des statistiques');
      }

      const statsData = await statsResponse.json();

      // Formater les stats
      let formattedStats = [];
      if (statsData.stats && Array.isArray(statsData.stats)) {
        formattedStats = statsData.stats.map((stat, index) => ({
          id: `stat-${index}`,
          count: stat.value || 0,
          label: stat.title || 'N/A',
          icon: stat.icon || 'ri-information-line',
          menuIndex: index + 1
        }));
      }
      
      setStatsCards(formattedStats);
      setRecentProjects(statsData.recentProjects || []);
      setRecentUsers(statsData.recentUsers || []);
      
      // 💾 3. SAUVEGARDER DANS LE CACHE
      const dataToCache = {
        statsCards: formattedStats,
        recentProjects: statsData.recentProjects || [],
        recentUsers: statsData.recentUsers || []
      };
      localStorage.setItem(cacheKey, JSON.stringify(dataToCache));
      localStorage.setItem(timestampKey, Date.now().toString());
      console.log('💾 Admin Stats: Cache mis à jour');

    } catch (err) {
      console.error('Erreur useAdminStats:', err);
      setError(err.message);
      
      // Fallback avec des données vides
      setStatsCards([
        { id: 'voirUsersCard', count: 0, label: 'Utilisateurs', icon: 'ri-user-line', menuIndex: 1 },
        { id: 'projectCard', count: 0, label: 'Projets', icon: 'ri-folder-5-line', menuIndex: 2 },
        { id: 'composantCard', count: 0, label: 'Composants', icon: 'ri-tools-line', menuIndex: 4 },
        { id: 'hebergementCard', count: 0, label: 'Hebergements', icon: 'ri-folder-upload-line', menuIndex: 3 }
      ]);
      setRecentProjects([]);
      setRecentUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const refreshStats = () => {
    fetchAdminStats();
  };

  return {
    statsCards,
    recentProjects,
    recentUsers,
    loading,
    error,
    refreshStats
  };
};

export default useAdminStats;
