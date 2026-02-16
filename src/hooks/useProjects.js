// src/hooks/useProjects.js
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { apiCall } from '../utils/apiUtils';
import { PRISMA_SCHEMA_TEMPLATES } from '../config/prismaSchemaTemplates';
import { usePrismaGenerator } from './usePrismaGenerator';

/**
 * Hook pour la gestion complète des projets selon le schéma Prisma
 */
export function useProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user, isAuthenticated } = useAuth();
  const { applySchema } = usePrismaGenerator();

  // Fonction utilitaire pour les appels API
  const apiCall = async (url, options = {}) => {
    const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3000/api'}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Erreur HTTP: ${response.status}`);
    }

    return response.json();
  };

  // Générer un ID unique
  const generateId = useCallback(() => {
    return `proj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  // Récupérer tous les projets
  const fetchProjects = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setProjects([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/projects`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const data = response.projects || [];
      
      // 🔍 LOG: Vérifier les statuts reçus du backend
      console.log('📊 Statuts reçus du backend:');
      data.forEach(p => {
        console.log(`  - ${p.name}: ${p.status}`);
      });
      
      // Mapper les statuts Prisma vers les statuts frontend
      const mapStatus = (prismaStatus) => {
        const statusMap = {
          'DRAFT': 'in-progress',
          'COMPLETED': 'finished',
          'PUBLISHED': 'hosted'
        };
        console.log(`🔄 Mapping: ${prismaStatus} → ${statusMap[prismaStatus] || 'in-progress'}`);
        return statusMap[prismaStatus] || 'in-progress';
      };

      const formattedProjects = data.map(project => ({
        id: project.id,
        name: project.name,
        description: project.description || '',
        status: mapStatus(project.status),
        type: project.type || 'website',
        template: project.template || 'blank',
        createdAt: new Date(project.createdAt),
        updatedAt: new Date(project.updatedAt),
        nbrPages: project._count?.pages || 1,
        size: Math.random() * 10 + 1, // Taille simulée pour l'instant
        collaborators: project.members ? 
          project.members.map(member => member.user?.name || 'Utilisateur') : [],
        owner: {
          id: project.owner?.id || user.id,
          fullName: project.owner?.name || `${user.firstName} ${user.lastName}`.trim(),
          email: project.owner?.email || user.email
        }
      }));
      
      setProjects(formattedProjects);
      localStorage.setItem('userProjects', JSON.stringify(formattedProjects));
      
    } catch (err) {
      console.error('Erreur récupération projets:', err);
      setError(err);
      
      // Fallback cache
      try {
        const cachedProjects = localStorage.getItem('userProjects');
        if (cachedProjects) {
          setProjects(JSON.parse(cachedProjects));
        }
      } catch (cacheError) {
        console.error('Erreur cache:', cacheError);
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  // Créer un projet selon le schéma Prisma
  const createProject = useCallback(async (projectData) => {
    console.log('🚀 createProject appelé avec:', projectData);
    
    if (!isAuthenticated || !user?.id) {
      throw new Error('Utilisateur non authentifié');
    }

    setLoading(true);
    setError(null);
    try {
      // ✅ Récupérer le schéma Prisma selon le type (en MAJUSCULES)
      const projectType = projectData.type || 'BLOG';
      console.log('🔍 Recherche du schéma pour le type:', projectType);
      console.log('🔍 Templates disponibles:', Object.keys(PRISMA_SCHEMA_TEMPLATES));
      const prismaSchema = PRISMA_SCHEMA_TEMPLATES[projectType] || PRISMA_SCHEMA_TEMPLATES.BLANK;
      
      // Logs de débogage
      console.log('===== CRÉATION PROJET (FRONTEND) =====');
      console.log('Données reçues:', projectData);
      console.log('Type de projet:', projectType);
      console.log('Schéma Prisma trouvé:', prismaSchema ? 'OUI' : 'NON');
      if (prismaSchema) {
        console.log('Nom du template:', prismaSchema.name);
        console.log('Nombre de modèles:', prismaSchema.models?.length || 0);
      }
      
      const projectPayload = {
        name: projectData.name,
        description: projectData.description || '',
        type: projectType, // ✅ Utiliser projectType au lieu de projectData.type
        databaseSchema: prismaSchema // ✅ Envoyer le schéma Prisma
      };
      
      console.log('📤 Payload envoyé au backend:', {
        name: projectPayload.name,
        type: projectPayload.type,
        hasSchema: !!projectPayload.databaseSchema,
        schemaName: projectPayload.databaseSchema?.name
      });
      
      const data = await apiCall('/projects', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(projectPayload),
      });
      
      // Mapper les statuts Prisma vers les statuts frontend
      const mapStatus = (prismaStatus) => {
        const statusMap = {
          'DRAFT': 'in-progress',
          'COMPLETED': 'finished',
          'PUBLISHED': 'hosted'
        };
        return statusMap[prismaStatus] || 'in-progress';
      };

      const newProject = {
        id: data.id,
        name: data.name,
        description: data.description || '',
        status: mapStatus(data.status),
        type: data.type || 'website',
        template: data.template || 'blank',
        createdAt: new Date(data.createdAt),
        updatedAt: new Date(data.updatedAt),
        nbrPages: 1,
        size: 0.1,
        collaborators: [],
        owner: {
          id: user.id,
          fullName: `${user.firstName} ${user.lastName}`.trim(),
          email: user.email
        }
      };
      
      setProjects(prev => [newProject, ...prev]);
      
      const updatedProjects = [newProject, ...projects];
      localStorage.setItem('userProjects', JSON.stringify(updatedProjects));
      
      // ✅ Appliquer automatiquement le schéma Prisma si le projet a une DB
      if (prismaSchema && prismaSchema.models && prismaSchema.models.length > 0) {
        console.log('🔄 Application automatique du schéma Prisma pour le nouveau projet...');
        try {
          await applySchema(data.id, prismaSchema, `initial_${projectType.toLowerCase()}`);
          console.log('✅ Schéma Prisma appliqué automatiquement');
        } catch (prismaError) {
          console.error('⚠️ Erreur lors de l\'application du schéma Prisma:', prismaError);
          // Ne pas bloquer la création du projet si la génération Prisma échoue
        }
      }
      
      return newProject;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, projects, applySchema]);

  // Supprimer un projet
  const deleteProject = useCallback(async (projectId) => {
    if (!isAuthenticated) {
      throw new Error('Utilisateur non authentifié');
    }

    try {
      await apiCall(`/projects/${projectId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      setProjects(prev => prev.filter(project => project.id !== projectId));
      
    } catch (err) {
      setError(err);
      throw err;
    }
  }, [isAuthenticated]);

  // Charger les projets au montage
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchProjects();
    } else {
      setProjects([]);
      setLoading(false);
    }
  }, [isAuthenticated, user, fetchProjects]);

  return {
    projects,
    loading,
    error,
    fetchProjects,
    createProject,
    deleteProject,
    generateId,
    isLoading: loading,
    hasError: !!error,
    totalProjects: projects.length,
    formatSize: (sizeMB) => sizeMB >= 1024 ? `${(sizeMB / 1024).toFixed(2)} Go` : `${sizeMB.toFixed(2)} Mo`
  };
}
