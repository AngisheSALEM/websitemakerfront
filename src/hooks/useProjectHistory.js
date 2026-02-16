// src/hooks/useProjectHistory.js
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './index';

/**
 * Hook pour la gestion de l'historique des projets
 * Récupère les projets avec leurs informations d'historique depuis la base de données
 */
export function useProjectHistory() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user, isAuthenticated } = useAuth();

  // Configuration API
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  // Fonction utilitaire pour les appels API
  const apiCall = async (url, options = {}) => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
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

  // Récupérer tous les projets avec historique
  const fetchProjectsHistory = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setProjects([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiCall('/api/projects');
      
      console.log('📦 Projets reçus pour historique:', data);
      
      // Formater les projets pour l'affichage historique
      const formattedProjects = data.projects?.map(project => {
        // Calculer la version basée sur le nombre de commits (histories)
        const totalCommits = project._count?.histories || 0;
        const majorVersion = 1;
        const minorVersion = Math.floor(totalCommits / 100);
        const patchVersion = totalCommits % 100;
        const version = `${majorVersion}.${minorVersion}.${patchVersion}`;
        
        return {
          id: project.id,
          name: project.name,
          description: project.description || '',
          status: project.status?.toLowerCase() || 'draft', // DRAFT -> draft, PUBLISHED -> published, etc.
          lastModified: project.updatedAt,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
          
          // Version calculée depuis le nombre de commits
          version,
          totalCommits,
          
          // Collaborateurs du projet
          collaborators: project.members?.map(member => ({
            id: member.user.id,
            fullName: member.user.name || `${member.user.firstName || ''} ${member.user.lastName || ''}`.trim(),
            firstName: member.user.firstName,
            lastName: member.user.lastName,
            email: member.user.email,
            role: member.role,
            avatar: member.user.image
          })) || [],
          
          // Informations supplémentaires
          type: project.type,
          ownerId: project.ownerId,
          owner: project.owner ? {
            id: project.owner.id,
            fullName: project.owner.name || `${project.owner.firstName || ''} ${project.owner.lastName || ''}`.trim(),
            email: project.owner.email,
            avatar: project.owner.image
          } : null,
          
          // Statistiques d'historique
          totalHistories: totalCommits,
          totalPages: project._count?.pages || 0,
          totalComponents: project._count?.components || 0,
          
          // Dernière activité
          lastActivity: project.histories?.[0] || null
        };
      }) || [];

      setProjects(formattedProjects);
      
      // Cache local
      localStorage.setItem(`project_history_${user.id}`, JSON.stringify(formattedProjects));
      
    } catch (err) {
      console.error('Erreur récupération historique projets:', err);
      setError(err);
      
      // Fallback vers le cache
      try {
        const cached = localStorage.getItem(`project_history_${user.id}`);
        if (cached) {
          setProjects(JSON.parse(cached));
        }
      } catch (cacheError) {
        console.error('Erreur cache historique projets:', cacheError);
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  // Récupérer un projet spécifique avec son historique détaillé
  const fetchProjectDetails = useCallback(async (projectId) => {
    if (!isAuthenticated || !user?.id || !projectId) {
      throw new Error('Paramètres manquants');
    }

    try {
      const data = await apiCall(`/api/projects/${projectId}/history`);
      
      return {
        ...data.project,
        collaborators: data.project.members?.map(member => ({
          id: member.user.id,
          fullName: member.user.name || `${member.user.firstName} ${member.user.lastName}`.trim(),
          firstName: member.user.firstName,
          lastName: member.user.lastName,
          email: member.user.email,
          role: member.role,
          avatar: member.user.image
        })) || []
      };
    } catch (err) {
      console.error('Erreur récupération détails projet:', err);
      throw err;
    }
  }, [isAuthenticated, user]);

  // Filtrer les projets
  const filterProjects = useCallback((searchTerm = '', statusFilter = 'all') => {
    return projects.filter(project => {
      const matchesSearch = !searchTerm || 
        project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || 
        project.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [projects]);

  // Trier les projets
  const sortProjects = useCallback((projectsToSort, sortBy = 'name') => {
    return [...projectsToSort].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'date':
          return new Date(b.lastModified) - new Date(a.lastModified);
        case 'status':
          return a.status.localeCompare(b.status);
        case 'created':
          return new Date(b.createdAt) - new Date(a.createdAt);
        default:
          return 0;
      }
    });
  }, []);

  // Obtenir les statistiques globales
  const getGlobalStats = useCallback(() => {
    const stats = {
      totalProjects: projects.length,
      activeProjects: projects.filter(p => p.status === 'published').length,
      draftProjects: projects.filter(p => p.status === 'draft').length,
      archivedProjects: projects.filter(p => p.status === 'archived').length,
      totalCollaborators: new Set(
        projects.flatMap(p => p.collaborators.map(c => c.id))
      ).size,
      totalHistories: projects.reduce((sum, p) => sum + p.totalHistories, 0),
      mostActiveProject: projects.reduce((max, p) => 
        p.totalHistories > (max?.totalHistories || 0) ? p : max, null
      ),
      recentActivity: projects
        .filter(p => p.lastActivity)
        .sort((a, b) => new Date(b.lastActivity.createdAt) - new Date(a.lastActivity.createdAt))
        .slice(0, 5)
    };

    return stats;
  }, [projects]);

  // Chargement initial
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      fetchProjectsHistory();
    }
  }, [isAuthenticated, user?.id, fetchProjectsHistory]);

  return {
    // États
    projects,
    loading,
    error,

    // Actions
    fetchProjectsHistory,
    fetchProjectDetails,
    filterProjects,
    sortProjects,

    // Utilitaires
    getGlobalStats,
    
    // États dérivés
    hasProjects: projects.length > 0,
    projectCount: projects.length,
    
    // Actions de rafraîchissement
    refresh: fetchProjectsHistory,
    clear: () => setProjects([])
  };
}
