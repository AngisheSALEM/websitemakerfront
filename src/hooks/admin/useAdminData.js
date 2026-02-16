// hooks/admin/useAdminData.js
// Hook centralisé pour charger TOUTES les données Admin au montage
// Système de cache pour affichage instantané (comme Instagram)

import { useState, useEffect, useCallback, useRef } from 'react';

const API_BASE_URL = 'http://localhost:3000';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const useAdminData = () => {
  const [data, setData] = useState({
    users: [],
    projects: [],
    hosting: [],
    components: { categories: [], items: {} },
    feedback: [],
    bans: [],
    stats: null
  });

  const [loading, setLoading] = useState({
    users: true,
    projects: true,
    hosting: true,
    components: true,
    feedback: true,
    bans: true,
    stats: true
  });

  const [error, setError] = useState(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const isFetchingRef = useRef(false);

  // ⚡ FONCTION: Charger depuis le cache
  const loadFromCache = useCallback(() => {
    console.log('⚡ Admin: Chargement depuis le cache...');
    
    const cacheKeys = ['users', 'projects', 'hosting', 'components', 'feedback', 'bans', 'stats'];
    let hasCache = false;

    cacheKeys.forEach(key => {
      const cached = localStorage.getItem(`admin_${key}`);
      const timestamp = localStorage.getItem(`admin_${key}_timestamp`);
      
      if (cached && timestamp) {
        try {
          const cachedData = JSON.parse(cached);
          const cacheAge = Date.now() - parseInt(timestamp);
          
          if (cacheAge < CACHE_DURATION) {
            setData(prev => ({ ...prev, [key]: cachedData }));
            setLoading(prev => ({ ...prev, [key]: false }));
            hasCache = true;
            console.log(`✅ Cache ${key}: ${Array.isArray(cachedData) ? cachedData.length : 'OK'} items`);
          } else {
            console.log(`🕐 Cache ${key}: Expiré`);
            localStorage.removeItem(`admin_${key}`);
            localStorage.removeItem(`admin_${key}_timestamp`);
          }
        } catch (e) {
          console.error(`❌ Cache ${key}: Invalide`, e);
          localStorage.removeItem(`admin_${key}`);
          localStorage.removeItem(`admin_${key}_timestamp`);
        }
      }
    });

    return hasCache;
  }, []);

  // 🌐 FONCTION: Fetch Users
  const fetchUsers = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/users`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) throw new Error('Erreur users');

      const result = await response.json();
      const formattedUsers = (result.users || []).map(user => ({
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

      setData(prev => ({ ...prev, users: formattedUsers }));
      localStorage.setItem('admin_users', JSON.stringify(formattedUsers));
      localStorage.setItem('admin_users_timestamp', Date.now().toString());
      console.log('💾 Users: Cache mis à jour');
    } catch (err) {
      console.error('❌ Fetch users:', err);
    } finally {
      setLoading(prev => ({ ...prev, users: false }));
    }
  }, []);

  // 🌐 FONCTION: Fetch Projects
  const fetchProjects = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/projects`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) throw new Error('Erreur projects');

      const result = await response.json();
      const formattedProjects = (result.projects || []).map(project => ({
        id: project.id,
        name: project.name,
        description: project.description,
        type: project.type,
        creationDate: project.createdAt ? new Date(project.createdAt).toLocaleDateString('fr-FR') : '-',
        size: project.size || '0 Mo',
        creator: project.owner?.name || project.owner?.email || 'Utilisateur',
        creatorEmail: project.owner?.email || '',
        status: project.displayStatus || project.status,
        isDeployed: project.isDeployed || false,
        deploymentUrl: project.deploymentUrl || null,
        stats: project.stats || { pages: 0, components: 0, members: 0, deployments: 0 }
      }));

      setData(prev => ({ ...prev, projects: formattedProjects }));
      localStorage.setItem('admin_projects', JSON.stringify(formattedProjects));
      localStorage.setItem('admin_projects_timestamp', Date.now().toString());
      console.log('💾 Projects: Cache mis à jour');
    } catch (err) {
      console.error('❌ Fetch projects:', err);
    } finally {
      setLoading(prev => ({ ...prev, projects: false }));
    }
  }, []);

  // 🌐 FONCTION: Fetch Hosting
  const fetchHosting = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/hosting`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) throw new Error('Erreur hosting');

      const result = await response.json();
      const formattedHosting = (result.projects || []).map(project => ({
        id: project.id,
        name: project.name,
        creationDate: project.createdAt ? project.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
        size: `${(Math.random() * 10).toFixed(1)} Mo`,
        creator: project.owner?.name || 'Utilisateur',
        link: project.deployments?.[0]?.url || `https://example.com/projects/${project.id}`
      }));

      setData(prev => ({ ...prev, hosting: formattedHosting }));
      localStorage.setItem('admin_hosting', JSON.stringify(formattedHosting));
      localStorage.setItem('admin_hosting_timestamp', Date.now().toString());
      console.log('💾 Hosting: Cache mis à jour');
    } catch (err) {
      console.error('❌ Fetch hosting:', err);
    } finally {
      setLoading(prev => ({ ...prev, hosting: false }));
    }
  }, []);

  // 🌐 FONCTION: Fetch Components
  const fetchComponents = useCallback(async () => {
    try {
      // Récupérer catégories
      const categoriesResponse = await fetch(`${API_BASE_URL}/api/admin/components/categories`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      let categories = [];
      if (categoriesResponse.ok) {
        const categoriesData = await categoriesResponse.json();
        categories = categoriesData.categories || [];
      }

      // Récupérer composants
      const componentsResponse = await fetch(`${API_BASE_URL}/api/admin/components`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      let componentsByCategory = {};
      if (componentsResponse.ok) {
        const componentsData = await componentsResponse.json();
        const components = Array.isArray(componentsData.components) ? componentsData.components : [];
        
        components.forEach(component => {
          const categoryId = component.categoryId || component.category;
          if (!componentsByCategory[categoryId]) {
            componentsByCategory[categoryId] = [];
          }
          componentsByCategory[categoryId].push({
            id: component.id,
            name: component.name,
            icon: component.icon || 'ri-code-box-line',
            category: component.category
          });
        });
      }

      const componentsData = { categories, items: componentsByCategory };
      setData(prev => ({ ...prev, components: componentsData }));
      localStorage.setItem('admin_components', JSON.stringify(componentsData));
      localStorage.setItem('admin_components_timestamp', Date.now().toString());
      console.log('💾 Components: Cache mis à jour');
    } catch (err) {
      console.error('❌ Fetch components:', err);
    } finally {
      setLoading(prev => ({ ...prev, components: false }));
    }
  }, []);

  // 🌐 FONCTION: Fetch Feedback
  const fetchFeedback = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/feedback`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) throw new Error('Erreur feedback');

      const result = await response.json();
      const formattedFeedback = (result.feedback || []).map(feedback => ({
        id: feedback.id,
        user: feedback.user || 'Utilisateur anonyme',
        email: feedback.email || '',
        subject: feedback.subject || 'Feedback utilisateur',
        message: feedback.message,
        date: feedback.date || feedback.createdAt || new Date().toISOString(),
        status: feedback.status || 'unread',
        priority: feedback.priority || 'normal',
        isRead: feedback.isRead || false,
        isImportant: feedback.isImportant || false,
        userId: feedback.userId || null
      }));

      setData(prev => ({ ...prev, feedback: formattedFeedback }));
      localStorage.setItem('admin_feedback', JSON.stringify(formattedFeedback));
      localStorage.setItem('admin_feedback_timestamp', Date.now().toString());
      console.log('💾 Feedback: Cache mis à jour');
    } catch (err) {
      console.error('❌ Fetch feedback:', err);
    } finally {
      setLoading(prev => ({ ...prev, feedback: false }));
    }
  }, []);

  // 🌐 FONCTION: Fetch Bans
  const fetchBans = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/bans`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) throw new Error('Erreur bans');

      const result = await response.json();
      const formattedBans = (result.bans || []).map(ban => ({
        id: ban.user.id,
        name: ban.user.name || `${ban.user.firstName || ''} ${ban.user.lastName || ''}`.trim(),
        email: ban.user.email,
        banDate: ban.createdAt ? ban.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
        bannedBy: ban.bannedBy?.name || 'Administrateur',
        reason: ban.reason || 'Non spécifiée'
      }));

      setData(prev => ({ ...prev, bans: formattedBans }));
      localStorage.setItem('admin_bans', JSON.stringify(formattedBans));
      localStorage.setItem('admin_bans_timestamp', Date.now().toString());
      console.log('💾 Bans: Cache mis à jour');
    } catch (err) {
      console.error('❌ Fetch bans:', err);
    } finally {
      setLoading(prev => ({ ...prev, bans: false }));
    }
  }, []);

  // 🌐 FONCTION: Fetch Stats
  const fetchStats = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/stats`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) throw new Error('Erreur stats');

      const result = await response.json();
      setData(prev => ({ ...prev, stats: result }));
      localStorage.setItem('admin_stats', JSON.stringify(result));
      localStorage.setItem('admin_stats_timestamp', Date.now().toString());
      console.log('💾 Stats: Cache mis à jour');
    } catch (err) {
      console.error('❌ Fetch stats:', err);
    } finally {
      setLoading(prev => ({ ...prev, stats: false }));
    }
  }, []);

  // 🚀 FONCTION PRINCIPALE: Fetch All Data
  const fetchAllData = useCallback(async () => {
    if (isFetchingRef.current) {
      console.log('⏳ Fetch déjà en cours, skip...');
      return;
    }

    isFetchingRef.current = true;
    console.log('🚀 Admin: Début fetch de toutes les données...');

    try {
      // Lancer TOUTES les requêtes en parallèle
      await Promise.all([
        fetchUsers(),
        fetchProjects(),
        fetchHosting(),
        fetchComponents(),
        fetchFeedback(),
        fetchBans(),
        fetchStats()
      ]);

      console.log('✅ Admin: Toutes les données chargées !');
    } catch (err) {
      console.error('❌ Admin: Erreur globale:', err);
      setError(err.message);
    } finally {
      isFetchingRef.current = false;
      setIsInitialLoad(false);
    }
  }, [fetchUsers, fetchProjects, fetchHosting, fetchComponents, fetchFeedback, fetchBans, fetchStats]);

  // 🔄 FONCTION: Refresh une section spécifique
  const refresh = useCallback((section) => {
    console.log(`🔄 Refresh: ${section}`);
    
    switch (section) {
      case 'users':
        return fetchUsers();
      case 'projects':
        return fetchProjects();
      case 'hosting':
        return fetchHosting();
      case 'components':
        return fetchComponents();
      case 'feedback':
        return fetchFeedback();
      case 'bans':
        return fetchBans();
      case 'stats':
        return fetchStats();
      case 'all':
        return fetchAllData();
      default:
        console.warn(`Section inconnue: ${section}`);
    }
  }, [fetchUsers, fetchProjects, fetchHosting, fetchComponents, fetchFeedback, fetchBans, fetchStats, fetchAllData]);

  // 🗑️ FONCTION: Invalider le cache
  const invalidateCache = useCallback((section = 'all') => {
    if (section === 'all') {
      const keys = ['users', 'projects', 'hosting', 'components', 'feedback', 'bans', 'stats'];
      keys.forEach(key => {
        localStorage.removeItem(`admin_${key}`);
        localStorage.removeItem(`admin_${key}_timestamp`);
      });
      console.log('🗑️ Cache complet invalidé');
    } else {
      localStorage.removeItem(`admin_${section}`);
      localStorage.removeItem(`admin_${section}_timestamp`);
      console.log(`🗑️ Cache ${section} invalidé`);
    }
  }, []);

  // ⚡ EFFET: Chargement initial
  useEffect(() => {
    console.log('🎬 Admin: Initialisation...');
    
    // 1. Charger le cache immédiatement (UI instantanée)
    const hasCache = loadFromCache();
    
    if (hasCache) {
      console.log('⚡ Admin: Affichage instantané depuis le cache !');
    }

    // 2. Fetch en arrière-plan pour mettre à jour
    fetchAllData();
  }, [loadFromCache, fetchAllData]);

  return {
    data,
    loading,
    error,
    isInitialLoad,
    refresh,
    invalidateCache
  };
};

export default useAdminData;
