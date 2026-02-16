// hooks/admin/useAdminHosting.js
import { useState, useEffect } from 'react';

const useAdminHosting = () => {
  const [hostedProjects, setHostedProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHostedProjects = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('http://localhost:3000/api/admin/hosting', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des projets hébergés');
      }

      const data = await response.json();
      
      // Formatter les données pour correspondre au format attendu
      const formattedProjects = (data.projects || []).map(project => ({
        id: project.id,
        name: project.name,
        creationDate: project.createdAt ? project.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
        size: `${(Math.random() * 10).toFixed(1)} Mo`, // Placeholder - implémenter le calcul réel
        creator: project.owner?.name || 'Utilisateur',
        link: project.deployments?.[0]?.url || `https://example.com/projects/${project.id}`
      }));

      setHostedProjects(formattedProjects);
    } catch (err) {
      console.error('Erreur useAdminHosting:', err);
      setError(err.message);
      setHostedProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const copyLink = (link) => {
    navigator.clipboard.writeText(link).then(() => {
      alert('Lien copié dans le presse-papiers !');
    }).catch(err => {
      console.error('Erreur lors de la copie du lien:', err);
    });
  };

  const removeHosting = async (projectId) => {
    try {
      const response = await fetch(`http://localhost:3000/api/admin/hosting/${projectId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression de l\'hébergement');
      }

      // Actualiser la liste des projets hébergés
      await fetchHostedProjects();
      return true;
    } catch (err) {
      console.error('Erreur remove hosting:', err);
      setError(err.message);
      return false;
    }
  };

  useEffect(() => {
    fetchHostedProjects();
  }, []);

  const refreshHostedProjects = () => {
    fetchHostedProjects();
  };

  return {
    hostedProjects,
    loading,
    error,
    refreshHostedProjects,
    copyLink,
    removeHosting
  };
};

export default useAdminHosting;
