// src/utils/projectUtils.js

/**
 * Fonction utilitaire pour envoyer un projet créé localement vers la base de données
 * @param {Object} project - Le projet créé localement
 * @returns {Promise<Object>} - Le projet sauvegardé avec l'ID de la DB
 */
export const sendCreatedProjectToDatabase = async (project) => {
  try {
    console.log('🚀 Envoi du projet vers la base de données:', project.name);
    
    const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3000/api'}/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}` // Token d'authentification
      },
      body: JSON.stringify({
        // Données principales du projet
        name: project.name,
        description: project.description || null,
        template: project.template,
        status: project.status,
        type: project.type,
        nbrPages: project.nbrPages,
        
        // Collaborateurs (emails)
        collaborators: project.collaborators || [],
        
        // Données supplémentaires pour Prisma
        slug: project.name.toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '') // Supprime caractères spéciaux
          .replace(/\s+/g, '-')         // Remplace espaces par tirets
          .substring(0, 50),            // Limite à 50 caractères
        
        visibility: 'PRIVATE',
        version: '1.0.0',
        tags: [project.template],
        
        // Métadonnées
        size: project.size || 0.1,
        hosted: project.hosted || false,
        
        // Dates (seront gérées par Prisma mais on peut les passer)
        createdAt: project.createdAt,
        updatedAt: project.updatedAt
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Erreur HTTP ${response.status}: ${response.statusText}`);
    }

    const savedProject = await response.json();
    console.log('✅ Projet sauvegardé avec succès:', savedProject.id);
    
    return savedProject;
  } catch (error) {
    console.error('❌ Erreur lors de la sauvegarde:', error);
    throw error;
  }
};

/**
 * Fonction pour synchroniser tous les projets locaux avec la base de données
 * @param {Array} localProjects - Tableau des projets locaux
 * @returns {Promise<Array>} - Projets synchronisés
 */
export const syncProjectsToDatabase = async (localProjects) => {
  const syncResults = [];
  
  for (const project of localProjects) {
    try {
      const savedProject = await sendCreatedProjectToDatabase(project);
      syncResults.push({ success: true, project: savedProject });
    } catch (error) {
      syncResults.push({ success: false, project, error: error.message });
    }
  }
  
  return syncResults;
};

/**
 * Fonction pour générer un slug unique
 * @param {string} name - Nom du projet
 * @returns {string} - Slug généré
 */
export const generateProjectSlug = (name) => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .substring(0, 50);
};

/**
 * Fonction pour valider les données d'un projet avant envoi
 * @param {Object} project - Projet à valider
 * @returns {Object} - { isValid: boolean, errors: string[] }
 */
export const validateProject = (project) => {
  const errors = [];
  
  if (!project.name || project.name.trim().length === 0) {
    errors.push('Le nom du projet est requis');
  }
  
  if (project.name && project.name.length > 30) {
    errors.push('Le nom du projet ne peut pas dépasser 30 caractères');
  }
  
  if (project.description && project.description.length > 200) {
    errors.push('La description ne peut pas dépasser 200 caractères');
  }
  
  if (!['blank', 'portfolio', 'blog', 'ecommerce', 'landing'].includes(project.template)) {
    errors.push('Template invalide');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};
