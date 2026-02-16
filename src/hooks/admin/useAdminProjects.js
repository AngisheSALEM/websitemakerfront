// hooks/admin/useAdminProjects.js
import { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:3000';

const useAdminProjects = () => {
  const [projectsData, setProjectsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_BASE_URL}/api/admin/projects`, {
        credentials: 'include', // Utiliser les cookies NextAuth
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des projets');
      }

      const data = await response.json();
      
      // Les données sont déjà formatées par le backend
      const formattedProjects = (data.projects || []).map(project => ({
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

      setProjectsData(formattedProjects);
    } catch (err) {
      console.error('Erreur useAdminProjects:', err);
      setError(err.message);
      setProjectsData([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteProject = async (projectId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/projects/${projectId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression du projet');
      }

      // Actualiser la liste des projets
      await fetchProjects();
      return true;
    } catch (err) {
      console.error('Erreur delete project:', err);
      setError(err.message);
      return false;
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const refreshProjects = () => {
    fetchProjects();
  };

  return {
    projectsData,
    loading,
    error,
    refreshProjects,
    deleteProject
  };
};

export default useAdminProjects;
