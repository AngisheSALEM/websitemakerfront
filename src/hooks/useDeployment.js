import { useState, useCallback } from 'react';

/**
 * Hook pour gérer le déploiement des projets sur Vercel
 */
export const useDeployment = () => {
  const [isDeploying, setIsDeploying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [error, setError] = useState(null);
  const [deploymentUrl, setDeploymentUrl] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  /**
   * Déploie un projet sur Vercel
   * @param {string} projectId - ID du projet à déployer
   * @param {string} domainName - Nom de domaine personnalisé (optionnel)
   * @returns {Promise<Object>} Résultat du déploiement
   */
  const deployProject = useCallback(async (projectId, domainName = null) => {
    setIsDeploying(true);
    setProgress(0);
    setError(null);
    setDeploymentUrl(null);

    try {
      // Étape 1 : Génération des fichiers
      setProgressMessage('📦 Génération des fichiers Next.js...');
      setProgress(10);

      // Étape 2 : Upload sur Vercel
      setProgressMessage('☁️ Upload des fichiers sur Vercel...');
      setProgress(30);

      const response = await fetch(`${API_URL}/projects/${projectId}/deploy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          domainName
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors du déploiement');
      }

      // Étape 3 : Build en cours sur Vercel
      setProgressMessage('🔨 Construction du site sur Vercel...');
      setProgress(60);

      const result = await response.json();

      // Étape 4 : Finalisation
      setProgressMessage('✅ Site déployé et prêt !');
      setProgress(100);
      setDeploymentUrl(result.url);

      console.log('✅ Déploiement réussi:', result);

      return {
        success: true,
        url: result.url,
        message: result.message
      };

    } catch (err) {
      console.error('❌ Erreur déploiement:', err);
      setError(err.message);
      setProgressMessage('❌ Erreur lors du déploiement');
      return {
        success: false,
        error: err.message
      };
    } finally {
      setIsDeploying(false);
    }
  }, [API_URL]);

  /**
   * Récupère la liste des déploiements d'un projet
   * @param {string} projectId - ID du projet
   * @returns {Promise<Array>} Liste des déploiements
   */
  const getDeployments = useCallback(async (projectId) => {
    try {
      const response = await fetch(`${API_URL}/projects/${projectId}/deploy`, {
        method: 'GET',
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des déploiements');
      }

      const deployments = await response.json();
      return deployments;

    } catch (err) {
      console.error('❌ Erreur récupération déploiements:', err);
      return [];
    }
  }, [API_URL]);

  /**
   * Vérifie le statut d'un déploiement
   * @param {string} deploymentId - ID du déploiement Vercel
   * @returns {Promise<Object>} Statut du déploiement
   */
  const checkDeploymentStatus = useCallback(async (deploymentId) => {
    try {
      const response = await fetch(`${API_URL}/api/deployments/${deploymentId}/status`, {
        method: 'GET',
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la vérification du statut');
      }

      const status = await response.json();
      return status;

    } catch (err) {
      console.error('❌ Erreur vérification statut:', err);
      return null;
    }
  }, [API_URL]);

  /**
   * Télécharge le ZIP des fichiers Next.js
   * @param {string} projectId - ID du projet
   * @returns {Promise<void>}
   */
  const downloadZip = useCallback(async (projectId) => {
    try {
      setProgressMessage('📦 Génération du ZIP...');
      
      // Construire l'URL correctement
      const baseUrl = API_URL.endsWith('/api') ? API_URL : `${API_URL}/api`;
      const response = await fetch(`${baseUrl}/projects/${projectId}/export-zip`, {
        method: 'POST',
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la génération du ZIP');
      }

      // Récupérer le blob
      const blob = await response.blob();
      
      // Créer un lien de téléchargement
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `project-${projectId}-nextjs.zip`;
      document.body.appendChild(a);
      a.click();
      
      // Nettoyer
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      console.log('✅ ZIP téléchargé avec succès');
      setProgressMessage('✅ ZIP téléchargé !');

    } catch (err) {
      console.error('❌ Erreur téléchargement ZIP:', err);
      setError(err.message);
    }
  }, [API_URL]);

  /**
   * Réinitialise l'état du hook
   */
  const reset = useCallback(() => {
    setIsDeploying(false);
    setProgress(0);
    setProgressMessage('');
    setError(null);
    setDeploymentUrl(null);
  }, []);

  return {
    // État
    isDeploying,
    progress,
    progressMessage,
    error,
    deploymentUrl,

    // Fonctions
    deployProject,
    getDeployments,
    checkDeploymentStatus,
    downloadZip,
    reset
  };
};

export default useDeployment;
