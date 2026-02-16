// hooks/index.js - VERSION PROPRE ET SÉCURISÉE
import { useState, useEffect, useCallback, useRef } from 'react';
import { useSecureAuth } from './useSecureAuth';
import { PRISMA_SCHEMA_TEMPLATES } from '../config/prismaSchemaTemplates';

// ✅ Export du hook d'authentification sécurisé
export { useSecureAuth as useAuth } from './useSecureAuth';

// ✅ Export des hooks d'administration
export * from './admin';

// ✅ Export du hook pour les schémas Prisma
export { usePrismaSchema } from './usePrismaSchema';

// ✅ Export du hook pour les templates
export { default as useTemplates } from './useTemplates';

// Configuration de base pour les appels API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Helper pour les appels API génériques avec cookies sécurisés
 */
async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include', // ✅ Cookies HttpOnly automatiques
    mode: 'cors',
    ...options,
  };

  const response = await fetch(url, defaultOptions);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }
  
  return response.json();
}

/**
 * Hook pour les projets - VERSION SÉCURISÉE avec CACHE
 */
export function useProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [welcomeContentCreated, setWelcomeContentCreated] = useState(false);

  // Helper pour mapper les statuts
  const mapStatus = useCallback((prismaStatus) => {
    const statusMap = {
      'DRAFT': 'in-progress',
      'COMPLETED': 'finished',
      'PUBLISHED': 'hosted'
    };
    return statusMap[prismaStatus] || 'in-progress';
  }, []);

  const fetchProjects = useCallback(async (userId = 'default') => {
    console.log('🔄 useProjects: fetchProjects appelé');
    const cacheKey = `projects_${userId}`;
    const timestampKey = `${cacheKey}_timestamp`;
    
    // ⚡ 1. AFFICHER LE CACHE IMMÉDIATEMENT
    const cached = localStorage.getItem(cacheKey);
    const timestamp = localStorage.getItem(timestampKey);
    
    if (cached) {
      try {
        const cachedProjects = JSON.parse(cached);
        console.log('⚡ useProjects: Affichage cache instantané:', cachedProjects.length, 'projets');
        setProjects(cachedProjects);
        setLoading(false); // UI instantanée !
        
        // Vérifier si le cache est expiré (5 minutes)
        const cacheAge = Date.now() - parseInt(timestamp || '0');
        const isExpired = cacheAge > 5 * 60 * 1000;
        
        if (isExpired) {
          console.log('🕐 useProjects: Cache expiré, suppression');
          localStorage.removeItem(cacheKey);
          localStorage.removeItem(timestampKey);
        }
      } catch (e) {
        console.error('❌ useProjects: Cache invalide:', e);
        localStorage.removeItem(cacheKey);
      }
    } else {
      setLoading(true);
    }
    
    // 🌐 2. FETCH EN ARRIÈRE-PLAN
    setError(null);
    try {
      const data = await apiCall('/projects');
      console.log('📦 useProjects: Données API reçues:', data);
      
      const rawProjects = data.projects || data;
      
      // Mapper les projets avec les statuts corrects
      const projectsToSet = rawProjects.map(project => ({
        ...project,
        status: mapStatus(project.status)
      }));
      
      console.log('📦 useProjects: Projets à set:', projectsToSet.length);
      setProjects(projectsToSet);
      
      // 💾 3. SAUVEGARDER DANS LE CACHE
      localStorage.setItem(cacheKey, JSON.stringify(projectsToSet));
      localStorage.setItem(timestampKey, Date.now().toString());
      console.log('💾 useProjects: Cache mis à jour');
      
      return data;
    } catch (err) {
      console.error('❌ useProjects: Erreur API:', err);
      setError(err);
      // Si erreur et pas de cache, afficher vide
      if (!cached) {
        setProjects([]);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, [mapStatus]);

  const createProject = useCallback(async (projectData, userId = 'default') => {
    console.log('🚀 createProject appelé avec:', projectData);
    setError(null);
    
    // ⚡ OPTIMISTIC UI : Afficher immédiatement
    const tempId = `temp-${Date.now()}`;
    const optimisticProject = {
      id: tempId,
      name: projectData.name,
      type: projectData.type || 'BLOG',
      status: 'in-progress',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      _isOptimistic: true // Marqueur pour le style
    };
    
    console.log('⚡ Affichage optimistic:', optimisticProject.name);
    setProjects(prev => [optimisticProject, ...prev]);
    
    try {
      // ✅ Récupérer le schéma Prisma selon le type
      const projectType = projectData.type || 'BLOG';
      const prismaSchema = PRISMA_SCHEMA_TEMPLATES[projectType] || PRISMA_SCHEMA_TEMPLATES.BLANK;
      
      console.log('📊 Schéma Prisma:', prismaSchema ? 'TROUVÉ' : 'NON TROUVÉ');
      
      // ✅ Ajouter le schéma ET canvasData au payload
      const payload = {
        ...projectData,
        databaseSchema: prismaSchema,
        canvasData: projectData.canvasData || null
      };
      
      const data = await apiCall('/projects', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      console.log('✅ createProject réussi:', data);
      
      const mappedProject = {
        ...data,
        status: mapStatus(data.status)
      };
      
      // Remplacer le projet temporaire par le vrai
      setProjects(prev => prev.map(p => p.id === tempId ? mappedProject : p));
      
      // 💾 Invalider le cache pour forcer un refresh
      const cacheKey = `projects_${userId}`;
      localStorage.removeItem(cacheKey);
      localStorage.removeItem(`${cacheKey}_timestamp`);
      console.log('💾 Cache invalidé après création');
      
      return mappedProject;
    } catch (err) {
      console.error('❌ createProject erreur:', err);
      // Rollback : Supprimer le projet optimistic
      setProjects(prev => prev.filter(p => p.id !== tempId));
      setError(err);
      throw err;
    }
  }, [mapStatus]);

  const updateProject = useCallback(async (projectId, updates, userId = 'default') => {
    setError(null);
    
    // ⚡ OPTIMISTIC UI : Mettre à jour immédiatement
    const oldProject = projects.find(p => p.id === projectId);
    setProjects(prev => prev.map(p => 
      p.id === projectId ? { ...p, ...updates, _isOptimistic: true } : p
    ));
    
    try {
      const data = await apiCall(`/project/update`, {
        method: 'PUT',
        body: JSON.stringify({ projectId, ...updates }),
      });
      setProjects(prev => prev.map(p => p.id === projectId ? data : p));
      
      // 💾 Invalider le cache
      const cacheKey = `projects_${userId}`;
      localStorage.removeItem(cacheKey);
      localStorage.removeItem(`${cacheKey}_timestamp`);
      
      return data;
    } catch (err) {
      // Rollback : Restaurer l'ancien projet
      if (oldProject) {
        setProjects(prev => prev.map(p => p.id === projectId ? oldProject : p));
      }
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteProject = useCallback(async (projectId, userId = 'default') => {
    setError(null);
    
    // ⚡ OPTIMISTIC UI : Supprimer immédiatement
    const deletedProject = projects.find(p => p.id === projectId);
    setProjects(prev => prev.filter(p => p.id !== projectId));
    
    try {
      await apiCall(`/projects/${projectId}`, {
        method: 'DELETE',
      });
      
      // 💾 Invalider le cache
      const cacheKey = `projects_${userId}`;
      localStorage.removeItem(cacheKey);
      localStorage.removeItem(`${cacheKey}_timestamp`);
      console.log('💾 Cache invalidé après suppression');
    } catch (err) {
      // Rollback : Restaurer le projet supprimé
      if (deletedProject) {
        setProjects(prev => [...prev, deletedProject]);
      }
      setError(err);
      throw err;
    }
  }, [projects]);

  // Fonction pour créer le projet et notification de bienvenue
  const createWelcomeContent = useCallback(async () => {
    if (welcomeContentCreated) {
      console.log('⏭️ Contenu de bienvenue déjà créé, ignoré');
      return;
    }

    console.log('🎉 Création du contenu de bienvenue pour nouvel utilisateur');
    setWelcomeContentCreated(true);
    
    try {
      const welcomeProject = {
        name: "Welcome to WebsiteMaker",
        type: "PORTFOLIO",
        template: "portfolio",
        description: "Votre premier projet pour découvrir WebsiteMaker ! Explorez les fonctionnalités et créez quelque chose d'incroyable.",
        sections: 3,
        pages: 1,
        collaborators: []
      };
      
      const newProject = await createProject(welcomeProject);
      console.log('✅ Projet de bienvenue créé:', newProject);

      // Créer la notification de bienvenue
      try {
        await apiCall('/notifications', {
          method: 'POST',
          body: JSON.stringify({
            type: 'welcome',
            title: 'Bienvenue sur WebsiteMaker ! 🎉',
            message: 'Félicitations ! Votre compte a été créé avec succès. Nous avons préparé un projet de démonstration pour vous aider à commencer.',
            priority: 'high'
          })
        });
        console.log('✅ Notification de bienvenue créée');
      } catch (notifError) {
        console.warn('⚠️ Erreur création notification:', notifError);
      }

    } catch (error) {
      console.error('❌ Erreur création contenu bienvenue:', error);
    }
  }, [welcomeContentCreated, createProject]);

  useEffect(() => {
    fetchProjects();
  }, []);

  // Effet pour vérifier si l'utilisateur a besoin du contenu de bienvenue
  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem('websitemaker_welcome_created');
    
    if (!loading && projects.length === 0 && !error && !welcomeContentCreated && !hasSeenWelcome) {
      console.log('👤 Nouvel utilisateur détecté (0 projets) - Création contenu bienvenue');
      localStorage.setItem('websitemaker_welcome_created', 'true');
      createWelcomeContent();
    }
  }, [loading, projects.length, error, welcomeContentCreated, createWelcomeContent]);

  return {
    projects,
    loading,
    error,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject,
    refresh: fetchProjects,
  };
}

/**
 * Hook pour l'historique des projets
 */
export function useProjectHistory() {
  const { projects, loading, fetchProjects } = useProjects();

  const filterProjects = useCallback((searchTerm) => {
    if (!searchTerm) return projects;
    return projects.filter(project => 
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [projects]);

  const sortProjects = useCallback((projects, sortBy) => {
    return [...projects].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'date':
          return new Date(b.lastModified || b.createdAt) - new Date(a.lastModified || a.createdAt);
        case 'status':
          return a.status.localeCompare(b.status);
        default:
          return 0;
      }
    });
  }, []);

  const fetchProjectDetails = useCallback(async (projectId) => {
    try {
      const data = await apiCall(`/projects/${projectId}`);
      return data;
    } catch (error) {
      console.error('Erreur récupération détails projet:', error);
      throw error;
    }
  }, []);

  return {
    projects,
    loading,
    filterProjects,
    sortProjects,
    fetchProjectDetails,
    refresh: fetchProjects
  };
}

/**
 * Hook pour l'historique des modifications des projets
 */
export function useModificationHistory() {
  const [modifications, setModifications] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProjectModifications = useCallback(async (projectId) => {
    setLoading(true);
    setError(null);
    try {
      console.log('🔄 Appel API pour projet:', projectId);
      
      // ✅ Appel API réel vers la base de données
      // Note: VITE_API_URL contient déjà /api, donc on ne l'ajoute pas ici
      const data = await apiCall(`/projects/${projectId}/modifications`);
      
      console.log('📊 Modifications reçues de l\'API:', data);
      console.log('📊 Nombre d\'entrées:', data.histories?.length || 0);
      
      // Les données sont déjà formatées par le backend
      const formattedModifications = data.histories || [];
      
      console.log('✅ Modifications formatées:', formattedModifications);

      setModifications(prev => ({
        ...prev,
        [projectId]: formattedModifications
      }));

      return formattedModifications;
    } catch (err) {
      console.error('❌ Erreur récupération modifications:', err);
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getProjectModifications = useCallback((projectId) => {
    return modifications[projectId] || [];
  }, [modifications]);

  return {
    modifications,
    loading,
    error,
    getProjectModifications,
    fetchProjectModifications,
  };
}

/**
 * Hook pour les notifications - Export depuis le fichier séparé
 * Utilise les vraies données du backend
 */
export { useNotifications } from './useNotifications';

/**
 * Hook pour les collaborateurs - Export depuis le fichier séparé
 */
export { useCollaborators } from './useCollaborators';

/**
 * Hook pour les statistiques utilisateur - VERSION SÉCURISÉE
 */
export function useStats() {
  const [stats, setStats] = useState({
    hostedProjects: 0,
    monthlyTraffic: 0,
    finishedProjects: 0,
    notifications: 0,
    totalProjects: 0,
    totalPages: 0,
    totalComponents: 0,
    collaborativeProjects: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiCall('/stats/user');
      setStats(data);
      return data;
    } catch (err) {
      setError(err);
      console.error('Erreur récupération stats:', err);
      // En cas d'erreur, garder les stats à zéro
      setStats({
        hostedProjects: 0,
        monthlyTraffic: 0,
        finishedProjects: 0,
        notifications: 0,
        totalProjects: 0,
        totalPages: 0,
        totalComponents: 0,
        collaborativeProjects: 0,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, []);

  return {
    data: stats,
    loading,
    error,
    refresh: fetchStats,
  };
}

/**
 * Hook pour le profil utilisateur - VERSION SÉCURISÉE
 */
export function useUserProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiCall('/profile/complete');
      setProfile(data);
      return data;
    } catch (err) {
      setError(err);
      console.error('Erreur récupération profil:', err);
      // En cas d'erreur, retourner null
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (updates) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiCall('/profile/complete', {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      setProfile(data);
      return data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, []);

  return {
    profile,
    loading,
    error,
    updateProfile,
    refresh: fetchProfile,
  };
}

/**
 * Hook pour le déploiement - Export depuis le fichier séparé
 * Utilise les vraies données du backend et gère Vercel
 */
export { useDeployment as useDeploy } from './useDeployment';

/**
 * Hook pour les informations complètes utilisateur - VERSION SÉCURISÉE
 */
export function useUserInfo(user, isAuthenticated) {
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUserInfo = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setUserInfo(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiCall(`/users/${user.id}/complete-info`);
      
      const completeUserInfo = {
        id: data.id,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        fullName: `${data.firstName} ${data.lastName}`.trim(),
        avatar: data.avatar,
        bio: data.bio,
        
        preferences: {
          theme: data.preferences?.theme || 'light',
          language: data.preferences?.language || 'fr',
          emailNotifications: data.preferences?.emailNotifications ?? true,
        },
        
        subscription: {
          plan: data.subscription?.plan || 'FREE',
          limits: {
            projects: data.subscription?.limits?.projects || 3,
            storage: data.subscription?.limits?.storage || 100,
          }
        },
        
        stats: {
          totalProjects: data.stats?.totalProjects || 0,
          publishedProjects: data.stats?.publishedProjects || 0,
          storageUsed: data.stats?.storageUsed || 0,
        }
      };
      
      setUserInfo(completeUserInfo);
      return completeUserInfo;
    } catch (err) {
      console.error('Erreur récupération info utilisateur:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  const updateUserInfo = useCallback(async (updates) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiCall(`/users/${user.id}/update`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      
      await fetchUserInfo();
      return data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, fetchUserInfo]);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchUserInfo();
    } else {
      setUserInfo(null);
      setLoading(false);
    }
  }, [isAuthenticated, user, fetchUserInfo]);

  return {
    userInfo,
    loading,
    error,
    fetchUserInfo,
    updateUserInfo,
    refresh: fetchUserInfo,
    
    // Helpers
    displayName: userInfo?.fullName || userInfo?.firstName || userInfo?.email || 'Utilisateur',
    initials: userInfo ? 
      `${userInfo.firstName?.[0] || ''}${userInfo.lastName?.[0] || ''}`.toUpperCase() || 
      userInfo.email?.[0]?.toUpperCase() || 'U' : 'U',
    isPro: userInfo?.subscription?.plan !== 'FREE',
  };
}

/**
 * Hook pour les informations complètes projet - VERSION SÉCURISÉE
 */
export function useProjectInfo(projectId, user, isAuthenticated) {
  const [projectInfo, setProjectInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProjectInfo = useCallback(async () => {
    if (!projectId || !isAuthenticated) {
      setProjectInfo(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiCall(`/projects/${projectId}/complete-info`);
      
      const completeProjectInfo = {
        id: data.id,
        name: data.name,
        description: data.description,
        status: data.status,
        visibility: data.visibility,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
        
        owner: {
          id: data.owner.id,
          firstName: data.owner.firstName,
          lastName: data.owner.lastName,
          fullName: `${data.owner.firstName} ${data.owner.lastName}`.trim(),
          email: data.owner.email,
          avatar: data.owner.avatar,
        },
        
        collaborators: (data.collaborators || []).map(collab => ({
          id: collab.id,
          userId: collab.user.id,
          firstName: collab.user.firstName,
          lastName: collab.user.lastName,
          fullName: `${collab.user.firstName} ${collab.user.lastName}`.trim(),
          email: collab.user.email,
          avatar: collab.user.avatar,
          role: collab.role,
        })),
        
        pages: (data.pages || []).map(page => ({
          id: page.id,
          name: page.name,
          slug: page.slug,
          order: page.order,
        })),
        
        analytics: {
          views: data.analytics?.views || 0,
          uniqueVisitors: data.analytics?.uniqueVisitors || 0,
        }
      };
      
      setProjectInfo(completeProjectInfo);
      return completeProjectInfo;
    } catch (err) {
      console.error('Erreur récupération info projet:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [projectId, isAuthenticated]);

  useEffect(() => {
    if (projectId && isAuthenticated) {
      fetchProjectInfo();
    } else {
      setProjectInfo(null);
      setLoading(false);
    }
  }, [projectId, isAuthenticated, fetchProjectInfo]);

  return {
    projectInfo,
    loading,
    error,
    fetchProjectInfo,
    refresh: fetchProjectInfo,
    
    // Helpers
    isOwner: projectInfo && user ? projectInfo.owner.id === user.id : false,
    canEdit: projectInfo && user ? (
      projectInfo.owner.id === user.id || 
      projectInfo.collaborators.some(c => c.userId === user.id && c.role === 'EDITOR')
    ) : false,
  };
}

/**
 * Hook pour les collaborations complètes - VERSION SÉCURISÉE
 */
export function useCollaborations(user, isAuthenticated) {
  const [collaborations, setCollaborations] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCollaborations = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setCollaborations([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiCall(`/users/${user.id}/collaborations`);
      
      const formattedCollaborations = data.map(collab => ({
        id: collab.id,
        role: collab.role,
        joinedAt: collab.joinedAt,
        
        project: {
          id: collab.project.id,
          name: collab.project.name,
          description: collab.project.description,
          status: collab.project.status,
          
          owner: {
            id: collab.project.owner.id,
            fullName: `${collab.project.owner.firstName} ${collab.project.owner.lastName}`.trim(),
            email: collab.project.owner.email,
            avatar: collab.project.owner.avatar
          }
        }
      }));
      
      setCollaborations(formattedCollaborations);
      
    } catch (err) {
      console.error('Erreur récupération collaborations:', err);
      setError(err);
      // Fallback avec collaborations mockées
      setCollaborations([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  const fetchInvitations = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setInvitations([]);
      return;
    }

    try {
      const data = await apiCall(`/users/${user.id}/invitations`);
      
      const formattedInvitations = data.map(invitation => ({
        id: invitation.id,
        email: invitation.email,
        role: invitation.role,
        status: invitation.status,
        createdAt: invitation.createdAt,
        
        project: {
          id: invitation.project.id,
          name: invitation.project.name,
          owner: {
            fullName: `${invitation.project.owner.firstName} ${invitation.project.owner.lastName}`.trim(),
            email: invitation.project.owner.email,
          }
        }
      }));
      
      setInvitations(formattedInvitations);
      
    } catch (err) {
      console.error('Erreur récupération invitations:', err);
    }
  }, [isAuthenticated, user]);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setNotifications([]);
      return;
    }

    try {
      const response = await apiCall(`/notifications?limit=50`);
      // Handle the new API response format: { success: true, notifications: [...] }
      const notificationsData = response.notifications || response || [];
      
      const formattedNotifications = notificationsData.map(notif => ({
        id: notif.id,
        type: notif.type,
        title: notif.title,
        message: notif.message,
        read: notif.read,
        createdAt: notif.createdAt,
      }));
      
      setNotifications(formattedNotifications);
      
    } catch (err) {
      console.error('Erreur récupération notifications:', err);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (isAuthenticated && user) {
      Promise.all([
        fetchCollaborations(),
        fetchInvitations(),
        fetchNotifications()
      ]);
    } else {
      setCollaborations([]);
      setInvitations([]);
      setNotifications([]);
      setLoading(false);
    }
  }, [isAuthenticated, user, fetchCollaborations, fetchInvitations, fetchNotifications]);

  return {
    collaborations,
    invitations,
    notifications,
    searchResults,
    loading,
    error,
    
    fetchCollaborations,
    fetchInvitations,
    fetchNotifications,
    refresh: () => Promise.all([
      fetchCollaborations(),
      fetchInvitations(),
      fetchNotifications()
    ]),
    
    // Helpers
    totalCollaborations: collaborations.length,
    pendingInvitations: invitations.filter(inv => inv.status === 'PENDING'),
    unreadNotifications: notifications.filter(notif => !notif.read),
    totalUnreadNotifications: notifications.filter(notif => !notif.read).length,
    
    getRelativeTime: (dateString) => {
      const date = new Date(dateString);
      const now = new Date();
      const diffInSeconds = Math.floor((now - date) / 1000);
      
      if (diffInSeconds < 60) return 'À l\'instant';
      if (diffInSeconds < 3600) return `Il y a ${Math.floor(diffInSeconds / 60)} min`;
      if (diffInSeconds < 86400) return `Il y a ${Math.floor(diffInSeconds / 3600)}h`;
      if (diffInSeconds < 2592000) return `Il y a ${Math.floor(diffInSeconds / 86400)}j`;
      return date.toLocaleDateString('fr-FR');
    }
  };
}

/**
 * Hook pour le Canvas avec sauvegarde automatique - VERSION SÉCURISÉE
 * Cœur de l'éditeur visuel - gère l'état du canvas de construction
 */
export function useCanvas(projectId, pageId) {
  const [canvasData, setCanvasData] = useState({});
  const [components, setComponents] = useState([]);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const saveTimer = useRef(null);

  // Charger les données du canvas
  const loadCanvas = useCallback(async () => {
    if (!projectId) return;
    
    try {
      const data = await apiCall(`/projects/${projectId}/canvas${pageId ? `/${pageId}` : ''}`);
      setCanvasData(data.canvas || {});
      setComponents(data.components || []);
      setLastSaved(new Date());
      console.log('✅ Canvas chargé:', { projectId, pageId, componentsCount: data.components?.length || 0 });
    } catch (error) {
      console.error('❌ Erreur chargement canvas:', error);
      // Fallback avec données vides
      setCanvasData({});
      setComponents([]);
    }
  }, [projectId, pageId]);

  // Sauvegarder le canvas
  const saveCanvas = useCallback(async (force = false) => {
    if (!projectId || (!isDirty && !force)) return;

    setIsSaving(true);
    try {
      await apiCall(`/projects/${projectId}/canvas${pageId ? `/${pageId}` : ''}`, {
        method: 'PUT',
        body: JSON.stringify({
          canvas: canvasData,
          components: components
        })
      });
      
      setIsDirty(false);
      setLastSaved(new Date());
      console.log('✅ Canvas sauvegardé');
    } catch (error) {
      console.error('❌ Erreur sauvegarde canvas:', error);
    } finally {
      setIsSaving(false);
    }
  }, [projectId, pageId, canvasData, components, isDirty]);

  // Sauvegarde automatique avec debounce (2 secondes)
  const debouncedSave = useCallback(() => {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
    }
    
    saveTimer.current = setTimeout(() => {
      saveCanvas();
    }, 2000);
  }, [saveCanvas]);

  // Ajouter un composant
  const addComponent = useCallback((component) => {
    const newComponent = {
      id: Date.now().toString(),
      ...component,
      createdAt: new Date().toISOString()
    };
    
    setComponents(prev => [...prev, newComponent]);
    setIsDirty(true);
    debouncedSave();
    
    return newComponent;
  }, [debouncedSave]);

  // Modifier un composant
  const updateComponent = useCallback((componentId, updates) => {
    setComponents(prev => 
      prev.map(comp => 
        comp.id === componentId 
          ? { ...comp, ...updates, updatedAt: new Date().toISOString() }
          : comp
      )
    );
    setIsDirty(true);
    debouncedSave();
  }, [debouncedSave]);

  // Supprimer un composant
  const removeComponent = useCallback((componentId) => {
    setComponents(prev => prev.filter(comp => comp.id !== componentId));
    setIsDirty(true);
    debouncedSave();
  }, [debouncedSave]);

  // Mettre à jour les données du canvas
  const updateCanvasData = useCallback((updates) => {
    setCanvasData(prev => ({ ...prev, ...updates }));
    setIsDirty(true);
    debouncedSave();
  }, [debouncedSave]);

  // Charger le canvas au montage
  useEffect(() => {
    loadCanvas();
  }, [loadCanvas]);

  // Cleanup du timer
  useEffect(() => {
    return () => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
      }
    };
  }, []);

  return {
    // Données
    canvasData,
    components,
    isDirty,
    isSaving,
    lastSaved,
    
    // Actions
    loadCanvas,
    saveCanvas,
    addComponent,
    updateComponent,
    removeComponent,
    updateCanvasData,
    
    // Utilitaires
    forceSave: () => saveCanvas(true)
  };
}
